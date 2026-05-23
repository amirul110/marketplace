import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { orderService } from '../../services/order.service.js';
import { refundService } from '../../services/refund.service.js';
import { formatRupiah, formatDate } from '../../utils/format.js';

export default function DashboardToko() {
  const [orders, setOrders] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectFor, setRejectFor] = useState(null);
  const [rejectMsg, setRejectMsg] = useState('');
  const toast = useRef(null);

  const reload = async () => {
    setLoading(true);
    try {
      const [oRes, rRes] = await Promise.all([
        orderService.myOrders(),
        refundService.listForSeller(),
      ]);
      setOrders(oRes.data || []);
      setRefunds(rRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const approve = async (refund) => {
    try {
      await refundService.approve(refund.id);
      toast.current?.show({
        severity: 'success',
        summary: 'Pengembalian disetujui',
        detail: `Dana akan dikembalikan ke pembeli untuk ${refund.order_code}.`,
      });
      await reload();
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    }
  };

  const submitReject = async () => {
    if (!rejectMsg || rejectMsg.length < 5) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Tulis sanggahan minimal 5 karakter',
      });
      return;
    }
    try {
      await refundService.reject(rejectFor.id, rejectMsg);
      toast.current?.show({
        severity: 'success',
        summary: 'Banding diajukan',
        detail: 'Kasus akan diteruskan ke admin sebagai sengketa.',
      });
      setRejectFor(null);
      setRejectMsg('');
      await reload();
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    }
  };

  const ship = async (order) => {
    try {
      await orderService.ship(order.id, {
        courier: 'SafeExpress Priority',
        tracking_number: 'TRK-' + Math.random().toString(36).slice(2, 12).toUpperCase(),
      });
      toast.current?.show({
        severity: 'success',
        summary: 'Pesanan dikirim',
        detail: `${order.order_code} telah ditandai dikirim.`,
      });
      await reload();
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    }
  };

  const pendingRefunds = refunds.filter((r) => r.status === 'pending');

  return (
    <DashboardLayout>
      <Toast ref={toast} />
      <Dialog
        visible={!!rejectFor}
        modal
        style={{ width: 480 }}
        header="Tolak & Ajukan Banding"
        onHide={() => setRejectFor(null)}
      >
        <p style={{ color: 'var(--color-on-surface-variant)' }}>
          Kasus akan diteruskan ke admin untuk mediasi. Tuliskan sanggahan
          Anda secara jelas:
        </p>
        <InputTextarea
          rows={4}
          value={rejectMsg}
          onChange={(e) => setRejectMsg(e.target.value)}
          style={{ width: '100%' }}
          placeholder="Tuliskan sanggahan dan bukti pendukung..."
        />
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
          <Button label="Batal" outlined onClick={() => setRejectFor(null)} />
          <Button label="Kirim Banding" severity="danger" onClick={submitReject} />
        </div>
      </Dialog>

      <header style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0 }}>Active Orders</h1>
        <p style={{ color: 'var(--color-on-surface-variant)', margin: '4px 0 0' }}>
          Kelola transaksi escrow bernilai tinggi dan permintaan resolusi.
        </p>
      </header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ProgressSpinner />
        </div>
      ) : (
        <div className="section-grid">
          {/* Main */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {pendingRefunds.length === 0 && (
              <div className="card" style={{ background: 'var(--color-surface-low)' }}>
                <i
                  className="pi pi-check-circle"
                  style={{ color: 'var(--color-secondary)', marginRight: 8 }}
                />
                Tidak ada permintaan pengembalian yang menunggu tanggapan Anda.
              </div>
            )}

            {pendingRefunds.map((r) => (
              <div key={r.id} className="action-required-card">
                <div className="action-required-flag">
                  <i className="pi pi-exclamation-triangle" /> Action Required
                </div>
                <div style={{ display: 'flex', gap: 16, marginBottom: 16, marginTop: 12 }}>
                  <img
                    src={r.product_image}
                    alt=""
                    style={{
                      width: 96, height: 96, objectFit: 'cover',
                      borderRadius: 'var(--radius-md)',
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex', justifyContent: 'space-between',
                        alignItems: 'flex-start', flexWrap: 'wrap', gap: 8,
                      }}
                    >
                      <h3 style={{ margin: 0 }}>Order #{r.order_code}</h3>
                      <span className="badge badge-danger">Refund Requested</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', margin: '6px 0' }}>
                      Buyer: <strong>{r.buyer_name}</strong> · Amount:{' '}
                      <strong>{formatRupiah(r.total_amount)}</strong>
                    </div>
                    <div
                      style={{
                        background: 'var(--color-surface-low)',
                        border: '1px solid var(--color-outline-variant)',
                        padding: 12, borderRadius: 'var(--radius-md)',
                      }}
                    >
                      <div className="label-caps" style={{ marginBottom: 4 }}>
                        <i className="pi pi-exclamation-triangle" style={{ color: 'var(--color-danger)' }} />
                        {' '}Buyer's Dispute Summary
                      </div>
                      <em>"{r.description}"</em>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button
                    label="Setujui Pengembalian"
                    icon="pi pi-check-circle"
                    severity="success"
                    onClick={() => approve(r)}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                  <Button
                    label="Tolak & Ajukan Banding"
                    icon="pi pi-flag"
                    severity="danger"
                    outlined
                    onClick={() => setRejectFor(r)}
                    style={{ flex: 1, minWidth: 200 }}
                  />
                </div>
              </div>
            ))}

            {/* Active orders */}
            {orders.map((o) => (
              <div
                key={o.id}
                className="card"
                style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', flexWrap: 'wrap', gap: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div
                    style={{
                      width: 48, height: 48,
                      background: 'var(--color-primary-fixed)',
                      color: 'var(--color-primary)',
                      borderRadius: 'var(--radius-sm)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <i className="pi pi-box" style={{ fontSize: 22 }} />
                  </div>
                  <div>
                    <strong>Order #{o.order_code}</strong>
                    <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                      {formatRupiah(o.total_amount)} · {o.product_name}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <StatusBadge status={o.status} />
                  {o.status === 'paid_escrow' && (
                    <Button
                      label="Tandai Dikirim"
                      icon="pi pi-truck"
                      size="small"
                      severity="success"
                      onClick={() => ship(o)}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Resolution Timeline</h3>
              {pendingRefunds.length > 0 ? (
                pendingRefunds.slice(0, 1).map((r) => (
                  <div key={r.id}>
                    <div className="timeline-item" style={{ paddingBottom: 16 }}>
                      <div className="timeline-dot" style={{ background: 'var(--color-danger)' }} />
                      <div className="label-caps" style={{ color: 'var(--color-danger)' }}>
                        {formatDate(r.created_at)}
                      </div>
                      <strong>Refund Requested by {r.buyer_name}</strong>
                      <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                        Reason: {r.reason}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 14 }}>
                  Tidak ada aktivitas resolusi.
                </div>
              )}
            </div>

            <div
              className="card"
              style={{ background: 'rgba(0,82,204,0.05)', borderColor: 'rgba(0,61,155,0.2)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <i className="pi pi-shield" style={{ color: 'var(--color-primary)' }} />
                <strong style={{ color: 'var(--color-primary)' }}>Escrow Protection</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                Dana ditahan secara aman. Jika Anda menolak refund, tim
                resolusi kami akan meninjau seluruh bukti dalam 48 jam.
              </p>
            </div>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}
