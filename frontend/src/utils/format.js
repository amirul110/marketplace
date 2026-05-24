export const formatRupiah = (n) => {
  if (n === null || n === undefined || n === '') return '-';
  const num = Number(n);
  if (Number.isNaN(num)) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

export const formatTime = (d) => {
  if (!d) return '-';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

export const formatRelativeOrTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  const ms = Date.now() - date.getTime();
  if (ms < 60_000) return 'Sekarang';
  if (ms < 3600_000) return `${Math.floor(ms / 60000)}m`;
  if (ms < 86_400_000) return formatTime(d);
  if (ms < 7 * 86_400_000) return `${Math.floor(ms / 86_400_000)}h`;
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
};

export const formatMonth = (key) => {
  if (!key) return '-';
  const [y, m] = String(key).split('-');
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  return `${months[Number(m) - 1] || m} ${y}`;
};

export const ORDER_STATUS_LABEL = {
  pending_payment: { label: 'Menunggu Pembayaran', tone: 'warning' },
  paid_escrow: { label: 'Dana di Escrow', tone: 'info' },
  shipped: { label: 'Dikirim', tone: 'info' },
  delivered: { label: 'Barang Sampai', tone: 'success' },
  completed: { label: 'Selesai', tone: 'success' },
  refund_requested: { label: 'Pengembalian Diajukan', tone: 'warning' },
  refund_approved: { label: 'Refund Disetujui', tone: 'info' },
  refund_rejected: { label: 'Pengembalian Ditolak', tone: 'danger' },
  disputed: { label: 'Sengketa/Dispute', tone: 'danger' },
  refunded: { label: 'Dana Dikembalikan', tone: 'success' },
  cancelled: { label: 'Dibatalkan', tone: 'neutral' },
};

export const REFUND_STATUS_LABEL = {
  pending: { label: 'Menunggu Tanggapan Seller', tone: 'warning' },
  approved: { label: 'Disetujui Seller', tone: 'info' },
  rejected: { label: 'Ditolak Seller (Mismatch)', tone: 'danger' },
  disputed: { label: 'Sengketa di Admin', tone: 'danger' },
  resolved: { label: 'Refund Selesai', tone: 'success' },
};

export const SHIPMENT_STATUS_LABEL = {
  awaiting_buyer_ship: { label: 'Menunggu Pengiriman dari Pembeli', tone: 'warning' },
  shipped_by_buyer: { label: 'Sedang Dikirim Pembeli', tone: 'info' },
  received_by_seller: { label: 'Diterima Penjual (Verifikasi)', tone: 'info' },
  verified_match: { label: 'Verifikasi Sesuai – Refund', tone: 'success' },
  verified_mismatch: { label: 'Verifikasi Tidak Sesuai – Tetap ke Penjual', tone: 'danger' },
  admin_review: { label: 'Eskalasi ke Admin', tone: 'danger' },
};

export const REFUND_REASONS = [
  { value: 'not_as_described', label: 'Barang tidak sesuai deskripsi' },
  { value: 'damaged', label: 'Barang rusak / Cacat' },
  { value: 'wrong_item', label: 'Salah kirim barang' },
  { value: 'missing_parts', label: 'Kelengkapan tidak ada' },
  { value: 'other', label: 'Lainnya' },
];

export function timeRemaining(dateStr) {
  if (!dateStr) return null;
  const ms = new Date(dateStr).getTime() - Date.now();
  if (ms <= 0) return 'Window expired';
  const h = Math.floor(ms / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ${h % 24}h remaining`;
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h}h ${m}m remaining`;
}

export const PAYMENT_BANKS = [
  { value: 'BCA', label: 'BCA Virtual Account' },
  { value: 'BNI', label: 'BNI Virtual Account' },
  { value: 'BRI', label: 'BRI Virtual Account' },
  { value: 'MANDIRI', label: 'Mandiri Virtual Account' },
  { value: 'PERMATA', label: 'Permata Virtual Account' },
];

export const PAYMENT_EWALLETS = [
  { value: 'gopay', label: 'GoPay' },
  { value: 'ovo', label: 'OVO' },
  { value: 'dana', label: 'DANA' },
  { value: 'shopeepay', label: 'ShopeePay' },
];
