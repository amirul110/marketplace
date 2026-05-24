exports.up = function (knex) {
  return knex.schema.createTable('conversations', (t) => {
    t.increments('id').primary();
    t.integer('buyer_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.integer('seller_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.integer('product_id').unsigned().nullable()
      .references('id').inTable('products').onDelete('SET NULL');
    t.integer('order_id').unsigned().nullable()
      .references('id').inTable('orders').onDelete('SET NULL');
    t.timestamp('last_message_at').nullable();
    t.text('last_message_preview').nullable();
    t.integer('unread_buyer').notNullable().defaultTo(0);
    t.integer('unread_seller').notNullable().defaultTo(0);
    t.timestamps(true, true);
    // Prevent duplicate conversations between same parties for the same product
    t.unique(['buyer_id', 'seller_id', 'product_id']);
    t.index(['buyer_id']);
    t.index(['seller_id']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('conversations');
};
