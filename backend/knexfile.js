require('dotenv').config();
const path = require('path');

const baseConnection = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'safetrade_escrow',
};

const baseConfig = {
  client: 'mysql2',
  connection: baseConnection,
  pool: { min: 0, max: 10 },
  migrations: {
    tableName: 'knex_migrations',
    directory: path.join(__dirname, 'src/database/migrations'),
  },
  seeds: {
    directory: path.join(__dirname, 'src/database/seeds'),
  },
};

module.exports = {
  development: baseConfig,
  production: baseConfig,
};
