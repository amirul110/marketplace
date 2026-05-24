// Mock Midtrans-style payment transactions. Stores VA numbers, e-wallet refs,
// QRIS strings, and the lifecycle status. No KYC required for users.
exports.up = function (knex) {
  return knex.schema.createTable('payment_transactions', (t) => {
    t.increments('id').primary();
    t.string('transaction_code', 60).notNullable().unique(); // e.g. ST-PAY-1748039238
    t.integer('order_id').unsigned().notNullable()
      .references('id').inTable('orders').onDelete('CASCADE');
    t.enu('payment_method', ['bank_transfer', 'ewallet', 'qris']).notNullable();
    t.string('bank_code', 20).nullable();          // BCA / MANDIRI / BNI / BRI
    t.string('ewallet_provider', 30).nullable();   // gopay / ovo / dana / shopeepay
    t.string('va_number', 40).nullable();          // For bank_transfer
    t.text('qr_payload').nullable();                // For qris (mock string)
    t.decimal('amount', 14, 2).notNullable();
    t.enu('status', ['pending', 'paid', 'expired', 'cancelled', 'failed'])
      .notNullable().defaultTo('pending');
    t.timestamp('expires_at').nullable();
    t.timestamp('paid_at').nullable();
    t.text('gateway_response').nullable();          // JSON of mock gateway response
    t.timestamps(true, true);
    t.index(['order_id']);
    t.index(['status']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('payment_transactions');
};
