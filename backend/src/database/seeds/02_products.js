exports.seed = async function (knex) {
  await knex('products').del();
  await knex('products').insert([
    {
      id: 1,
      seller_id: 2,
      name: 'MacBook Pro 14" M3 Pro Chip - 512GB SSD Space Black',
      category: 'Electronics',
      description:
        'M3 Pro menghadirkan performa ekstrem untuk alur kerja berat. CPU hingga 12-core dan GPU hingga 18-core. Layar Liquid Retina XDR dengan kecerahan 1600 nit.',
      price: 32999000,
      stock: 12,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCbM3IJnbNvn_TQMtWmsufI4gqSOPx1PkNSojvc0kjjDk5ysrBhUmWtNnTK2G1jXGyuz0AG2RIy6hCjO4dJpnNzdqZhJMjGzS7VRdeTjjKTZADp4ybJUQIUA2VBtoOffL-U4pIE-zKxz5APCfwz-becER-fThuNMaHj_ebchnOA4nGrZccycgxxatioLjlwjsEZ0VLOxgWb0lL-G2j88_JqkAYYSuq1nnDscSJV-wqENKzkfWHer9k3z4MGVbbzvbUlw8qVJwf8wio',
      rating: 4.9,
      review_count: 124,
      is_verified: true,
    },
    {
      id: 2,
      seller_id: 2,
      name: 'Rolex Cosmograph Daytona',
      category: 'Luxury',
      description:
        'Original paperwork and box included. Verified by our authenticators.',
      price: 850000000,
      stock: 1,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC9Xk68qnEXZnQxKHU-akp9ihd5MnVbr7A7T_57sECSv3dVUftSQ5KqRhXHH622x_GYITRX3DwZ2yTL4MNQnOsCGbUtR8OUzhATSSeteGT80RH3SbNEBsvO460nsx3xSo4ZtBTr8liBSs7VnU48EDUYUtylN_O_XGxnUywlppjKQPX4Zxp2txdHXyguPPITDNUOzDf1zjkX4PyqGSqude_TaMk1cjUo32gXU6mndXogrs2xldRZ-b9M0Ip4gx-1GpdyW9JLmaprTso',
      rating: 5.0,
      review_count: 48,
      is_verified: true,
    },
    {
      id: 3,
      seller_id: 2,
      name: 'Sony A7R V Mirrorless',
      category: 'Photography',
      description: 'Professional mirrorless camera, 61MP full-frame sensor.',
      price: 62500000,
      stock: 5,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCMX0I7M3fxyVRM77cLxUm-ZNSEr5uAzKzPU14N4_79ugPBIKWQBU64jXFCqKLMZyeXLIL9aUp7f9kpVlLzciKv77uHdFXi4Jh7z8oQ3Ul5lsqaL3N9yiZ8sxEw47MoxgrxgVicCgt_9BgnRy2YpCJOlJcuSJsqZWihUD4SrlTuMeG_hbcTFYakDmhDqSv4KemD-OBNr7YlKp4y-BCoMPdYo7IvvlWSJsojh_gi5jN-bphXio5qWYT7Po_6dDv2dKOxcxiA6rWNcAs',
      rating: 4.8,
      review_count: 64,
      is_verified: true,
    },
    {
      id: 4,
      seller_id: 4,
      name: 'Leather Satchel Bag',
      category: 'Luxury',
      description: 'Hand-crafted full-grain leather satchel.',
      price: 12000000,
      stock: 8,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuB0EEJX1ClMoo0de5O68SWgebac5_Ws_RyRxJGkgkebHjuXxs4rHTAQgmxecoV7Cj73Q1PNe3WfrNrgrGC6kasYK9QMdRVi8nS0U_1dZ3DdaoYEGD_fqhyPgA3LgqZtlaQalwBH6yZmD5yCb1VD31EHtBtfZRHrACoFMkpMZtHhZduJs1A_HkgshKDPRRC9Mvhy1Ge6v4e_7VH-pMdfe97j9upuodeav8UjXya_hk8mGcz6FNoufS35ccc-jid1QEFpkwrPugeMW5A',
      rating: 4.7,
      review_count: 33,
      is_verified: true,
    },
    {
      id: 5,
      seller_id: 4,
      name: 'PlayStation 5 Console',
      category: 'Gaming',
      description: 'Disc edition, original box.',
      price: 8499000,
      stock: 20,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAIy0ZdG8sIkWBT2C48KNWxnfHn14DCFjMSsb6FIK5jyNslI2jAqklryvqxD8QroDe0QW5K4DNYqkPEHIDfAqQIP6jj3GFhzAVRpDBiKnYywfpizB7BNXJ5Gohq0x9QWhPJcG_a252cIQGwaQvYwNv9MMVMclYgTy3Qtko-DZOnmy_TqkkojhjuOqhdyKGbrJbYd0gv9q-Pf0Fzez5uX3puIi_83Xofi3orkcekNKp71UZhLT4kEy2y1MuRu6Qtw4Olg_r3FHFGPHc',
      rating: 4.9,
      review_count: 210,
      is_verified: true,
    },
    {
      id: 6,
      seller_id: 4,
      name: 'Sony WH-1000XM4 Noise Canceling Headphones',
      category: 'Electronics',
      description: 'Premium ANC over-ear headphones in black.',
      price: 3500000,
      stock: 30,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCR6bmZcZK5ietv6R56B931vsf6veWuNAxXHvyYeYfGHu7f95y3jyPeirUCci53URarEu3kjA07uvFVqbhRddoQ5jvS0T6ldeoFT6tz9t6gp_PAXTyZqnKFw7yfPQSUt8pKjnv7Adg0VJO5edtdhUJobi_rohSrqbZ8znYWfe0mcXG0yj9SjDB9O9M7e5ZX9Bt-3l14W_7i2jM3_HLjOKoPSXjWCoyczgyzEPPxZgfMDIE0THjg9q9c0gtpCUgNPMu7cCKJierLdlQ',
      rating: 4.8,
      review_count: 156,
      is_verified: true,
    },
    {
      id: 7,
      seller_id: 4,
      name: 'Ultra-Swift Professional Running Shoes',
      category: 'Sports',
      description: 'Crimson Red, Size 42. SKU US-PROF-99.',
      price: 1499000,
      stock: 50,
      image_url:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDiPg1PdGo8y_i_uohvea51n16Z6FF5Gr0jjF0eZuh_vNzuUzi78Tl71PdcN-nsOLQdZdzMYi_g0AZXvKWAt7tNhnqSszx6m3lu_HDWJ1CCku1l0EEsC38Cr-mT4a47IUziVBoc05bV1q88UrjPsge7KutQuN5ga5XBWE2Vconxgo0lvYdd5ZCBdKn_XqCKXOBJHb1JbZWrrgUnmHqRPXrF7aAjRK5m8BKyqtCPg1C2UazxW4Z5dXtoYylTaHrvIxy66HxLav9-ZhQ',
      rating: 4.7,
      review_count: 88,
      is_verified: true,
    },
  ]);
};
