// Adds an explicit `username` column for login/profile identity. Existing
// users get their email local-part as default username.
exports.up = async function (knex) {
  await knex.schema.alterTable('users', (t) => {
    t.string('username', 60).nullable().unique();
  });

  // Backfill existing users
  const users = await knex('users').select('id', 'email');
  for (const u of users) {
    const local = String(u.email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_');
    await knex('users').where({ id: u.id }).update({ username: local || `user${u.id}` });
  }
};

exports.down = function (knex) {
  return knex.schema.alterTable('users', (t) => {
    t.dropColumn('username');
  });
};
