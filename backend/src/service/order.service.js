const db = require('../database/connection');
const HttpError = require('../utils/httpError');
const { generateOrderCode } = require('../utils/codes');
const { SAFETY_NET_HOURS } = require('../constants/general');

const ORDER_FIELDS = [
  'o.*',
  'p.name as product_name',
  'p.image_url as product_image',
  'p.category as product_category',
  'b.name as buyer_name',
  's.name as seller_name',
  's.shop_name as seller_shop_name',
  // Latest refund id for the order, if any
  db.raw('(SELECT r.id FROM refunds r WHERE r.order_id = o.id ORDER BY r.id DESC LIMIT 1) as refund_id'),
];

function baseQuery() {
  return db('orders as o')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'o.buyer_id')
    .leftJoin('users as s', 's.id', 'o.seller_id')
    .select(...ORDER_FIELDS);
}

async function checkout(buyerId, payload) {
  const { product_id, quantity = 1, payment_method, shipping_address,
    shipping_recipient, shipping_phone, save_address_to_profile } = payload;

  if (!product_id) throw new HttpError(400, 'Produk wajib dipilih');

  const product = await db('products').where({ id: product_id }).first();
  if (!product) throw new HttpError(404, 'Produk tidak ditemukan');
  if (product.stock < quantity) throw new HttpError(400, 'Stok tidak mencukupi');

  const unit_price = Number(product.price);
  const shipping_cost = 25000;
  const escrow_fee = 0;
  const total_amount = unit_price * quantity + shipping_cost + escrow_fee;

  const [id] = await db('orders').insert({
    order_code: generateOrderCode(),
    buyer_id: buyerId,
    seller_id: product.seller_id,
    product_id: product.id,
    quantity,
    unit_price,
    shipping_cost,
    escrow_fee,
    total_amount,
    status: 'pending_payment',
    payment_method: payment_method || null,
    shipping_address: shipping_address || null,
    shipping_recipient: shipping_recipient || null,
    shipping_phone: shipping_phone || null,
  });

  // Optionally persist updated address to buyer's user profile
  if (save_address_to_profile && shipping_address) {
    const update = { address: shipping_address };
    if (shipping_recipient) update.name = shipping_recipient;
    if (shipping_phone) update.phone = shipping_phone;
    await db('users').where({ id: buyerId }).update({ ...update, updated_at: db.fn.now() });
  }

  return getOrder(id);
}

async function pay(orderId, buyerId) {
  const order = await db('orders').where({ id: orderId }).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  if (order.buyer_id !== buyerId) throw new HttpError(403, 'Bukan pesanan Anda');
  if (order.status !== 'pending_payment') {
    throw new HttpError(400, 'Pesanan sudah dibayar atau dibatalkan');
  }
  await db('orders').where({ id: orderId }).update({
    status: 'paid_escrow',
    paid_at: db.fn.now(),
  });
  return getOrder(orderId);
}

async function ship(orderId, sellerId, { courier, tracking_number }) {
  const order = await db('orders').where({ id: orderId }).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');
  if (!['paid_escrow'].includes(order.status)) {
    throw new HttpError(400, 'Pesanan belum dibayar atau sudah dikirim');
  }
  await db('orders').where({ id: orderId }).update({
    status: 'shipped',
    courier: courier || null,
    tracking_number: tracking_number || null,
    shipped_at: db.fn.now(),
  });
  return getOrder(orderId);
}

async function deliver(orderId) {
  const order = await db('orders').where({ id: orderId }).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  const auto = new Date(Date.now() + SAFETY_NET_HOURS * 3600 * 1000);
  await db('orders').where({ id: orderId }).update({
    status: 'delivered',
    delivered_at: db.fn.now(),
    auto_complete_at: auto,
  });
  return getOrder(orderId);
}

async function complete(orderId, buyerId) {
  const order = await db('orders').where({ id: orderId }).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  if (order.buyer_id !== buyerId) throw new HttpError(403, 'Bukan pesanan Anda');
  if (!['delivered', 'shipped'].includes(order.status)) {
    throw new HttpError(400, 'Pesanan tidak dapat diselesaikan dari status saat ini');
  }
  await db('orders').where({ id: orderId }).update({
    status: 'completed',
    completed_at: db.fn.now(),
  });
  return getOrder(orderId);
}

async function listForBuyer(buyerId) {
  return baseQuery().where('o.buyer_id', buyerId).orderBy('o.created_at', 'desc');
}

async function listForSeller(sellerId) {
  return baseQuery().where('o.seller_id', sellerId).orderBy('o.created_at', 'desc');
}

async function listAll() {
  return baseQuery().orderBy('o.created_at', 'desc');
}

async function getOrder(id) {
  const order = await baseQuery().where('o.id', id).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  return order;
}

async function getOrderByCode(code) {
  return baseQuery().where('o.order_code', code).first();
}

module.exports = {
  checkout, pay, ship, deliver, complete,
  listForBuyer, listForSeller, listAll, getOrder, getOrderByCode,
};
