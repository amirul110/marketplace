# SafeTrade Escrow Marketplace

Aplikasi marketplace dengan sistem **escrow** & **resolusi sengketa**.
Frontend React (Vite + PrimeReact + Axios + Zustand) dan backend
Express + MySQL + Knex, terhubung melalui REST API + JWT.

Mengintegrasikan 8 mockup HTML dari `stitch_markdown_frontend_ui/`:
- `beranda_safetrade_escrow` → `/`
- `masuk_ke_akun_anda` → `/login`
- `detail_produk` → `/products/:id`
- `pembayaran_aman` → `/buyer/checkout/:productId`
- `pesanan_saya_pembeli` → `/buyer/orders` & `/buyer/orders/:id`
- `formulir_pengembalian_dana` → `/buyer/orders/:id/refund`
- `dashboard_toko_penjual` → `/seller/dashboard`
- `panel_resolusi_sengketa_admin` → `/admin/disputes` & `/admin/disputes/:id`

## Struktur Repo

```
marketplace/
├── backend/                 Express + MySQL + Knex
│   ├── app.js               Bootstrap entrypoint (listen)
│   ├── knexfile.js          Knex MySQL config
│   ├── src/
│   │   ├── app.js           Express app builder (no listen)
│   │   ├── app.routes.js    /api/* router mount
│   │   ├── config/cors.js
│   │   ├── constants/{database,general}.js
│   │   ├── controllers/     auth, product, order, refund, dispute, upload
│   │   ├── database/
│   │   │   ├── connection.js
│   │   │   ├── migrations/  6 tables
│   │   │   └── seeds/       3 seed files
│   │   ├── middleware/      auth (JWT), upload (multer), errorHandler
│   │   ├── routes/
│   │   ├── service/         business logic per domain
│   │   └── utils/           asyncHandler, codes, httpError
│   ├── tmp/                 (placeholder)
│   ├── uploads/             evidence/refund file uploads
│   ├── .env.example
│   └── package.json
└── frontend/                React 18 + Vite
    ├── index.html
    ├── vite.config.js
    ├── src/
    │   ├── App.jsx, main.jsx, index.css
    │   ├── app/             AppRouter.jsx, buyerMenu/sellerMenu/adminMenu
    │   ├── assets/
    │   ├── components/      DashboardLayout, Sidebar, TopBar,
    │   │                    ProtectedRoute, StatusBadge
    │   ├── pages/
    │   │   ├── auth/Login.jsx
    │   │   ├── Beranda.jsx, DetailProduk.jsx
    │   │   ├── buyer/{Pembayaran,PesananSaya,OrderDetail,FormulirRefund}.jsx
    │   │   ├── seller/DashboardToko.jsx
    │   │   └── admin/{PanelSengketa,DisputeDetail}.jsx
    │   ├── services/        api.js (axios), auth/product/order/refund/dispute
    │   ├── store/           authStore.js (Zustand)
    │   └── utils/           format.js (rupiah, date, status, refund reasons)
    └── package.json
```

## Setup Backend

```bash
cd backend
cp .env.example .env
# Edit .env – sesuaikan DB_HOST/DB_USER/DB_PASSWORD dan DB_NAME
# Pastikan database MySQL "safetrade_escrow" sudah dibuat:
#   CREATE DATABASE safetrade_escrow CHARACTER SET utf8mb4;

npm install
npm run migrate
npm run seed
npm run dev          # http://localhost:4000
```

