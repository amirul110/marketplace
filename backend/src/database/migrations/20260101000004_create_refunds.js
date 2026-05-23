exports.up = function (knex) {
  return knex.schema.createTable('refunds', (t) => {
    t.increments('id').primary();
    t.integer('order_id').unsigned().notNullable()
      .references('id').inTable('orders').onDelete('CASCADE');
    t.integer('buyer_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('RESTRICT');
    t.enu('reason', [
      'not_as_described',
      'damaged',
      'wrong_item',
      'missing_parts',
      'other',
    ]).notNullable();
    t.text('description').notNullable();
    t.enu('status', ['pending', 'approved', 'rejected', 'disputed', 'resolved'])
      .notNullable().defaultTo('pending');
    t.text('seller_response').nullable();
    t.timestamp('responded_at').nullable();
    t.timestamps(true, true);
    t.index(['order_id']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('refunds');
};
