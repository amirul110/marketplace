const db = require('../database/connection');
const HttpError = require('../utils/httpError');

async function listProducts({ search, category, limit = 50 } = {}) {
  const q = db('products as p')
    .leftJoin('users as u', 'u.id', 'p.seller_id')
    .select(
      'p.*',
      'u.shop_name as seller_shop_name',
      'u.name as seller_name',
      'u.is_verified as seller_verified',
    )
    .orderBy('p.created_at', 'desc')
    .limit(Math.min(Number(limit) || 50, 200));
  if (search) q.where('p.name', 'like', `%${search}%`);
  if (category) q.where('p.category', category);
  return q;
}

async function getProduct(id) {
  const p = await db('products as p')
    .leftJoin('users as u', 'u.id', 'p.seller_id')
    .select(
      'p.*',
      'u.shop_name as seller_shop_name',
      'u.name as seller_name',
      'u.address as seller_address',
      'u.is_verified as seller_verified',
    )
    .where('p.id', id)
    .first();
  if (!p) throw new HttpError(404, 'Produk tidak ditemukan');
  return p;
}

async function createProduct(sellerId, payload) {
  const [id] = await db('products').insert({
    seller_id: sellerId,
    name: payload.name,
    category: payload.category || null,
    description: payload.description || null,
    price: payload.price,
    stock: payload.stock || 0,
    image_url: payload.image_url || null,
  });
  return getProduct(id);
}

module.exports = { listProducts, getProduct, createProduct };
