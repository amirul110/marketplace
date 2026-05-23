exports.up = function (knex) {
  return knex.schema.createTable('disputes', (t) => {
    t.increments('id').primary();
    t.string('case_code', 40).notNullable().unique(); // e.g. CASE-7721-DF
    t.integer('order_id').unsigned().notNullable()
      .references('id').inTable('orders').onDelete('CASCADE');
    t.integer('refund_id').unsigned().nullable()
      .references('id').inTable('refunds').onDelete('SET NULL');
    t.enu('status', ['open', 'in_review', 'resolved_buyer', 'resolved_seller'])
      .notNullable().defaultTo('open');
    t.integer('admin_id').unsigned().nullable()
      .references('id').inTable('users').onDelete('SET NULL');
    t.text('admin_notes').nullable();
    t.timestamp('resolved_at').nullable();
    t.timestamps(true, true);
    t.index(['order_id']);
    t.index(['status']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('disputes');
};
