const db = require('../database/connection');
const HttpError = require('../utils/httpError');

// Determine roles for a participant in a conversation
function rolesFor(userId, conv) {
  return {
    isBuyer: conv.buyer_id === userId,
    isSeller: conv.seller_id === userId,
  };
}

async function getOrCreate(buyerId, { seller_id, product_id, order_id }) {
  if (!seller_id) throw new HttpError(400, 'seller_id wajib');
  if (seller_id === buyerId) throw new HttpError(400, 'Tidak bisa chat dengan diri sendiri');

  const seller = await db('users').where({ id: seller_id }).first();
  if (!seller || seller.role !== 'seller') {
    throw new HttpError(404, 'Penjual tidak ditemukan');
  }

  const productKey = product_id ? Number(product_id) : null;

  // Try to find existing conversation for the same product (or null product)
  const existing = await db('conversations')
    .where({ buyer_id: buyerId, seller_id })
    .where((q) => {
      if (productKey === null) q.whereNull('product_id');
      else q.where({ product_id: productKey });
    })
    .first();

  if (existing) {
    if (order_id && !existing.order_id) {
      await db('conversations').where({ id: existing.id }).update({ order_id });
    }
    return getById(existing.id, buyerId);
  }

  const [id] = await db('conversations').insert({
    buyer_id: buyerId,
    seller_id,
    product_id: productKey,
    order_id: order_id || null,
  });
  return getById(id, buyerId);
}

// Generic: get a conversation if user is a participant
async function getById(id, userId) {
  const conv = await db('conversations as c')
    .leftJoin('users as b', 'b.id', 'c.buyer_id')
    .leftJoin('users as s', 's.id', 'c.seller_id')
    .leftJoin('products as p', 'p.id', 'c.product_id')
    .select(
      'c.*',
      'b.name as buyer_name', 'b.username as buyer_username', 'b.avatar_url as buyer_avatar',
      's.name as seller_name', 's.username as seller_username', 's.shop_name as seller_shop_name',
      's.avatar_url as seller_avatar',
      'p.name as product_name', 'p.image_url as product_image',
    )
    .where('c.id', id)
    .first();
  if (!conv) throw new HttpError(404, 'Percakapan tidak ditemukan');
  if (userId && conv.buyer_id !== userId && conv.seller_id !== userId) {
    throw new HttpError(403, 'Bukan peserta percakapan ini');
  }
  return conv;
}

async function listForUser(userId, role) {
  const q = db('conversations as c')
    .leftJoin('users as b', 'b.id', 'c.buyer_id')
    .leftJoin('users as s', 's.id', 'c.seller_id')
    .leftJoin('products as p', 'p.id', 'c.product_id')
    .select(
      'c.*',
      'b.name as buyer_name', 'b.avatar_url as buyer_avatar',
      's.name as seller_name', 's.shop_name as seller_shop_name', 's.avatar_url as seller_avatar',
      'p.name as product_name', 'p.image_url as product_image',
    )
    .orderBy('c.last_message_at', 'desc')
    .orderBy('c.created_at', 'desc');
  if (role === 'buyer') q.where('c.buyer_id', userId);
  else if (role === 'seller') q.where('c.seller_id', userId);
  else q.where((qq) => qq.where('c.buyer_id', userId).orWhere('c.seller_id', userId));
  return q;
}

async function listMessages(conversationId, userId, { limit = 200 } = {}) {
  const conv = await getById(conversationId, userId);
  const messages = await db('messages')
    .where({ conversation_id: conversationId })
    .orderBy('created_at', 'asc')
    .limit(Math.min(Number(limit) || 200, 500));
  return { conversation: conv, messages };
}

async function sendMessage(conversationId, userId, role, { body, attachment }) {
  const conv = await getById(conversationId, userId);
  if (!body && !attachment) throw new HttpError(400, 'Pesan kosong');

  const senderRole = conv.buyer_id === userId ? 'buyer' : conv.seller_id === userId ? 'seller' : role;

  return db.transaction(async (trx) => {
    const [id] = await trx('messages').insert({
      conversation_id: conversationId,
      sender_id: userId,
      sender_role: senderRole,
      body: body || null,
      attachment_url: attachment ? attachment.file_url : null,
      attachment_type: attachment ? attachment.file_type : null,
      attachment_size: attachment ? attachment.file_size : null,
      attachment_original_name: attachment ? attachment.original_name : null,
    });

    const preview = body
      ? (body.length > 80 ? body.slice(0, 77) + '...' : body)
      : '[Lampiran gambar]';

    const incrField = senderRole === 'buyer' ? 'unread_seller' : 'unread_buyer';
    await trx('conversations').where({ id: conversationId }).update({
      last_message_at: trx.fn.now(),
      last_message_preview: preview,
      [incrField]: trx.raw(`${incrField} + 1`),
      updated_at: trx.fn.now(),
    });

    return trx('messages').where({ id }).first();
  });
}

async function markRead(conversationId, userId) {
  const conv = await getById(conversationId, userId);
  const isBuyer = conv.buyer_id === userId;
  await db('conversations').where({ id: conversationId }).update({
    [isBuyer ? 'unread_buyer' : 'unread_seller']: 0,
  });
  await db('messages')
    .where({ conversation_id: conversationId })
    .whereNull('read_at')
    .where('sender_id', '!=', userId)
    .update({ read_at: db.fn.now() });
  return { ok: true };
}

module.exports = {
  getOrCreate, getById, listForUser, listMessages, sendMessage, markRead,
};
