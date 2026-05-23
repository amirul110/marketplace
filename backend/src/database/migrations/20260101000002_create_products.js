exports.up = function (knex) {
  return knex.schema.createTable('products', (t) => {
    t.increments('id').primary();
    t.integer('seller_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.string('name', 200).notNullable();
    t.string('category', 80).nullable();
    t.text('description').nullable();
    t.decimal('price', 14, 2).notNullable();
    t.integer('stock').notNullable().defaultTo(0);
    t.string('image_url', 500).nullable();
    t.json('gallery').nullable();
    t.decimal('rating', 3, 2).notNullable().defaultTo(0);
    t.integer('review_count').notNullable().defaultTo(0);
    t.boolean('is_verified').notNullable().defaultTo(false);
    t.timestamps(true, true);
    t.index(['seller_id']);
    t.index(['category']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('products');
};
