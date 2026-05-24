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
    const refund = await getRefundRow(refundId, trx);
    return refund;
  });
}

async function approveBySeller(refundId, sellerId, body = {}) {
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  const order = await db('orders').where({ id: refund.order_id }).first();
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');
  const seller = await db('users').where({ id: sellerId }).first();

  // Pre-defined nearest dropoff (mock/dummy data)
  const dropoff = {
    name: body.dropoff_name || `${seller.shop_name || seller.name} – Drop Point`,
    address: body.dropoff_address || seller.address || 'Jl. Sudirman No. 88, Jakarta Pusat',
    phone: body.dropoff_phone || seller.phone || null,
  };

  await db.transaction(async (trx) => {
    await trx('refunds').where({ id: refundId }).update({
      status: 'approved', responded_at: db.fn.now(),
    });
    await trx('orders').where({ id: refund.order_id }).update({ status: 'refund_approved' });
    // Create refund_shipments record (awaiting buyer to ship)
    await trx('refund_shipments').insert({
      refund_id: refundId,
      dropoff_name: dropoff.name,
      dropoff_address: dropoff.address,
      dropoff_phone: dropoff.phone,
      status: 'awaiting_buyer_ship',
    });
  });
  return getRefund(refundId);
}

async function rejectBySeller(refundId, sellerId, sellerResponse) {
  if (!sellerResponse || sellerResponse.trim().length < 5) {
    throw new HttpError(400, 'Sanggahan wajib diisi (minimal 5 karakter)');
  }
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  const order = await db('orders').where({ id: refund.order_id }).first();
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');

  await db.transaction(async (trx) => {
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
  });
  return getRefund(refundId);
}

// Buyer marks the return as shipped (with mock courier+tracking)
async function shipBack(refundId, buyerId, { courier, tracking_number }) {
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  if (refund.buyer_id !== buyerId) throw new HttpError(403, 'Bukan refund Anda');
  if (refund.status !== 'approved') throw new HttpError(400, 'Refund belum disetujui penjual');

  const shipment = await db('refund_shipments').where({ refund_id: refundId }).first();
  if (!shipment) throw new HttpError(404, 'Data pengiriman balik tidak ditemukan');
  if (shipment.status !== 'awaiting_buyer_ship') {
    throw new HttpError(400, 'Pengiriman balik sudah ditandai');
  }

  await db('refund_shipments').where({ id: shipment.id }).update({
    courier: courier || 'SafeReturn Express',
    tracking_number: tracking_number || `RTN-${Date.now().toString().slice(-8)}`,
    status: 'shipped_by_buyer',
    shipped_at: db.fn.now(),
  });
  await db('orders').where({ id: refund.order_id }).update({ status: 'refund_approved' });
  return getRefund(refundId);
}

// Seller marks the return as received
async function confirmReceived(refundId, sellerId) {
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  const order = await db('orders').where({ id: refund.order_id }).first();
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');

  const shipment = await db('refund_shipments').where({ refund_id: refundId }).first();
  if (!shipment || shipment.status !== 'shipped_by_buyer') {
    throw new HttpError(400, 'Belum ada pengiriman balik');
  }

  await db('refund_shipments').where({ id: shipment.id }).update({
    status: 'received_by_seller',
    received_at: db.fn.now(),
  });
  return getRefund(refundId);
}

