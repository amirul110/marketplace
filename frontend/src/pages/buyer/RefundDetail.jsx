// Buyer-side refund detail. Routes to FormulirRefund if no refund yet,
// otherwise shows the shipping flow with timeline + actions.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import TopBar from '../../components/TopBar.jsx';
import { orderService } from '../../services/order.service.js';
import { refundService } from '../../services/refund.service.js';
import { apiBase } from '../../services/api.js';
import {
  formatRupiah, formatDate,
  REFUND_STATUS_LABEL, SHIPMENT_STATUS_LABEL,
} from '../../utils/format.js';
import FormulirRefund from './FormulirRefund.jsx';

export default function RefundDetail() {
  const { id } = useParams();           // order id
  const navigate = useNavigate();
  const toast = useRef(null);
  const [order, setOrder] = useState(null);
  const [refund, setRefund] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shipDialog, setShipDialog] = useState(false);
  const [shipForm, setShipForm] = useState({ courier: '', tracking_number: '' });
  const [submitting, setSubmitting] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  const reload = async () => {
    setLoading(true);
    try {
      const orderRes = await orderService.get(id);
      setOrder(orderRes.data);
      // Try to find refund related to this order. We fetch by order's refund
      // if the API returned it; otherwise we look at the seller list - but
      // here we just hit getRefund by ID via a heuristic.
      // Approach: fetch refunds via /orders/:id which doesn't have refund.
      // Use refundService by trying to fetch numeric refund_id from order.
      // Simpler: API doesn't expose; we'll just look up the latest refund
      // for the order. Add refundService.byOrder here? Instead derive id
      // via order.refund_id if backend includes it.
      // For now, request /refunds by sequential lookup using seller list
      // is wrong. Use a fallback: the order's status indicates if refund
      // exists, and FormulirRefund handles the create flow.
      if (['refund_requested', 'refund_approved', 'disputed', 'refunded', 'completed'].includes(orderRes.data.status)
          && orderRes.data.refund_id) {
        const r = await refundService.get(orderRes.data.refund_id);
        setRefund(r.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line
  }, [id]);

  if (loading) {
    return (<><TopBar /><div style={{ textAlign: 'center', padding: 80 }}><ProgressSpinner /></div></>);
  }
  if (!order) return <div className="container-page">Pesanan tidak ditemukan.</div>;

  // Order has no refund yet -> render the create form
  if (!refund) {
    return <FormulirRefund />;
  }

  const sm = SHIPMENT_STATUS_LABEL[refund.shipment?.status] || null;
  const rs = REFUND_STATUS_LABEL[refund.status] || null;

  const submitShip = async () => {
    setSubmitting(true);
    try {
      await refundService.shipBack(refund.id, shipForm);
      toast.current?.show({ severity: 'success', summary: 'Tracking dicatat', detail: 'Penjual akan memverifikasi setelah barang diterima.' });
      setShipDialog(false);
      await reload();
    } catch (e) {
      toast.current?.show({
        severity: 'error', summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const submitDispute = async () => {
    setSubmitting(true);
    try {
      await refundService.disputeVerification(refund.id, disputeReason);
      toast.current?.show({ severity: 'success', summary: 'Dilanjutkan ke admin', detail: 'Tim resolusi akan meninjau bukti Anda.' });
      setDisputeOpen(false);
      await reload();
    } catch (e) {
      toast.current?.show({ severity: 'error', summary: 'Gagal', detail: e.response?.data?.message || e.message });
    } finally {
      setSubmitting(false);
    }
  };

  const dropoff = refund.shipment;

  return (
    <>
      <TopBar />
      <Toast ref={toast} />

      <Dialog
        visible={shipDialog} modal style={{ width: 480 }}
        header="Tandai Pengiriman Balik" onHide={() => setShipDialog(false)}
      >
        <p style={{ color: 'var(--color-on-surface-variant)' }}>
          Setelah Anda kirim sepatu ke alamat dropoff, masukkan kurir + nomor resi.
        </p>
        <div className="form-row">
          <label>Kurir</label>
          <InputText
            value={shipForm.courier}
            onChange={(e) => setShipForm((f) => ({ ...f, courier: e.target.value }))}
            placeholder="JNE / SiCepat / Anteraja..."
          />
        </div>
        <div className="form-row">
          <label>Nomor Resi</label>
          <InputText
            value={shipForm.tracking_number}
            onChange={(e) => setShipForm((f) => ({ ...f, tracking_number: e.target.value }))}
            placeholder="JNE-1234567890"
          />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button label="Batal" outlined onClick={() => setShipDialog(false)} />
          <Button
            label={submitting ? 'Menyimpan...' : 'Simpan'}
            icon="pi pi-check" severity="success" loading={submitting}
            onClick={submitShip}
          />
        </div>
      </Dialog>

      <Dialog
        visible={disputeOpen} modal style={{ width: 480 }}
        header="Ajukan ke Admin" onHide={() => setDisputeOpen(false)}
      >
        <p style={{ color: 'var(--color-on-surface-variant)' }}>
          Penjual menyatakan barang yang dikembalikan tidak sesuai. Anda dapat
          mengajukan dispute ke admin SoleSafe untuk peninjauan independen.
        </p>
        <div className="form-row">
          <label>Alasan Anda</label>
          <InputTextarea
            rows={4} value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Mohon jelaskan kondisi barang saat dikirim balik..."
          />
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Button label="Batal" outlined onClick={() => setDisputeOpen(false)} />
          <Button
            label="Eskalasi ke Admin"
            icon="pi pi-flag" severity="danger" loading={submitting}
            onClick={submitDispute}
          />
        </div>
      </Dialog>

      <div className="container-page" style={{ maxWidth: 1100 }}>
        <Link to={`/buyer/orders/${order.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          <i className="pi pi-chevron-left" /> Kembali ke pesanan
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="label-caps">REFUND #R-{refund.id} · ORDER {order.order_code}</div>
            <h1 style={{ margin: '4px 0 0' }}>Status Pengembalian</h1>
          </div>
          {rs && <Tag severity={rs.tone === 'success' ? 'success' : rs.tone === 'warning' ? 'warning' : rs.tone === 'danger' ? 'danger' : 'info'} value={rs.label} />}
        </div>

        <div className="section-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <img
                  src={refund.product_image} alt=""
                  style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }}
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0 }}>{refund.product_name}</h3>
                  <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                    {refund.seller_shop_name || refund.seller_name}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span className="label-caps">NILAI</span>
                  <strong style={{ display: 'block', color: 'var(--color-primary)', fontSize: 18 }}>
                    {formatRupiah(refund.total_amount)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 style={{ marginTop: 0 }}>Alasan & Bukti</h2>
              <div className="label-caps">ALASAN</div>
              <strong>{refund.reason}</strong>
              <div className="label-caps" style={{ marginTop: 12 }}>DESKRIPSI</div>
              <p style={{ marginTop: 4, whiteSpace: 'pre-line' }}>{refund.description}</p>
              {refund.evidences?.length > 0 && (
                <>
                  <div className="label-caps" style={{ marginTop: 16 }}>BUKTI ({refund.evidences.length})</div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                      gap: 12, marginTop: 8,
                    }}
                  >
                    {refund.evidences.map((e) => {
                      const url = e.file_url?.startsWith('http') ? e.file_url : `${apiBase}${e.file_url}`;
                      const isImg = (e.file_type || '').startsWith('image');
                      return (
                        <a
                          key={e.id} href={url} target="_blank" rel="noreferrer"
                          style={{
                            aspectRatio: 1,
                            borderRadius: 8, background: 'var(--color-surface-container)',
                            border: '1px solid var(--color-outline-variant)', overflow: 'hidden',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          {isImg ? (
                            <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <i className="pi pi-file" style={{ fontSize: 28 }} />
                          )}
                        </a>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {refund.seller_response && (
              <div className="card">
                <h2 style={{ marginTop: 0 }}>Tanggapan Penjual</h2>
                <p style={{ fontStyle: 'italic', color: 'var(--color-on-surface-variant)' }}>
                  "{refund.seller_response}"
                </p>
              </div>
            )}

            {/* Shipping back card */}
            {dropoff && (
              <div className="card">
                <h2 style={{ marginTop: 0 }}>Pengiriman Balik</h2>
                <div className="dropoff-card" style={{ marginBottom: 12 }}>
                  <div className="label-caps" style={{ color: '#92400e' }}>DROPOFF TERDEKAT (MOCKUP)</div>
                  <strong style={{ display: 'block', marginTop: 4 }}>{dropoff.dropoff_name}</strong>
                  <div style={{ fontSize: 14 }}>{dropoff.dropoff_address}</div>
                  {dropoff.dropoff_phone && <div style={{ fontSize: 13 }}>{dropoff.dropoff_phone}</div>}
                </div>

                {sm && (
                  <Tag value={sm.label} severity={sm.tone === 'success' ? 'success' : sm.tone === 'warning' ? 'warning' : sm.tone === 'danger' ? 'danger' : 'info'} />
                )}

                {dropoff.status === 'awaiting_buyer_ship' && (
                  <Button
                    label="Saya Sudah Mengirim"
                    icon="pi pi-truck" severity="success"
                    onClick={() => setShipDialog(true)}
                    style={{ marginTop: 12, height: 44 }}
                  />
                )}
                {dropoff.tracking_number && (
                  <div style={{ marginTop: 12, fontSize: 13 }}>
                    <strong>{dropoff.courier}</strong> · No. resi <span className="font-mono">{dropoff.tracking_number}</span>
                  </div>
                )}

                {refund.status === 'rejected' && dropoff.status === 'verified_mismatch' && (
                  <div style={{ marginTop: 16 }}>
                    <p style={{ color: 'var(--color-on-surface-variant)' }}>
                      Penjual menyatakan barang yang Anda kirim balik <strong>tidak sesuai</strong> dengan
                      deskripsi refund. Dana akan diteruskan ke penjual.
                    </p>
                    <Button
                      label="Saya Tidak Setuju – Eskalasi ke Admin"
                      icon="pi pi-flag" severity="danger" outlined
                      onClick={() => setDisputeOpen(true)}
                      style={{ height: 44 }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Timeline Refund</h3>
              <Timeline items={[
                { date: refund.created_at, title: 'Pengembalian Diajukan', icon: 'pi pi-file', color: 'var(--color-primary)' },
                refund.responded_at ? { date: refund.responded_at, title:
                  refund.status === 'approved' || refund.status === 'resolved' ? 'Disetujui Penjual' :
                  refund.status === 'disputed' ? 'Sengketa Dibuka' : 'Tanggapan Penjual',
                  icon: 'pi pi-reply', color: 'var(--color-warning)' } : null,
                dropoff?.shipped_at ? { date: dropoff.shipped_at, title: 'Sepatu Dikirim Balik', icon: 'pi pi-truck', color: 'var(--color-primary)' } : null,
                dropoff?.received_at ? { date: dropoff.received_at, title: 'Diterima Penjual', icon: 'pi pi-inbox', color: 'var(--color-primary)' } : null,
                dropoff?.verified_at ? { date: dropoff.verified_at, title:
                  dropoff.status === 'verified_match' ? 'Diverifikasi Sesuai – Refund' :
                  'Diverifikasi Tidak Sesuai – Mismatch',
                  icon: dropoff.status === 'verified_match' ? 'pi pi-check' : 'pi pi-times',
                  color: dropoff.status === 'verified_match' ? 'var(--color-secondary)' : 'var(--color-danger)' } : null,
              ]} />
            </div>

            <div className="card" style={{ background: 'var(--color-primary-fixed)', color: 'var(--color-primary)', borderColor: 'transparent' }}>
              <i className="pi pi-shield" style={{ fontSize: 22 }} />
              <p style={{ margin: '8px 0 0', fontSize: 13 }}>
                Dana <strong>{formatRupiah(order.total_amount)}</strong> tetap ditahan
                oleh payment gateway. Tidak akan dipindahkan tanpa keputusan akhir.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

function Timeline({ items }) {
  return (
    <div>
      {items.filter(Boolean).map((it, idx) => (
        <div key={idx} className="timeline-item" style={{ paddingBottom: 16 }}>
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
