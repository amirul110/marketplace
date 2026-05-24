// Adds shoe-specific fields to products: brand, gender, sizes, colors.
// Existing rows get sensible defaults.
exports.up = async function (knex) {
  await knex.schema.alterTable('products', (t) => {
    t.string('brand', 80).nullable();
    t.enu('gender', ['unisex', 'men', 'women', 'kids']).notNullable().defaultTo('unisex');
    t.json('sizes').nullable();   // e.g. [39,40,41,42,43,44]
    t.json('colors').nullable();  // e.g. [{name:'Black', hex:'#000'}, ...]
    t.string('subtitle', 200).nullable();
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable('products', (t) => {
    t.dropColumn('brand');
    t.dropColumn('gender');
    t.dropColumn('sizes');
    t.dropColumn('colors');
    t.dropColumn('subtitle');
  });
};
