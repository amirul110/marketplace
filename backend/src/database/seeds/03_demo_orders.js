// Demo orders for the SoleSafe shoe marketplace.
exports.seed = async function (knex) {
  const count = await knex('orders').count('id as c').first();
  if (count && Number(count.c) > 0) return;

  const now = new Date();
  const minus = (h) => new Date(now.getTime() - h * 3600 * 1000);
  const plus = (h) => new Date(now.getTime() + h * 3600 * 1000);

  await knex('orders').insert([
    {
      order_code: 'ST-9928347102',
      buyer_id: 3,
      seller_id: 4,
      product_id: 4, // Onitsuka
      quantity: 1,
      unit_price: 1599000,
      shipping_cost: 25000,
      escrow_fee: 0,
      total_amount: 1624000,
      status: 'delivered',
      payment_method: 'bank_transfer',
      shipping_address:
        'Jl. Sudirman No. 123, SCBD, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12190',
      shipping_recipient: 'Budi Santoso (Utama)',
      shipping_phone: '+62 812-3456-7890',
      courier: 'SafeExpress Priority',
      tracking_number: 'TRK-SAFE-92318445',
      paid_at: minus(120),
      shipped_at: minus(72),
      delivered_at: minus(10),
      auto_complete_at: plus(38),
    },
    {
      order_code: 'ST-882194-XC',
      buyer_id: 3,
      seller_id: 4,
      product_id: 7, // Air Jordan 1 Mid
      quantity: 1,
      unit_price: 2199000,
      shipping_cost: 25000,
      escrow_fee: 0,
      total_amount: 2224000,
      status: 'refund_requested',
      payment_method: 'ewallet',
      shipping_address:
        'Jl. Sudirman No. 123, SCBD, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12190',
      shipping_recipient: 'Budi Santoso',
      shipping_phone: '+62 812-3456-7890',
      courier: 'SafeLogistics',
      tracking_number: 'TRK-SAFE-99102234',
      paid_at: minus(240),
      shipped_at: minus(180),
      delivered_at: minus(40),
    },
    {
      order_code: 'ST-990122-PL',
      buyer_id: 3,
      seller_id: 4,
      product_id: 5, // Vans Old Skool
      quantity: 1,
      unit_price: 999000,
      shipping_cost: 25000,
      escrow_fee: 0,
      total_amount: 1024000,
      status: 'shipped',
      payment_method: 'bank_transfer',
      paid_at: minus(48),
      shipped_at: minus(20),
    },
    {
      order_code: 'ST-110293-MN',
      buyer_id: 3,
      seller_id: 4,
      product_id: 6, // Converse Chuck 70
      quantity: 1,
      unit_price: 1299000,
      shipping_cost: 25000,
      escrow_fee: 0,
      total_amount: 1324000,
      status: 'completed',
      payment_method: 'ewallet',
      paid_at: minus(720),
      shipped_at: minus(700),
      delivered_at: minus(680),
      completed_at: minus(660),
    },
  ]);

  // Demo refund + dispute on ST-882194-XC
  const order = await knex('orders').where({ order_code: 'ST-882194-XC' }).first();
  if (order) {
    const [refundId] = await knex('refunds').insert({
      order_id: order.id,
      buyer_id: order.buyer_id,
      reason: 'not_as_described',
      description:
        'Sepatu yang diterima ternyata bukan original. Stitching tidak presisi, foxing tape tidak rata, dan boxnya berbeda dengan yang biasa keluar dari Nike. Saya minta refund full.',
      status: 'disputed',
      seller_response:
        'Kami menjamin produk 100% original dengan invoice resmi. Mungkin pembeli kurang familiar dengan varian regional release. Kami tetap menolak refund.',
      responded_at: now,
    });

    await knex('disputes').insert({
      case_code: 'CASE-7721-DF',
      order_id: order.id,
      refund_id: refundId,
      status: 'open',
    });
  }

  // Seed a sample conversation between buyer and seller
  const product = await knex('products').where({ id: 4 }).first();
  if (product) {
    const [convId] = await knex('conversations').insert({
      buyer_id: 3,
      seller_id: 4,
      product_id: 4,
      last_message_at: minus(2),
      last_message_preview: 'Halo kak, ukuran 42 untuk Onitsuka Mexico 66 masih ada?',
      unread_seller: 1,
    });
    await knex('messages').insert([
      {
        conversation_id: convId,
        sender_id: 3,
        sender_role: 'buyer',
        body: 'Halo kak, ukuran 42 untuk Onitsuka Mexico 66 masih ada?',
        created_at: minus(2),
      },
    ]);
  }
};
