// Tracks the buyer-ships-back step for an approved refund.
// Real flow: seller approves → buyer ships back to nearest dropoff →
// seller receives & verifies → match → refund to buyer; mismatch → release to seller.
exports.up = function (knex) {
  return knex.schema.createTable('refund_shipments', (t) => {
    t.increments('id').primary();
    t.integer('refund_id').unsigned().notNullable().unique()
      .references('id').inTable('refunds').onDelete('CASCADE');
    t.string('dropoff_name', 160).notNullable();
    t.string('dropoff_address', 500).notNullable();
    t.string('dropoff_phone', 30).nullable();
    t.string('courier', 80).nullable();
    t.string('tracking_number', 80).nullable();
    t.enu('status', [
      'awaiting_buyer_ship',     // Seller approved, buyer has not yet shipped
      'shipped_by_buyer',        // Buyer marked as shipped
      'received_by_seller',      // Seller confirmed received
      'verified_match',          // Seller verified item matches refund description
      'verified_mismatch',       // Seller verified item does NOT match
      'admin_review',            // Buyer disputed seller's verification
    ]).notNullable().defaultTo('awaiting_buyer_ship');
    t.text('verification_notes').nullable();
    t.timestamp('shipped_at').nullable();
    t.timestamp('received_at').nullable();
    t.timestamp('verified_at').nullable();
    t.timestamps(true, true);
    t.index(['status']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('refund_shipments');
};