Endpoints utama (semua di-prefix `/api`):

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | Status |
| POST | `/auth/login` | — | `{ email, password }` |
| POST | `/auth/register` | — | Daftar baru |
| GET | `/auth/me` | JWT | Profil user |
| GET | `/products` | — | Daftar produk |
| GET | `/products/:id` | — | Detail produk |
| POST | `/orders/checkout` | buyer | Buat pesanan |
| POST | `/orders/:id/pay` | buyer | Simulasi pembayaran |
| POST | `/orders/:id/ship` | seller | Tandai dikirim |
| POST | `/orders/:id/deliver` | auth | Hook kurir |
| POST | `/orders/:id/complete` | buyer | Konfirmasi terima → release dana |
| GET | `/orders` | auth | List sesuai role |
| GET | `/orders/:id` | auth | Detail |
| POST | `/refunds` | buyer | Form `multipart/form-data` (`evidences[]`) |
| POST | `/refunds/:id/approve` | seller | Setujui pengembalian |
| POST | `/refunds/:id/reject` | seller | Tolak + sanggahan → escalate sengketa |
| GET | `/refunds/seller` | seller | List refund pending |
| GET | `/disputes` | admin | List sengketa |
| GET | `/disputes/:id` | admin | Detail sengketa + bukti |
| POST | `/disputes/:id/resolve` | admin | `{ decision: "refund_buyer"\|"release_seller", notes }` |
| POST | `/uploads` | auth | `multipart/form-data` (`file`) |

### Akun Demo

| Role | Email | Password |
|---|---|---|
| Admin | admin@safetrade.id | admin123 |
| Seller | seller@safetrade.id | seller123 |
| Seller | urbangear@safetrade.id | seller123 |
| Buyer | buyer@safetrade.id | buyer123 |

### Smoke / E2E test (tanpa MySQL)

```bash
cd backend
# Verifikasi schema + seeds dengan SQLite in-memory
node scripts/smoke.js
# Verifikasi seluruh flow API
node scripts/e2e.js
```

## Setup Frontend

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:4000/api
# VITE_API_BASE=http://localhost:4000  (untuk akses /uploads)

npm install
npm run dev          # http://localhost:5173
```

Build production:
```bash
npm run build
npm run preview
```

## Alur Transaksi & Resolusi

1. **Buyer** browse `/`, buka detail produk, klik **Beli Sekarang** →
   redirect login bila belum login → checkout `/buyer/checkout/:id`.
2. POST `/orders/checkout` lalu `/orders/:id/pay` (simulasi VA / e-wallet)
   → status `paid_escrow`. Dana **ditahan**.
3. **Seller** lihat `/seller/dashboard`, klik **Tandai Dikirim** → status `shipped`.
4. **Buyer** di `/buyer/orders/:id` punya 2 pilihan:
   - **Pesanan Selesai** → konfirmasi modal → `/orders/:id/complete` →
     dana ke seller, status `completed`.
   - **Ajukan Pengembalian** → `/buyer/orders/:id/refund` → form alasan +
     deskripsi + upload bukti foto/video → POST `/refunds`.
5. **Seller** dapat *card merah "Action Required"* di dashboard:
   - **Setujui Pengembalian** → status `refunded`.
   - **Tolak & Banding** → membuka modal sanggahan → status `disputed`,
     auto-create kasus di `disputes`.
6. **Admin** di `/admin/disputes` melihat daftar, masuk ke
   `/admin/disputes/:id` → review argumen + bukti dari kedua pihak →
   pilih **Kembalikan ke Pembeli** atau **Teruskan ke Penjual**
   (final & tercatat di `admin_notes`).

### Safety Net

Setelah pesanan ditandai *delivered*, sistem mengeset
`auto_complete_at = now + 48 jam`. Pada UI buyer, badge oranye
"timer" menampilkan sisa waktu sebelum auto-complete.

## Stack

- **Backend**: Node 22, Express 4, Knex 3, MySQL2, JWT, bcryptjs, multer
- **Frontend**: React 18, Vite 5, react-router-dom 6, Axios, Zustand,
  PrimeReact 10 (Lara Light Blue) + PrimeIcons

## Catatan

- `frontend/.env` dan `backend/.env` *tidak* di-commit; gunakan
  `.env.example` sebagai template.
- Upload file disimpan di `backend/uploads/` dan diserve di
  `http://localhost:4000/uploads/<filename>`.
- Tidak ada integrasi payment gateway sungguhan – endpoint `/pay`
  hanya men-set status `paid_escrow` untuk demo.
