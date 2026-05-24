const bcrypt = require('bcryptjs');

exports.seed = async function (knex) {
  await knex('evidences').del().catch(() => {});
  await knex('disputes').del().catch(() => {});
  await knex('refunds').del().catch(() => {});
  await knex('orders').del().catch(() => {});
  await knex('products').del().catch(() => {});
  await knex('users').del();

  const hash = (s) => bcrypt.hashSync(s, 10);

  await knex('users').insert([
    {
      id: 1,
      name: 'Admin SafeTrade',
      username: 'admin',
      email: 'admin@safetrade.id',
      phone: '+628110000001',
      password_hash: hash('admin123'),
      role: 'admin',
      is_verified: true,
    },
    {
      id: 2,
      name: 'iBox Indonesia Official',
      username: 'ibox_official',
      email: 'seller@safetrade.id',
      phone: '+628110000002',
      password_hash: hash('seller123'),
      role: 'seller',
      shop_name: 'iBox Indonesia Official',
      address: 'Jakarta, Indonesia',
      is_verified: true,
    },
    {
      id: 3,
      name: 'Budi Santoso',
      username: 'budi',
      email: 'buyer@safetrade.id',
      phone: '+62812-3456-7890',
      password_hash: hash('buyer123'),
      role: 'buyer',
      address:
        'Jl. Sudirman No. 123, SCBD, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12190',
      is_verified: true,
    },
    {
      id: 4,
      name: 'UrbanGear Pro',
      username: 'urbangear',
      email: 'urbangear@safetrade.id',
      phone: '+628110000004',
      password_hash: hash('seller123'),
      role: 'seller',
      shop_name: 'UrbanGear Pro',
      address: 'Bandung, Indonesia',
      is_verified: true,
    },
  ]);
};
