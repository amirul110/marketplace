exports.up = function (knex) {
  return knex.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('name', 120).notNullable();
    t.string('email', 160).notNullable().unique();
    t.string('phone', 30).nullable();
    t.string('password_hash', 255).notNullable();
    t.enu('role', ['admin', 'seller', 'buyer']).notNullable().defaultTo('buyer');
    t.string('shop_name', 160).nullable();
    t.string('avatar_url', 500).nullable();
    t.text('address').nullable();
    t.boolean('is_verified').notNullable().defaultTo(false);
    t.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('users');
};
