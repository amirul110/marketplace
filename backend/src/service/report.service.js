const db = require('../database/connection');

const RELEASED = ['completed'];                  // Money to seller
const REFUNDED = ['refunded'];                   // Money back to buyer
const HELD = ['paid_escrow', 'shipped', 'delivered',
              'refund_requested', 'refund_approved', 'disputed', 'refund_rejected'];

function sumOrders(rows, statuses) {
  return rows
    .filter((r) => statuses.includes(r.status))
    .reduce((s, r) => s + Number(r.total_amount || 0), 0);
}

async function sellerSummary(sellerId) {
  const orders = await db('orders').where({ seller_id: sellerId }).select('id', 'status', 'total_amount');
  const itemsSold = orders.filter((o) => RELEASED.includes(o.status)).length;
  const revenue = sumOrders(orders, RELEASED);
  const inEscrow = sumOrders(orders, HELD);
  const refunded = sumOrders(orders, REFUNDED);
  const totalOrders = orders.length;
  const pendingRefunds = await db('refunds as r')
    .join('orders as o', 'o.id', 'r.order_id')
    .where('o.seller_id', sellerId)
    .whereIn('r.status', ['pending'])
    .count('r.id as c').first();

  return {
    totalOrders,
    itemsSold,
    revenue,
    inEscrow,
    refunded,
    pendingRefunds: Number(pendingRefunds?.c || 0),
  };
}

async function sellerTimeline(sellerId) {
  // Group released orders by month
  const orders = await db('orders')
    .where({ seller_id: sellerId })
    .whereIn('status', RELEASED)
    .select('completed_at', 'total_amount');
  const buckets = {};
  for (const o of orders) {
    const d = o.completed_at ? new Date(o.completed_at) : new Date();
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (!buckets[key]) buckets[key] = { month: key, revenue: 0, count: 0 };
    buckets[key].revenue += Number(o.total_amount || 0);
    buckets[key].count += 1;
  }
  return Object.values(buckets).sort((a, b) => a.month.localeCompare(b.month));
}

async function adminLedger() {
  const orders = await db('orders').select('id', 'status', 'total_amount');
  const held = sumOrders(orders, HELD);
  const released = sumOrders(orders, RELEASED);
  const refunded = sumOrders(orders, REFUNDED);
  const total = held + released + refunded;

  const counts = {
    held: orders.filter((o) => HELD.includes(o.status)).length,
    released: orders.filter((o) => RELEASED.includes(o.status)).length,
    refunded: orders.filter((o) => REFUNDED.includes(o.status)).length,
  };

  const openDisputes = await db('disputes').where({ status: 'open' }).count('id as c').first();
  const inReviewDisputes = await db('disputes').whereIn('status', ['in_review', 'open']).count('id as c').first();
  const pendingRefunds = await db('refunds').whereIn('status', ['pending']).count('id as c').first();

  return {
    totals: { held, released, refunded, total },
    counts,
    openDisputes: Number(openDisputes?.c || 0),
    inReviewDisputes: Number(inReviewDisputes?.c || 0),
    pendingRefunds: Number(pendingRefunds?.c || 0),
  };
}

async function adminTimeline() {
  const orders = await db('orders')
    .select('paid_at', 'completed_at', 'status', 'total_amount');
  const buckets = {};
  function bucketOf(d) {
    if (!d) return null;
    const dt = new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  }
  for (const o of orders) {
    const key = bucketOf(o.paid_at);
    if (!key) continue;
    if (!buckets[key]) buckets[key] = { month: key, paid: 0, released: 0, refunded: 0 };
    buckets[key].paid += Number(o.total_amount || 0);
    if (RELEASED.includes(o.status)) buckets[key].released += Number(o.total_amount || 0);
    if (REFUNDED.includes(o.status)) buckets[key].refunded += Number(o.total_amount || 0);
  }
  return Object.values(buckets).sort((a, b) => a.month.localeCompare(b.month));
}

async function adminTransactions({ status, limit = 100 } = {}) {
  const q = db('payment_transactions as t')
    .leftJoin('orders as o', 'o.id', 't.order_id')
    .leftJoin('users as b', 'b.id', 'o.buyer_id')
    .leftJoin('users as s', 's.id', 'o.seller_id')
    .select(
      't.*',
      'o.order_code', 'o.status as order_status',
      'b.name as buyer_name', 's.shop_name as seller_shop_name', 's.name as seller_name',
    )
    .orderBy('t.created_at', 'desc')
    .limit(Math.min(Number(limit) || 100, 500));
  if (status) q.where('t.status', status);
  return q;
}

module.exports = {
  sellerSummary, sellerTimeline, adminLedger, adminTimeline, adminTransactions,
};
