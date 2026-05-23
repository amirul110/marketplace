const db = require('../database/connection');
const HttpError = require('../utils/httpError');

async function listDisputes() {
  return db('disputes as d')
    .leftJoin('orders as o', 'o.id', 'd.order_id')
    .leftJoin('refunds as r', 'r.id', 'd.refund_id')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'o.buyer_id')
    .leftJoin('users as s', 's.id', 'o.seller_id')
    .select(
      'd.*',
      'o.order_code', 'o.total_amount', 'o.status as order_status',
      'p.name as product_name', 'p.image_url as product_image',
      'b.name as buyer_name', 's.name as seller_name', 's.shop_name as seller_shop_name',
      'r.reason as refund_reason', 'r.description as buyer_argument',
      'r.seller_response',
    )
    .orderBy('d.created_at', 'desc');
}

async function getDispute(id) {
  const d = await db('disputes as d')
    .leftJoin('orders as o', 'o.id', 'd.order_id')
    .leftJoin('refunds as r', 'r.id', 'd.refund_id')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'o.buyer_id')
    .leftJoin('users as s', 's.id', 'o.seller_id')
    .select(
      'd.*',
      'o.order_code', 'o.total_amount', 'o.status as order_status',
      'o.paid_at', 'o.shipped_at', 'o.delivered_at',
      'p.name as product_name', 'p.image_url as product_image',
      'b.name as buyer_name', 's.name as seller_name', 's.shop_name as seller_shop_name',
      'r.id as refund_id', 'r.reason as refund_reason',
      'r.description as buyer_argument', 'r.seller_response', 'r.created_at as refund_created_at',
    )
    .where('d.id', id)
    .first();
  if (!d) throw new HttpError(404, 'Sengketa tidak ditemukan');

  d.buyer_evidences = await db('evidences')
    .where({ refund_id: d.refund_id, uploader_role: 'buyer' });
  d.seller_evidences = await db('evidences')
    .where({ refund_id: d.refund_id, uploader_role: 'seller' });
  return d;
}

async function resolve(id, adminId, { decision, notes }) {
  if (!['refund_buyer', 'release_seller'].includes(decision)) {
    throw new HttpError(400, 'Keputusan tidak valid');
  }
  const dispute = await db('disputes').where({ id }).first();
  if (!dispute) throw new HttpError(404, 'Sengketa tidak ditemukan');

  await db.transaction(async (trx) => {
    if (decision === 'refund_buyer') {
      await trx('disputes').where({ id }).update({
        status: 'resolved_buyer', admin_id: adminId,
        admin_notes: notes || null, resolved_at: db.fn.now(),
      });
      await trx('orders').where({ id: dispute.order_id }).update({ status: 'refunded' });
      if (dispute.refund_id) {
        await trx('refunds').where({ id: dispute.refund_id }).update({ status: 'resolved' });
      }
    } else {
      await trx('disputes').where({ id }).update({
        status: 'resolved_seller', admin_id: adminId,
        admin_notes: notes || null, resolved_at: db.fn.now(),
      });
      await trx('orders').where({ id: dispute.order_id }).update({
        status: 'completed', completed_at: db.fn.now(),
      });
      if (dispute.refund_id) {
        await trx('refunds').where({ id: dispute.refund_id }).update({ status: 'rejected' });
      }
    }
  });
  return getDispute(id);
}

module.exports = { listDisputes, getDispute, resolve };
