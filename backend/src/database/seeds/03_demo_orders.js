exports.seed = async function (knex) {
  // 03 only adds demo orders (idempotent: only when empty)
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
      product_id: 7,
      quantity: 1,
      unit_price: 1499000,
      shipping_cost: 45000,
      escrow_fee: 15000,
      total_amount: 1559000,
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
      product_id: 6,
      quantity: 1,
      unit_price: 12500000,
      shipping_cost: 50000,
      escrow_fee: 25000,
      total_amount: 12575000,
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
      product_id: 5,
      quantity: 1,
      unit_price: 4200000,
      shipping_cost: 0,
      escrow_fee: 0,
      total_amount: 4200000,
      status: 'shipped',
      payment_method: 'bank_transfer',
      paid_at: minus(48),
      shipped_at: minus(20),
    },
    {
      order_code: 'ST-110293-MN',
      buyer_id: 3,
      seller_id: 4,
      product_id: 7,
      quantity: 1,
      unit_price: 850000,
      shipping_cost: 0,
      escrow_fee: 0,
      total_amount: 850000,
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
        'Barang yang diterima tidak sesuai dengan deskripsi. Terdapat goresan halus di sisi kanan layar dan sensor detak jantung tidak berfungsi secara konsisten.',
      status: 'disputed',
      seller_response:
        'Kami menyertakan video unboxing internal sebelum pengiriman. Kami mencurigai kerusakan terjadi selama pengiriman.',
      responded_at: now,
    });

    await knex('disputes').insert({
      case_code: 'CASE-7721-DF',
      order_id: order.id,
      refund_id: refundId,
      status: 'open',
    });
  }
};
