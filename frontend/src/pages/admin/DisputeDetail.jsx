import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { InputTextarea } from 'primereact/inputtextarea';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import { disputeService } from '../../services/dispute.service.js';
import { apiBase } from '../../services/api.js';
import { formatRupiah, formatDate } from '../../utils/format.js';

export default function DisputeDetail() {
  const { id } = useParams();
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const navigate = useNavigate();
  const toast = useRef(null);

  const reload = async () => {
    setLoading(true);
    try {
      const res = await disputeService.get(id);
      setD(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line
  }, [id]);

  const decide = (decision) => {
    const labelMap = {
      refund_buyer: 'Kembalikan Dana ke Pembeli',
      release_seller: 'Teruskan Dana ke Penjual',
    };
    confirmDialog({
      header: 'Konfirmasi Keputusan Akhir',
      message: `Keputusan ini bersifat final. Yakin "${labelMap[decision]}"?`,
      icon: 'pi pi-shield',
      acceptLabel: 'Ya, Putuskan',
      rejectLabel: 'Batal',
      accept: async () => {
        try {
          await disputeService.resolve(d.id, { decision, notes });
          toast.current?.show({
            severity: 'success',
            summary: 'Keputusan tercatat',
            detail: 'Sengketa telah diselesaikan.',
          });
          setTimeout(() => navigate('/admin/disputes'), 700);
        } catch (e) {
          toast.current?.show({
            severity: 'error',
            summary: 'Gagal',
            detail: e.response?.data?.message || e.message,
          });
        }
      },
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ProgressSpinner />
        </div>
      </DashboardLayout>
    );
  }
  if (!d) {
    return (
      <DashboardLayout>
        <div>Sengketa tidak ditemukan.</div>
      </DashboardLayout>
    );
  }

  const resolved = ['resolved_buyer', 'resolved_seller'].includes(d.status);

  return (
    <DashboardLayout>
      <Toast ref={toast} />
      <ConfirmDialog />

      <Link to="/admin/disputes" style={{ marginBottom: 8, display: 'inline-block' }}>
        <i className="pi pi-chevron-left" /> Kembali
      </Link>

      <div
        style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          marginBottom: 16, gap: 16, flexWrap: 'wrap',
        }}
      >
        <div>
          <div className="label-caps">
            DISPUTE <i className="pi pi-chevron-right" style={{ fontSize: 10 }} />{' '}
            CASE #{d.case_code}
          </div>
          <h1 style={{ margin: '4px 0 0' }}>Dispute Resolution Panel</h1>
        </div>
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: 12,
            background: '#fff7ed',
            border: '1px solid var(--color-warning)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <i className="pi pi-exclamation-circle" style={{ color: 'var(--color-warning)' }} />
          <div>
            <div className="label-caps" style={{ color: 'var(--color-warning)' }}>STATUS</div>
            <strong>
              {d.status === 'open' ? 'Sengketa/Dispute'
                : d.status === 'resolved_buyer' ? 'Resolved – Refunded to Buyer'
                : d.status === 'resolved_seller' ? 'Resolved – Released to Seller'
                : d.status}
            </strong>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Left: case overview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Order info */}
          <section className="card">
            <div
              style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: 12,
              }}
            >
              <h2 style={{ margin: 0 }}>Informasi Transaksi</h2>
              <Tag value={`ID: ${d.order_code}`} />
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 12,
              }}
            >
              <Cell label="BARANG" value={d.product_name} />
              <Cell
                label="NILAI"
                value={
                  <span style={{ color: 'var(--color-primary)' }}>
                    {formatRupiah(d.total_amount)}
                  </span>
                }
              />
              <Cell label="PEMBELI" value={d.buyer_name} />
              <Cell label="PENJUAL" value={d.seller_shop_name || d.seller_name} />
            </div>
          </section>

          {/* Buyer argument */}
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                background: 'rgba(0,82,204,0.05)',
                padding: 16,
                borderBottom: '1px solid var(--color-outline-variant)',
                display: 'flex', alignItems: 'center', gap: 8,
                color: 'var(--color-primary)',
              }}
            >
              <i className="pi pi-user" />
              <h2 style={{ margin: 0, color: 'inherit' }}>Argumen Pembeli</h2>
            </div>
            <div style={{ padding: 24 }}>
              <div
                style={{
                  background: 'var(--color-bg-subtle)',
                  padding: 14, borderRadius: 'var(--radius-md)',
                  marginBottom: 16, fontStyle: 'italic',
                }}
              >
                "{d.buyer_argument}"
              </div>
              <EvidenceGrid items={d.buyer_evidences} />
            </div>
          </section>

          {/* Seller rebuttal */}
          <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                background: 'rgba(0,108,73,0.06)',
                padding: 16,
                borderBottom: '1px solid var(--color-outline-variant)',
                display: 'flex', alignItems: 'center', gap: 8,
                color: 'var(--color-secondary)',
              }}
            >
              <i className="pi pi-shop" />
              <h2 style={{ margin: 0, color: 'inherit' }}>Sanggahan Penjual</h2>
            </div>
            <div style={{ padding: 24 }}>
              <div
                style={{
                  background: 'var(--color-bg-subtle)',
                  padding: 14, borderRadius: 'var(--radius-md)',
                  marginBottom: 16, fontStyle: 'italic',
                }}
              >
                "{d.seller_response || 'Belum ada sanggahan dari penjual.'}"
              </div>
              <EvidenceGrid items={d.seller_evidences} />
            </div>
          </section>
        </div>

        {/* Right: decision + timeline */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 80 }}>
          <section
            className="card"
            style={{
              border: '2px solid var(--color-primary-container)',
              boxShadow: '0 4px 16px rgba(0,82,204,0.12)',
            }}
          >
            <h2 style={{ marginTop: 0, textAlign: 'center' }}>Keputusan Akhir</h2>
            <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', textAlign: 'center' }}>
              Sebagai admin, tinjau semua bukti secara objektif. Keputusan
              bersifat final dan tidak dapat diganggu gugat.
            </p>
            <Button
              label="Kembalikan Dana ke Pembeli"
              icon="pi pi-replay"
              severity="danger"
              onClick={() => decide('refund_buyer')}
              disabled={resolved}
              style={{ width: '100%', marginBottom: 8, height: 48 }}
            />
            <Button
              label="Teruskan Dana ke Penjual"
              icon="pi pi-wallet"
              severity="success"
              onClick={() => decide('release_seller')}
              disabled={resolved}
              style={{ width: '100%', height: 48 }}
            />
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--color-outline-variant)' }}>
              <div className="label-caps" style={{ marginBottom: 4 }}>
                Catatan Resolusi (opsional)
              </div>
              <InputTextarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tulis alasan keputusan..."
                disabled={resolved}
                style={{ width: '100%' }}
              />
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Timeline Kasus</h2>
            <Timeline items={[
              { date: d.paid_at, title: 'Transaksi Dibuat', icon: 'pi pi-check', color: 'var(--color-secondary)' },
              { date: d.shipped_at, title: 'Barang Terkirim', icon: 'pi pi-truck', color: 'var(--color-secondary)' },
              { date: d.refund_created_at, title: 'Komplain Pembeli Diajukan',
                icon: 'pi pi-exclamation-triangle', color: 'var(--color-error)' },
              { date: d.created_at, title: 'Sanggahan Penjual Diterima',
                icon: 'pi pi-sync', color: 'var(--color-warning)' },
            ]} />
          </section>
        </aside>
      </div>
    </DashboardLayout>
  );
}

