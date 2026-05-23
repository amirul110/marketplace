const db = require('../database/connection');
const HttpError = require('../utils/httpError');
const { generateCaseCode } = require('../utils/codes');
const { REFUND_REASONS } = require('../constants/general');

async function createRefund(buyerId, { order_id, reason, description, evidences = [] }) {
  if (!order_id) throw new HttpError(400, 'order_id wajib');
  if (!REFUND_REASONS.includes(reason)) throw new HttpError(400, 'Alasan tidak valid');
  if (!description || description.trim().length < 10) {
    throw new HttpError(400, 'Deskripsi minimal 10 karakter');
  }
  const order = await db('orders').where({ id: order_id }).first();
  if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
  if (order.buyer_id !== buyerId) throw new HttpError(403, 'Bukan pesanan Anda');
  if (!['delivered', 'shipped', 'paid_escrow'].includes(order.status)) {
    throw new HttpError(400, 'Pesanan tidak dapat diajukan refund pada status ini');
  }

  return db.transaction(async (trx) => {
    const [refundId] = await trx('refunds').insert({
      order_id, buyer_id: buyerId, reason, description, status: 'pending',
    });
    await trx('orders').where({ id: order_id }).update({ status: 'refund_requested' });
    if (Array.isArray(evidences) && evidences.length) {
      await trx('evidences').insert(
        evidences.map((e) => ({
          refund_id: refundId,
          order_id,
          uploader_id: buyerId,
          uploader_role: 'buyer',
          file_url: e.file_url,
          file_type: e.file_type || null,
          file_size: e.file_size || null,
          original_name: e.original_name || null,
        })),
      );
    }
    return getRefund(refundId, trx);
  });
}

async function approveBySeller(refundId, sellerId) {
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  const order = await db('orders').where({ id: refund.order_id }).first();
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');

  return db.transaction(async (trx) => {
    await trx('refunds').where({ id: refundId }).update({
      status: 'approved', responded_at: db.fn.now(),
    });
    await trx('orders').where({ id: refund.order_id }).update({ status: 'refunded' });
    return getRefund(refundId, trx);
  });
}

async function rejectBySeller(refundId, sellerId, sellerResponse) {
  if (!sellerResponse || sellerResponse.trim().length < 5) {
    throw new HttpError(400, 'Sanggahan wajib diisi (minimal 5 karakter)');
  }
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  const order = await db('orders').where({ id: refund.order_id }).first();
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');

  return db.transaction(async (trx) => {
    await trx('refunds').where({ id: refundId }).update({
      status: 'disputed',
      seller_response: sellerResponse,
      responded_at: db.fn.now(),
    });
    await trx('orders').where({ id: refund.order_id }).update({ status: 'disputed' });
    await trx('disputes').insert({
      case_code: generateCaseCode(),
      order_id: refund.order_id,
      refund_id: refundId,
      status: 'open',
    });
    return getRefund(refundId, trx);
  });
}

async function getRefund(refundId, trx) {
  const q = (trx || db)('refunds as r')
    .leftJoin('orders as o', 'o.id', 'r.order_id')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'r.buyer_id')
    .leftJoin('users as s', 's.id', 'o.seller_id')
    .select(
      'r.*',
      'o.order_code',
      'o.total_amount',
      'o.status as order_status',
      'p.name as product_name',
      'p.image_url as product_image',
      'b.name as buyer_name',
      's.name as seller_name',
      's.shop_name as seller_shop_name',
    )
    .where('r.id', refundId)
    .first();
  const refund = await q;
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  refund.evidences = await (trx || db)('evidences')
    .where({ refund_id: refundId })
    .orderBy('created_at', 'asc');
  return refund;
}

async function listForSeller(sellerId) {
  return db('refunds as r')
    .innerJoin('orders as o', 'o.id', 'r.order_id')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'r.buyer_id')
    .select(
      'r.*',
      'o.order_code',
      'o.total_amount',
      'p.name as product_name',
      'p.image_url as product_image',
      'b.name as buyer_name',
    )
    .where('o.seller_id', sellerId)
    .orderBy('r.created_at', 'desc');
}

module.exports = {
  createRefund, approveBySeller, rejectBySeller, getRefund, listForSeller,
};
