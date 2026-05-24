exports.up = function (knex) {
  return knex.schema.createTable('messages', (t) => {
    t.increments('id').primary();
    t.integer('conversation_id').unsigned().notNullable()
      .references('id').inTable('conversations').onDelete('CASCADE');
    t.integer('sender_id').unsigned().notNullable()
      .references('id').inTable('users').onDelete('CASCADE');
    t.enu('sender_role', ['buyer', 'seller', 'admin']).notNullable();
    t.text('body').nullable();
    t.string('attachment_url', 500).nullable();
    t.string('attachment_type', 80).nullable();
    t.integer('attachment_size').nullable();
    t.string('attachment_original_name', 255).nullable();
    t.timestamp('read_at').nullable();
    t.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    t.index(['conversation_id', 'created_at']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('messages');
};
