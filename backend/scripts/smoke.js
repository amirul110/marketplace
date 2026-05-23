/* eslint-disable */
// Local smoke test: run the migrations + seeds against SQLite in-memory
// to validate schema and seeds are syntactically correct.
// This file is NOT used in production. Production uses MySQL via knexfile.js.

const knex = require('knex');
const path = require('path');

(async () => {
  const k = knex({
    client: 'better-sqlite3',
    connection: { filename: ':memory:' },
    useNullAsDefault: true,
    migrations: { directory: path.join(__dirname, '..', 'src/database/migrations') },
    seeds: { directory: path.join(__dirname, '..', 'src/database/seeds') },
  });

  try {
    await k.migrate.latest();
    const tables = await k.raw("SELECT name FROM sqlite_master WHERE type='table'");
    console.log('Tables:', tables.map((t) => t.name).join(', '));

    await k.seed.run();
    const counts = {};
    for (const t of ['users', 'products', 'orders', 'refunds', 'disputes']) {
      const r = await k(t).count('* as c').first();
      counts[t] = r.c;
    }
    console.log('Row counts:', counts);
    console.log('OK smoke test passed');
  } catch (e) {
    console.error('FAIL', e);
    process.exitCode = 1;
  } finally {
    await k.destroy();
  }
})();