function Cell({ label, value }) {
  return (
    <div>
      <div className="label-caps">{label}</div>
      <strong>{value}</strong>
    </div>
  );
}

function EvidenceGrid({ items = [] }) {
  if (!items.length) {
    return (
      <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
        Tidak ada bukti yang diunggah.
      </div>
    );
  }
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: 12,
      }}
    >
      {items.map((e) => {
        const url = e.file_url?.startsWith('http') ? e.file_url : `${apiBase}${e.file_url}`;
        const isImage = (e.file_type || '').startsWith('image');
        return (
          <a
            key={e.id}
            href={url}
            target="_blank"
            rel="noreferrer"
            style={{
              aspectRatio: '1',
              border: '1px solid var(--color-outline-variant)',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'var(--color-surface-container)',
            }}
          >
            {isImage ? (
              <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ textAlign: 'center', padding: 8, fontSize: 12 }}>
                <i className="pi pi-file" style={{ fontSize: 22 }} />
                <div>{e.original_name || 'file'}</div>
              </div>
            )}
          </a>
        );
      })}
    </div>
  );
}

function Timeline({ items }) {
  return (
    <div>
      {items.filter(Boolean).map((it, idx) => (
        <div
          key={idx}
          className="timeline-item"
          style={{ paddingBottom: 16 }}
        >
          <div
            className="timeline-dot"
            style={{
              background: it.color,
              boxShadow: `0 0 0 1px ${it.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: 10,
            }}
          >
            <i className={it.icon} style={{ fontSize: 10 }} />
          </div>
          <div className="label-caps">{formatDate(it.date)}</div>
          <strong>{it.title}</strong>
        </div>
      ))}
    </div>
  );
}
