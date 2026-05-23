/* eslint-disable */
// End-to-end smoke test of the Express API using SQLite in-memory.
// We hijack the connection in src/database/connection.js by setting an env
// flag and wiring SQLite directly via Knex before requiring the app.

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const Module = require('module');
const path = require('path');
const knex = require('knex');

// Override the connection module
const sqlite = knex({
  client: 'better-sqlite3',
  connection: { filename: ':memory:' },
  useNullAsDefault: true,
});

const origResolve = Module._resolveFilename;
const connPath = path.resolve(__dirname, '..', 'src/database/connection.js');
require.cache[connPath] = {
  id: connPath,
  filename: connPath,
  loaded: true,
  exports: sqlite,
};

(async () => {
  // Run migrations + seeds against the in-memory DB
  await sqlite.migrate.latest({
    directory: path.join(__dirname, '..', 'src/database/migrations'),
  });
  await sqlite.seed.run({
    directory: path.join(__dirname, '..', 'src/database/seeds'),
  });

  const app = require('../src/app');
  const server = app.listen(0); // any free port
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}/api`;
  const fetch = (...args) => import('node-fetch').then(({ default: f }) => f(...args));

  let token;
  function authHeaders() { return token ? { Authorization: `Bearer ${token}` } : {}; }

  async function call(method, path, body) {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    return { status: res.status, data };
  }

  let passed = 0; let failed = 0;
  function check(label, ok, extra) {
    if (ok) { console.log(`  ✓ ${label}`); passed++; }
    else { console.error(`  ✗ ${label}`, extra || ''); failed++; }
  }

  try {
    console.log('— Public endpoints');
    let r = await call('GET', '/health');
    check('health 200', r.status === 200);
    r = await call('GET', '/products');
    check('products list', r.status === 200 && r.data.data.length === 7);

    console.log('— Login flows');
    r = await call('POST', '/auth/login', { email: 'buyer@safetrade.id', password: 'buyer123' });
    check('buyer login', r.status === 200 && !!r.data.token);
    token = r.data.token;

    console.log('— Buyer flow: checkout -> pay -> deliver -> complete');
    r = await call('POST', '/orders/checkout', { product_id: 5, payment_method: 'bank_transfer' });
    check('checkout 201', r.status === 201, r.data);
    const orderId = r.data.data.id;
    r = await call('POST', `/orders/${orderId}/pay`);
    check('pay -> paid_escrow', r.status === 200 && r.data.data.status === 'paid_escrow');

    // Switch to seller to ship
    r = await call('POST', '/auth/login', { email: 'urbangear@safetrade.id', password: 'seller123' });
    token = r.data.token;
    r = await call('POST', `/orders/${orderId}/ship`, { courier: 'X', tracking_number: 'T1' });
    check('seller ship', r.status === 200 && r.data.data.status === 'shipped');

    // Back to buyer
    r = await call('POST', '/auth/login', { email: 'buyer@safetrade.id', password: 'buyer123' });
    token = r.data.token;
    r = await call('POST', `/orders/${orderId}/deliver`);
    check('deliver', r.status === 200 && r.data.data.status === 'delivered');
    r = await call('POST', `/orders/${orderId}/complete`);
    check('complete -> completed', r.status === 200 && r.data.data.status === 'completed');

    console.log('— Refund flow with seed dispute');
    // List buyer orders, refund the delivered one
    r = await call('GET', '/orders');
    const delivered = r.data.data.find((o) => o.status === 'delivered');
    if (delivered) {
      r = await call('POST', '/refunds', undefined);
      // The plain JSON path requires multipart; we'll skip this branch as
      // the multipart call is exercised from the UI. Just check the
      // existing seed disputes are queryable as admin.
    }

    r = await call('POST', '/auth/login', { email: 'admin@safetrade.id', password: 'admin123' });
    token = r.data.token;
    r = await call('GET', '/disputes');
    check('admin: list disputes', r.status === 200 && r.data.data.length >= 1);
    const disputeId = r.data.data[0].id;
    r = await call('GET', `/disputes/${disputeId}`);
    check('admin: dispute detail', r.status === 200 && !!r.data.data.case_code);

    r = await call('POST', `/disputes/${disputeId}/resolve`, {
      decision: 'refund_buyer', notes: 'Bukti pembeli kuat',
    });
    check('admin: resolve dispute -> refunded', r.status === 200 && r.data.data.status === 'resolved_buyer');

    console.log(`\nPassed ${passed}, Failed ${failed}`);
    process.exitCode = failed ? 1 : 0;
  } finally {
    server.close();
    await sqlite.destroy();
  }
})();
