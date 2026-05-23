exports.up = function (knex) {
  return knex.schema.createTable('evidences', (t) => {
    t.increments('id').primary();
    t.integer('refund_id').unsigned().nullable()
      .references('id').inTable('refunds').onDelete('CASCADE');
    t.integer('order_id').unsigned().nullable()
      .references('id').inTable('orders').onDelete('CASCADE');
    t.integer('uploader_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.enu('uploader_role', ['buyer', 'seller', 'admin']).notNullable();
    t.string('file_url', 500).notNullable();
    t.string('file_type', 80).nullable();
    t.integer('file_size').nullable();
    t.string('original_name', 255).nullable();
    t.timestamps(true, true);
    t.index(['refund_id']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('evidences');
};
