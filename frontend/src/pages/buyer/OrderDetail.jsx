import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import TopBar from '../../components/TopBar.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { orderService } from '../../services/order.service.js';
import { conversationService } from '../../services/conversation.service.js';
import { formatRupiah, formatDate, timeRemaining } from '../../utils/format.js';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useRef(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    setLoading(true);
    try {
      const res = await orderService.get(id);
      setOrder(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); /* eslint-disable-next-line */ }, [id]);

  const completeOrder = () => {
    confirmDialog({
      message: 'Anda mengonfirmasi telah menerima sepatu dengan kondisi baik. Dana akan langsung diteruskan ke penjual. Lanjutkan?',
      header: 'Konfirmasi Pesanan Selesai',
      icon: 'pi pi-shield',
      acceptLabel: 'Ya, Selesai',
      rejectLabel: 'Batal',
      accept: async () => {
        try {
          await orderService.complete(order.id);
          toast.current?.show({
            severity: 'success', summary: 'Pesanan Selesai',
            detail: 'Dana telah dilepaskan ke penjual.',
          });
          await reload();
        } catch (e) {
          toast.current?.show({
            severity: 'error', summary: 'Gagal',
            detail: e.response?.data?.message || e.message,
          });
        }
      },
    });
  };

  const markDelivered = async () => {
    await orderService.deliver(order.id);
    await reload();
  };

  const openChat = async () => {
    try {
      const res = await conversationService.getOrCreate({
        seller_id: order.seller_id,
        product_id: order.product_id,
        order_id: order.id,
      });
      navigate(`/buyer/chat/${res.data.id}`);
    } catch (e) {
      toast.current?.show({
        severity: 'error', summary: 'Gagal', detail: e.message,
      });
    }
  };

  if (loading) {
    return (<><TopBar /><div style={{ textAlign: 'center', padding: 80 }}><ProgressSpinner /></div></>);
  }
  if (!order) return <div className="container-page">Pesanan tidak ditemukan.</div>;

  const canConfirm = ['delivered', 'shipped'].includes(order.status);
  const canRefund = ['delivered', 'shipped'].includes(order.status);
  const hasActiveRefund = ['refund_requested', 'refund_approved', 'disputed'].includes(order.status);

  return (
    <>
      <TopBar />
      <Toast ref={toast} />
      <ConfirmDialog />
      <div className="container-page" style={{ maxWidth: 1100 }}>
        <Link to="/buyer/orders" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
          <i className="pi pi-chevron-left" /> Kembali ke pesanan
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <div>
            <div className="label-caps">ORDER ID: {order.order_code}</div>
            <h1 style={{ margin: '4px 0 0' }}>Detail Pesanan</h1>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {hasActiveRefund && (
          <div
            className="card fade-up"
            style={{
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid var(--color-warning)',
              marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 12,
            }}
          >
            <i className="pi pi-info-circle" style={{ color: 'var(--color-warning)', fontSize: 22 }} />
            <div style={{ flex: 1 }}>
              <strong>Ada permintaan pengembalian aktif</strong>
              <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                Pantau status proses refund Anda di halaman detail refund.
              </div>
            </div>
            <Button
              label="Lihat Refund"
              icon="pi pi-arrow-right"
              iconPos="right"
              size="small"
              onClick={() => navigate(`/buyer/orders/${order.id}/refund`)}
            />
          </div>
        )}

        <div className="section-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="order-card">
              {order.auto_complete_at && order.status === 'delivered' && (
                <div className="order-card-safety">
                  <i className="pi pi-clock" style={{ fontSize: 12 }} />
                  {timeRemaining(order.auto_complete_at) || '—'}
                </div>
              )}
              <img
                src={order.product_image} alt={order.product_name}
                className="order-card-image" style={{ width: 120, height: 120 }}
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0 }}>{order.product_name}</h3>
                <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                  {order.product_category} · Qty {order.quantity}
                </div>
                <div style={{ marginTop: 12, color: 'var(--color-primary)', fontSize: 22, fontWeight: 700 }}>
                  {formatRupiah(order.unit_price)}
                </div>
              </div>
            </div>

            <section className="card">
              <h3 style={{ marginTop: 0 }}>
                <i className="pi pi-map-marker" style={{ color: 'var(--color-primary)', marginRight: 6 }} />
                Alamat Pengiriman
              </h3>
              <div><strong>{order.shipping_recipient || '-'}</strong></div>
              <div style={{ fontSize: 14, color: 'var(--color-on-surface-variant)' }}>
                {order.shipping_address || '-'}
              </div>
              <div style={{ fontSize: 14, color: 'var(--color-on-surface-variant)', marginTop: 4 }}>
                {order.shipping_phone || '-'}
              </div>
            </section>

            <section className="card">
              <h3 style={{ marginTop: 0 }}>
                <i className="pi pi-truck" style={{ color: 'var(--color-primary)', marginRight: 6 }} />
                Informasi Pengiriman
              </h3>
              <Row label="Kurir" value={order.courier || '—'} />
              <Row label="No. Resi" value={
                <span className="font-mono" style={{ background: 'var(--color-surface-container)', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>
                  {order.tracking_number || '—'}
                </span>
              } />
              <Row label="Diterima" value={formatDate(order.delivered_at)} />
              {order.status === 'shipped' && (
                <Button
                  label="Tandai Sudah Sampai (Demo)"
                  icon="pi pi-check" size="small" outlined
                  onClick={markDelivered}
                  style={{ marginTop: 12 }}
                />
              )}
            </section>

            <section className="card">
              <h3 style={{ marginTop: 0 }}>Ringkasan Pembayaran</h3>
              <Row label="Subtotal" value={formatRupiah(order.unit_price * order.quantity)} />
              <Row label="Ongkos Kirim" value={formatRupiah(order.shipping_cost)} />
              <Row label="Biaya Escrow" value={formatRupiah(order.escrow_fee)} />
              <hr style={{ border: 'none', borderTop: '1px solid var(--color-outline-variant)', margin: '12px 0' }} />
              <Row
                label={<strong>Total</strong>}
                value={
                  <strong style={{ color: 'var(--color-primary)', fontSize: 18 }}>
                    {formatRupiah(order.total_amount)}
                  </strong>
                }
              />
            </section>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Tindakan</h3>
              {order.status === 'pending_payment' && (
                <Button
                  label="Lanjutkan Pembayaran"
                  icon="pi pi-credit-card"
                  severity="success"
                  onClick={() => navigate(`/buyer/payment/${order.id}`)}
                  style={{ width: '100%', height: 48, marginBottom: 8 }}
                />
              )}
              <Button
                label="Pesanan Selesai"
                icon="pi pi-check-circle"
                severity="success"
                disabled={!canConfirm}
                onClick={completeOrder}
                style={{ width: '100%', height: 48, marginBottom: 8 }}
              />
              <Button
                label="Ajukan Pengembalian"
                icon="pi pi-replay"
                severity="danger"
                outlined
                disabled={!canRefund}
                onClick={() => navigate(`/buyer/orders/${order.id}/refund`)}
                style={{ width: '100%', height: 48, marginBottom: 8 }}
              />
              <Button
                label="Hubungi Penjual"
                icon="pi pi-comments"
                outlined
                onClick={openChat}
                style={{ width: '100%', height: 48 }}
              />
            </div>

            <div
              className="card"
              style={{
                background: 'var(--color-primary-fixed)',
                color: 'var(--color-primary)',
                borderColor: 'transparent',
              }}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <i className="pi pi-shield" style={{ fontSize: 22 }} />
                <div>
                  <strong>Escrow Protected</strong>
                  <div style={{ fontSize: 13 }}>
                    Dana ditahan aman di rekening penampung Midtrans hingga
                    Anda mengonfirmasi penerimaan.
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div
      style={{
        display: 'flex', justifyContent: 'space-between',
        padding: '6px 0', borderBottom: '1px solid var(--color-surface-variant, #e1e2ec)',
      }}
    >
      <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
