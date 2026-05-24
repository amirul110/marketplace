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

async function register({ name, username, email, password, role = 'buyer', phone, shop_name }) {
  if (!name || !email || !password) {
    throw new HttpError(400, 'Nama, email, dan kata sandi wajib diisi');
  }
  const existing = await db('users').where({ email }).first();
  if (existing) throw new HttpError(409, 'Email sudah terdaftar');
  if (username) {
    const u = await db('users').where({ username }).first();
    if (u) throw new HttpError(409, 'Username sudah dipakai');
  }

  const password_hash = await bcrypt.hash(password, 10);
  const [id] = await db('users').insert({
    name, username: username || null, email, password_hash, role,
    phone: phone || null, shop_name: shop_name || null,
  });
  const user = await db('users').where({ id }).first();
  return { user: sanitize(user), token: signToken(user) };
}

async function login({ email, password }) {
  if (!email || !password) throw new HttpError(400, 'Email & kata sandi wajib');
  const user = await db('users')
    .where({ email })
    .orWhere({ username: email })
    .first();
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

const PROFILE_FIELDS = ['name', 'username', 'phone', 'address', 'shop_name', 'avatar_url'];

async function updateProfile(userId, payload) {
  const update = {};
  for (const f of PROFILE_FIELDS) {
    if (payload[f] !== undefined) update[f] = payload[f] || null;
  }
  if (update.username) {
    const exists = await db('users').where({ username: update.username }).whereNot({ id: userId }).first();
    if (exists) throw new HttpError(409, 'Username sudah dipakai');
  }
  if (Object.keys(update).length === 0) {
    throw new HttpError(400, 'Tidak ada perubahan');
  }
  await db('users').where({ id: userId }).update({ ...update, updated_at: db.fn.now() });
  const user = await db('users').where({ id: userId }).first();
  return sanitize(user);
}

async function changePassword(userId, { current_password, new_password }) {
  if (!current_password || !new_password) {
    throw new HttpError(400, 'Kata sandi lama dan baru wajib diisi');
  }
  if (new_password.length < 6) throw new HttpError(400, 'Kata sandi baru minimal 6 karakter');
  const user = await db('users').where({ id: userId }).first();
  if (!user) throw new HttpError(404, 'User tidak ditemukan');
  const ok = await bcrypt.compare(current_password, user.password_hash);
  if (!ok) throw new HttpError(401, 'Kata sandi lama salah');
  const password_hash = await bcrypt.hash(new_password, 10);
  await db('users').where({ id: userId }).update({ password_hash, updated_at: db.fn.now() });
  return { ok: true };
}

module.exports = { register, login, me, sanitize, updateProfile, changePassword };
