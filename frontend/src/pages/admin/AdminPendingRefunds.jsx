import { useEffect, useState } from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import { reportService } from '../../services/report.service.js';
import { formatRupiah, formatDate } from '../../utils/format.js';

export default function AdminPendingRefunds() {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportService.adminTransactions({ status: 'paid' })
      .then((r) => setTxns(r.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <h1 style={{ marginTop: 0 }}>Dana Tertahan (Escrow)</h1>
      <p style={{ color: 'var(--color-on-surface-variant)' }}>
        Daftar transaksi yang sudah dibayar buyer dan dana masih ditahan oleh payment gateway.
        Dana diteruskan ke seller ketika buyer klik "Selesai", atau dikembalikan ke buyer jika refund disetujui.
      </p>
      {loading ? <div style={{ textAlign: 'center', padding: 40 }}><ProgressSpinner /></div> : txns.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>Tidak ada dana tertahan saat ini.</div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-outline-variant)' }}>
                <th style={{ textAlign: 'left', padding: 8 }}>Order</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Buyer</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Seller</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Jumlah</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Status Order</th>
                <th style={{ textAlign: 'left', padding: 8 }}>Bayar</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id} style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
                  <td style={{ padding: 8 }}><span className="font-mono" style={{ fontSize: 11 }}>{t.order_code}</span></td>
                  <td style={{ padding: 8 }}>{t.buyer_name}</td>
                  <td style={{ padding: 8 }}>{t.seller_shop_name || t.seller_name}</td>
                  <td style={{ padding: 8, textAlign: 'right', fontWeight: 700, color: 'var(--color-primary)' }}>{formatRupiah(t.amount)}</td>
                  <td style={{ padding: 8 }}><span className="badge badge-info">{t.order_status}</span></td>
                  <td style={{ padding: 8, fontSize: 12 }}>{formatDate(t.paid_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
