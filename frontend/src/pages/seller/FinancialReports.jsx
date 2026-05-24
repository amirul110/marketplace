import { useEffect, useState } from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import { reportService } from '../../services/report.service.js';
import { formatRupiah, formatMonth } from '../../utils/format.js';

export default function FinancialReports() {
  const [summary, setSummary] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reportService.sellerSummary(), reportService.sellerTimeline()])
      .then(([s, t]) => { setSummary(s.data); setTimeline(t.data || []); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><div style={{ textAlign: 'center', padding: 40 }}><ProgressSpinner /></div></DashboardLayout>;

  return (
    <DashboardLayout>
      <h1 style={{ marginTop: 0 }}>Financial Reports</h1>
      <div className="stats-grid">
        <div className="stat-card highlight"><div className="stat-icon"><i className="pi pi-wallet" /></div><div className="stat-value">{formatRupiah(summary?.revenue)}</div><div className="stat-label">Revenue (Released)</div></div>
        <div className="stat-card"><div className="stat-icon"><i className="pi pi-lock" /></div><div className="stat-value">{formatRupiah(summary?.inEscrow)}</div><div className="stat-label">Ditahan di Escrow</div></div>
        <div className="stat-card"><div className="stat-icon"><i className="pi pi-replay" /></div><div className="stat-value">{formatRupiah(summary?.refunded)}</div><div className="stat-label">Total Refunded</div></div>
        <div className="stat-card"><div className="stat-icon"><i className="pi pi-shopping-cart" /></div><div className="stat-value">{summary?.itemsSold}</div><div className="stat-label">Items Sold</div></div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Revenue per Bulan</h2>
        {timeline.length === 0 ? <p style={{ color: 'var(--color-on-surface-variant)' }}>Belum ada data.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-outline-variant)' }}>
                <th style={{ textAlign: 'left', padding: 8 }}>Bulan</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Revenue</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Transaksi</th>
              </tr>
            </thead>
            <tbody>
              {timeline.map((t) => (
                <tr key={t.month} style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
                  <td style={{ padding: 8 }}>{formatMonth(t.month)}</td>
                  <td style={{ padding: 8, textAlign: 'right', fontWeight: 700, color: 'var(--color-primary)' }}>{formatRupiah(t.revenue)}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{t.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
