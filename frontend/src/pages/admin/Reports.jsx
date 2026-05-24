import { useEffect, useState } from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import { reportService } from '../../services/report.service.js';
import { formatRupiah, formatMonth } from '../../utils/format.js';

export default function AdminReports() {
  const [ledger, setLedger] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reportService.adminLedger(), reportService.adminTimeline()])
      .then(([l, t]) => { setLedger(l.data); setTimeline(t.data || []); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><div style={{ textAlign: 'center', padding: 40 }}><ProgressSpinner /></div></DashboardLayout>;

  return (
    <DashboardLayout>
      <h1 style={{ marginTop: 0 }}>Financial Monitor</h1>
      <p style={{ color: 'var(--color-on-surface-variant)' }}>
        Dashboard keuangan escrow. Dana dari buyer ditahan di payment gateway dan diteruskan sesuai alur transaksi.
      </p>
      <div className="stats-grid">
        <div className="stat-card highlight"><div className="stat-icon"><i className="pi pi-lock" /></div><div className="stat-value">{formatRupiah(ledger?.totals?.held)}</div><div className="stat-label">Held in Escrow</div></div>
        <div className="stat-card"><div className="stat-icon"><i className="pi pi-check-circle" /></div><div className="stat-value">{formatRupiah(ledger?.totals?.released)}</div><div className="stat-label">Released to Sellers</div></div>
        <div className="stat-card"><div className="stat-icon"><i className="pi pi-replay" /></div><div className="stat-value">{formatRupiah(ledger?.totals?.refunded)}</div><div className="stat-label">Refunded to Buyers</div></div>
        <div className="stat-card"><div className="stat-icon"><i className="pi pi-flag" /></div><div className="stat-value">{ledger?.openDisputes}</div><div className="stat-label">Open Disputes</div></div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Alur Dana per Bulan</h2>
        {timeline.length === 0 ? <p>Belum ada data.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-outline-variant)' }}>
                <th style={{ textAlign: 'left', padding: 8 }}>Bulan</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Masuk (Paid)</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Released</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Refunded</th>
              </tr>
            </thead>
            <tbody>
              {timeline.map((t) => (
                <tr key={t.month} style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
                  <td style={{ padding: 8 }}>{formatMonth(t.month)}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{formatRupiah(t.paid)}</td>
                  <td style={{ padding: 8, textAlign: 'right', color: 'var(--color-secondary)' }}>{formatRupiah(t.released)}</td>
                  <td style={{ padding: 8, textAlign: 'right', color: 'var(--color-danger)' }}>{formatRupiah(t.refunded)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
