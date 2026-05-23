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

export const ORDER_STATUS_LABEL = {
  pending_payment: { label: 'Menunggu Pembayaran', tone: 'warning' },
  paid_escrow: { label: 'Dana di Escrow', tone: 'info' },
  shipped: { label: 'Dikirim', tone: 'info' },
  delivered: { label: 'Barang Sampai', tone: 'success' },
  completed: { label: 'Selesai', tone: 'success' },
  refund_requested: { label: 'Pengembalian Diajukan', tone: 'warning' },
  refund_approved: { label: 'Pengembalian Disetujui', tone: 'success' },
  refund_rejected: { label: 'Pengembalian Ditolak', tone: 'danger' },
  disputed: { label: 'Sengketa/Dispute', tone: 'danger' },
  refunded: { label: 'Dana Dikembalikan', tone: 'success' },
  cancelled: { label: 'Dibatalkan', tone: 'neutral' },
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