// Seller verifies the returned item against the refund description.
// match -> refund (buyer gets money back). mismatch -> release to seller.
async function verifyReturn(refundId, sellerId, { decision, notes }) {
  if (!['match', 'mismatch'].includes(decision)) {
    throw new HttpError(400, 'Keputusan harus match atau mismatch');
  }
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  const order = await db('orders').where({ id: refund.order_id }).first();
  if (order.seller_id !== sellerId) throw new HttpError(403, 'Bukan pesanan Anda');

  const shipment = await db('refund_shipments').where({ refund_id: refundId }).first();
  if (!shipment || shipment.status !== 'received_by_seller') {
    throw new HttpError(400, 'Pengiriman balik belum diterima');
  }

  await db.transaction(async (trx) => {
    await trx('refund_shipments').where({ id: shipment.id }).update({
      status: decision === 'match' ? 'verified_match' : 'verified_mismatch',
      verification_notes: notes || null,
      verified_at: db.fn.now(),
    });
    if (decision === 'match') {
      await trx('refunds').where({ id: refundId }).update({ status: 'resolved' });
      await trx('orders').where({ id: refund.order_id }).update({ status: 'refunded' });
    } else {
      // Mismatch -> seller keeps money. Buyer can dispute via admin escalation.
      await trx('refunds').where({ id: refundId }).update({ status: 'rejected' });
      await trx('orders').where({ id: refund.order_id }).update({
        status: 'completed', completed_at: db.fn.now(),
      });
    }
  });
  return getRefund(refundId);
}

// Buyer disputes seller's mismatch verdict -> escalate to admin
async function disputeVerification(refundId, buyerId, { reason }) {
  const refund = await db('refunds').where({ id: refundId }).first();
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  if (refund.buyer_id !== buyerId) throw new HttpError(403, 'Bukan refund Anda');
  if (refund.status !== 'rejected') {
    throw new HttpError(400, 'Hanya verifikasi mismatch yang bisa di-dispute');
  }

  await db.transaction(async (trx) => {
    await trx('refunds').where({ id: refundId }).update({
      status: 'disputed',
      description: refund.description + '\n\n[Sengketa atas verifikasi seller]: ' + (reason || ''),
    });
    await trx('orders').where({ id: refund.order_id }).update({ status: 'disputed' });
    await trx('refund_shipments').where({ refund_id: refundId }).update({
      status: 'admin_review',
    });
    await trx('disputes').insert({
      case_code: generateCaseCode(),
      order_id: refund.order_id,
      refund_id: refundId,
      status: 'open',
    });
  });
  return getRefund(refundId);
}

async function getRefundRow(refundId, trx) {
  return (trx || db)('refunds as r')
    .leftJoin('orders as o', 'o.id', 'r.order_id')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'r.buyer_id')
    .leftJoin('users as s', 's.id', 'o.seller_id')
    .select(
      'r.*',
      'o.order_code', 'o.total_amount', 'o.status as order_status',
      'p.name as product_name', 'p.image_url as product_image',
      'b.name as buyer_name', 's.name as seller_name', 's.shop_name as seller_shop_name',
    )
    .where('r.id', refundId)
    .first();
}

async function getRefund(refundId) {
  const refund = await getRefundRow(refundId);
  if (!refund) throw new HttpError(404, 'Refund tidak ditemukan');
  refund.evidences = await db('evidences')
    .where({ refund_id: refundId })
    .orderBy('created_at', 'asc');
  refund.shipment = await db('refund_shipments')
    .where({ refund_id: refundId })
    .first() || null;
  return refund;
}

async function listForSeller(sellerId) {
  return db('refunds as r')
    .innerJoin('orders as o', 'o.id', 'r.order_id')
    .leftJoin('products as p', 'p.id', 'o.product_id')
    .leftJoin('users as b', 'b.id', 'r.buyer_id')
    .leftJoin('refund_shipments as rs', 'rs.refund_id', 'r.id')
    .select(
      'r.*',
      'o.order_code', 'o.total_amount', 'o.status as order_status',
      'p.name as product_name', 'p.image_url as product_image',
      'b.name as buyer_name',
      'rs.status as shipment_status',
      'rs.tracking_number as shipment_tracking',
      'rs.courier as shipment_courier',
    )
    .where('o.seller_id', sellerId)
    .orderBy('r.created_at', 'desc');
}

module.exports = {
  createRefund, approveBySeller, rejectBySeller, getRefund, listForSeller,
  shipBack, confirmReceived, verifyReturn, disputeVerification,
};
