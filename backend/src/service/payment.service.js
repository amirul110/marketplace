// Mock Midtrans-style payment gateway service.
//
// Real-world flow:
//   1. POST /payments/charge - app sends amount + method to PG, PG returns
//      VA number / QRIS payload / e-wallet redirect URL.
//   2. User pays at their bank/e-wallet.
//   3. PG calls our webhook /payments/notify with signature.
//   4. App verifies signature & updates payment_transactions + orders.
//
// In this mock, no KYC required. We simulate (3) via /simulate-paid.
const db = require('../database/connection');
const HttpError = require('../utils/httpError');

const VA_PREFIXES = {
  BCA: '88098', BNI: '98810', BRI: '88810', MANDIRI: '89030', PERMATA: '88980',
};
const EWALLET_PROVIDERS = ['gopay', 'ovo', 'dana', 'shopeepay'];

function generateTxnCode() {
  return `ST-PAY-${Date.now()}${Math.floor(Math.random() * 1000)}`;
}
function generateVA(bank = 'BCA') {
  const prefix = VA_PREFIXES[bank] || VA_PREFIXES.BCA;
  return `${prefix}${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`;
}

async function charge(buyerId, { order_id, payment_method, bank_code, ewallet_provider }) {
  if (!order_id) throw new HttpError(400, 'order_id wajib');
  if (!['bank_transfer', 'ewallet', 'qris'].includes(payment_method)) {
    throw new HttpError(400, 'Metode pembayaran tidak valid');
  }
  if (payment_method === 'bank_transfer' && !VA_PREFIXES[bank_code]) {
    throw new HttpError(400, 'Pilih bank yang tersedia: ' + Object.keys(VA_PREFIXES).join(', '));
  }
  if (payment_method === 'ewallet' && !EWALLET_PROVIDERS.includes(ewallet_provider)) {
    throw new HttpError(400, 'Pilih e-wallet yang tersedia');
  }

  const order = await db('orders').where({ id: order_id }).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  if (order.buyer_id !== buyerId) throw new HttpError(403, 'Bukan pesanan Anda');
  if (order.status !== 'pending_payment') {
    throw new HttpError(400, 'Pesanan tidak menunggu pembayaran');
  }

  // Cancel old pending transactions for this order
  await db('payment_transactions')
    .where({ order_id, status: 'pending' })
    .update({ status: 'cancelled' });

  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h window
  const record = {
    transaction_code: generateTxnCode(),
    order_id,
    payment_method,
    bank_code: payment_method === 'bank_transfer' ? bank_code : null,
    ewallet_provider: payment_method === 'ewallet' ? ewallet_provider : null,
    va_number: payment_method === 'bank_transfer' ? generateVA(bank_code) : null,
    qr_payload: payment_method === 'qris'
      ? `MOCK-QRIS|${order.order_code}|${order.total_amount}` : null,
    amount: order.total_amount,
    status: 'pending',
    expires_at: expires,
    gateway_response: JSON.stringify({
      gateway: 'mock-midtrans',
      acquired_at: new Date().toISOString(),
    }),
  };
  const [id] = await db('payment_transactions').insert(record);
  await db('orders').where({ id: order_id }).update({ payment_method });
  return getById(id);
}

async function getByCode(code, userId) {
  const txn = await db('payment_transactions as t')
    .leftJoin('orders as o', 'o.id', 't.order_id')
    .select('t.*', 'o.buyer_id', 'o.order_code')
    .where('t.transaction_code', code)
    .first();
  if (!txn) throw new HttpError(404, 'Transaksi tidak ditemukan');
  if (userId && txn.buyer_id !== userId) {
    throw new HttpError(403, 'Bukan transaksi Anda');
  }
  return txn;
}

async function getById(id) {
  return db('payment_transactions').where({ id }).first();
}

// In real life this is a webhook from Midtrans. For demo we expose it as an
// authenticated endpoint that the buyer can call to simulate "I've paid".
async function simulatePaid(transactionCode, buyerId) {
  const txn = await getByCode(transactionCode, buyerId);
  if (txn.status !== 'pending') {
    throw new HttpError(400, 'Transaksi tidak dalam status pending');
  }
  await db.transaction(async (trx) => {
    await trx('payment_transactions').where({ id: txn.id }).update({
      status: 'paid', paid_at: db.fn.now(),
    });
    await trx('orders').where({ id: txn.order_id }).update({
      status: 'paid_escrow', paid_at: db.fn.now(),
    });
  });
  return getById(txn.id);
}

async function listForOrder(orderId) {
  return db('payment_transactions').where({ order_id: orderId }).orderBy('created_at', 'desc');
}

module.exports = { charge, getByCode, simulatePaid, listForOrder };
