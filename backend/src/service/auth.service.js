const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/connection');
const HttpError = require('../utils/httpError');
const { JWT_SECRET } = require('../middleware/auth');

const TOKEN_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function sanitize(user) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
}

async function register({ name, email, password, role = 'buyer', phone, shop_name }) {
  if (!name || !email || !password) {
    throw new HttpError(400, 'Nama, email, dan kata sandi wajib diisi');
  }
  const existing = await db('users').where({ email }).first();
  if (existing) throw new HttpError(409, 'Email sudah terdaftar');

  const password_hash = await bcrypt.hash(password, 10);
  const [id] = await db('users').insert({
    name, email, password_hash, role, phone: phone || null,
    shop_name: shop_name || null,
  });
  const user = await db('users').where({ id }).first();
  return { user: sanitize(user), token: signToken(user) };
}

async function login({ email, password }) {
  if (!email || !password) throw new HttpError(400, 'Email & kata sandi wajib');
  const user = await db('users').where({ email }).first();
  if (!user) throw new HttpError(401, 'Email atau kata sandi salah');
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) throw new HttpError(401, 'Email atau kata sandi salah');
  return { user: sanitize(user), token: signToken(user) };
}

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES_IN },
  );
}

async function me(userId) {
  const user = await db('users').where({ id: userId }).first();
  return sanitize(user);
}

module.exports = { register, login, me, sanitize };
