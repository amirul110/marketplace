exports.up = function (knex) {
  return knex.schema.createTable('orders', (t) => {
    t.increments('id').primary();
    t.string('order_code', 40).notNullable().unique(); // e.g. ST-9928347102
    t.integer('buyer_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('RESTRICT');
    t.integer('seller_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('RESTRICT');
    t.integer('product_id').unsigned().notNullable()
      .references('id').inTable('products').onDelete('RESTRICT');
    t.integer('quantity').notNullable().defaultTo(1);
    t.decimal('unit_price', 14, 2).notNullable();
    t.decimal('shipping_cost', 14, 2).notNullable().defaultTo(0);
    t.decimal('escrow_fee', 14, 2).notNullable().defaultTo(0);
    t.decimal('total_amount', 14, 2).notNullable();
    t.enu('status', [
      'pending_payment',
      'paid_escrow',
      'shipped',
      'delivered',
      'completed',
      'refund_requested',
      'refund_approved',
      'refund_rejected',
      'disputed',
      'refunded',
      'cancelled',
    ]).notNullable().defaultTo('pending_payment');
    t.enu('payment_method', ['bank_transfer', 'ewallet']).nullable();
    t.text('shipping_address').nullable();
    t.string('shipping_recipient', 160).nullable();
    t.string('shipping_phone', 30).nullable();
    t.string('courier', 80).nullable();
    t.string('tracking_number', 80).nullable();
    t.timestamp('paid_at').nullable();
    t.timestamp('shipped_at').nullable();
    t.timestamp('delivered_at').nullable();
    t.timestamp('completed_at').nullable();
    t.timestamp('auto_complete_at').nullable();
    t.timestamps(true, true);
    t.index(['buyer_id']);
    t.index(['seller_id']);
    t.index(['status']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('orders');
};
