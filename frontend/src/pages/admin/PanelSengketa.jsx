import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import { disputeService } from '../../services/dispute.service.js';
import { formatRupiah, formatDate } from '../../utils/format.js';

const STATUS_TONE = {
  open: { label: 'Sengketa/Dispute', tone: 'warning' },
  in_review: { label: 'In Review', tone: 'info' },
  resolved_buyer: { label: 'Resolved – Refunded', tone: 'success' },
  resolved_seller: { label: 'Resolved – Released', tone: 'success' },
};

export default function PanelSengketa() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    disputeService
      .list()
      .then((res) => setList(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <header style={{ marginBottom: 24 }}>
        <div className="label-caps">DISPUTE RESOLUTION CENTER</div>
        <h1 style={{ margin: '4px 0 0' }}>Daftar Sengketa</h1>
        <p style={{ color: 'var(--color-on-surface-variant)' }}>
          Tinjau bukti dari pembeli dan sanggahan dari penjual, lalu putuskan resolusinya.
        </p>
      </header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ProgressSpinner />
        </div>
      ) : list.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <i
            className="pi pi-shield"
            style={{ fontSize: 40, color: 'var(--color-secondary)' }}
          />
          <h3>Tidak ada sengketa aktif</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {list.map((d) => {
            const tone = STATUS_TONE[d.status] || { label: d.status, tone: 'neutral' };
            return (
              <div
                key={d.id}
                className="card"
                style={{
                  display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
                }}
              >
                <img
                  src={d.product_image}
                  alt=""
                  style={{
                    width: 72, height: 72, borderRadius: 'var(--radius-md)', objectFit: 'cover',
                  }}
                />
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div className="label-caps">CASE #{d.case_code}</div>
                  <strong>{d.product_name}</strong>
                  <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                    {d.buyer_name} → {d.seller_shop_name || d.seller_name} · {formatDate(d.created_at)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: 18 }}>
                    {formatRupiah(d.total_amount)}
                  </div>
                  <Tag
                    severity={tone.tone === 'success' ? 'success' : tone.tone === 'warning' ? 'warning' : 'info'}
                    value={tone.label}
                    style={{ marginTop: 4 }}
                  />
                </div>
                <Link to={`/admin/disputes/${d.id}`}>
                  <Button label="Tinjau" icon="pi pi-arrow-right" iconPos="right" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
