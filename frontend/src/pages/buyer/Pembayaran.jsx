import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { RadioButton } from 'primereact/radiobutton';
import { Toast } from 'primereact/toast';
import { useRef } from 'react';
import TopBar from '../../components/TopBar.jsx';
import { productService } from '../../services/product.service.js';
import { orderService } from '../../services/order.service.js';
import { formatRupiah } from '../../utils/format.js';
import useAuthStore from '../../store/authStore.js';

export default function Pembayaran() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const toast = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState('bank_transfer');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    productService
      .get(productId)
      .then((res) => setProduct(res.data))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <>
        <TopBar />
        <div style={{ textAlign: 'center', padding: 80 }}>
          <ProgressSpinner />
        </div>
      </>
    );
  }
  if (!product) {
    return (
      <>
        <TopBar />
        <div className="container-page">Produk tidak ditemukan.</div>
      </>
    );
  }

  const subtotal = Number(product.price);
  const shipping = 25000;
  const total = subtotal + shipping;

  const submit = async () => {
    setSubmitting(true);
    try {
      const orderRes = await orderService.checkout({
        product_id: product.id,
        quantity: 1,
        payment_method: payment,
        shipping_recipient: user?.name,
        shipping_phone: user?.phone,
        shipping_address: user?.address || 'Jl. Sudirman No. 123, Jakarta',
      });
      const orderId = orderRes.data.id;
      // Simulate immediate payment
      await orderService.pay(orderId);
      toast.current?.show({
        severity: 'success', summary: 'Pembayaran berhasil',
        detail: 'Dana sudah ditahan di escrow. Menunggu penjual mengirim barang.',
      });
      setTimeout(() => navigate(`/buyer/orders/${orderId}`), 800);
    } catch (e) {
      toast.current?.show({
        severity: 'error', summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <TopBar />
      <Toast ref={toast} />
      <div className="container-page">
        <h1 style={{ marginTop: 0 }}>Pembayaran Aman</h1>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) 320px',
            gap: 24,
            alignItems: 'start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Shipping */}
            <section className="card">
              <div
                style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: 8,
                }}
              >
                <h2 style={{ margin: 0 }}>Alamat Pengiriman</h2>
                <Button label="Ubah" text size="small" />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <i
                  className="pi pi-map-marker"
                  style={{ fontSize: 20, color: 'var(--color-neutral-gray)', marginTop: 4 }}
                />
                <div>
                  <strong>{user?.name} (Utama)</strong>
                  <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 14 }}>
                    {user?.address || 'Jl. Sudirman No. 123, SCBD, Jakarta Selatan, DKI Jakarta'}
                  </div>
                  <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 14, marginTop: 4 }}>
                    {user?.phone || '+62 812-3456-7890'}
                  </div>
                </div>
              </div>
            </section>

            {/* Payment Methods */}
            <section className="card">
              <h2 style={{ marginTop: 0 }}>Metode Pembayaran</h2>
              {[
                { id: 'bank_transfer', label: 'Bank Transfer (VA)',
                  hint: 'BCA, Mandiri, BNI, BRI', icon: 'pi pi-building-columns' },
                { id: 'ewallet', label: 'E-Wallet',
                  hint: 'GoPay, OVO, Dana', icon: 'pi pi-wallet' },
              ].map((m) => (
                <div
                  key={m.id}
                  onClick={() => setPayment(m.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: 16, marginBottom: 8, cursor: 'pointer',
                    border: '1px solid',
                    borderColor: payment === m.id ? 'var(--color-primary)' : 'var(--color-outline-variant)',
                    background: payment === m.id ? 'var(--color-surface-low)' : 'white',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <div
                    style={{
                      width: 48, height: 48,
                      background: 'var(--color-surface-container-high)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <i className={m.icon} style={{ color: 'var(--color-primary)', fontSize: 22 }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <strong>{m.label}</strong>
                    <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                      {m.hint}
                    </div>
                  </div>
                  <RadioButton checked={payment === m.id} onChange={() => setPayment(m.id)} />
                </div>
              ))}
            </section>

            {/* Order Items */}
            <section className="card">
              <h2 style={{ marginTop: 0 }}>Rincian Pesanan</h2>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{
                    width: 80, height: 80, objectFit: 'cover',
                    borderRadius: 'var(--radius-md)', flexShrink: 0,
                    background: 'var(--color-surface-container)',
                  }}
                />
                <div style={{ flex: 1 }}>
                  <strong>{product.name}</strong>
                  <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                    {product.category} · 1 Unit
                  </div>
                  <div style={{ color: 'var(--color-primary)', fontWeight: 700, marginTop: 4 }}>
                    {formatRupiah(product.price)}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Summary */}
          <aside className="card" style={{ position: 'sticky', top: 80 }}>
            <h2 style={{ marginTop: 0 }}>Ringkasan Harga</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Row label="Subtotal" value={formatRupiah(subtotal)} />
              <Row label="Biaya Pengiriman" value={formatRupiah(shipping)} />
              <Row
                label="Biaya Escrow"
                value={<span style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>FREE</span>}
              />
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--color-outline-variant)', margin: '12px 0' }} />
            <div
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontWeight: 700, fontSize: 18,
              }}
            >
              <span>Total Tagihan</span>
              <span style={{ color: 'var(--color-primary)' }}>{formatRupiah(total)}</span>
            </div>
            <div
              style={{
                marginTop: 16, padding: 12,
                background: 'var(--color-surface-container)',
                border: '1px solid rgba(0,82,204,0.2)',
                borderRadius: 'var(--radius-md)',
                display: 'flex', gap: 8, fontSize: 13, lineHeight: 1.4,
              }}
            >
              <i className="pi pi-shield" style={{ color: 'var(--color-primary)' }} />
              <div>
                <strong>Perlindungan SafeTrade:</strong> Dana Anda akan ditahan
                di rekening penampung (escrow) dan hanya akan diteruskan ke
                penjual setelah Anda mengonfirmasi pesanan diterima.
              </div>
            </div>
            <Button
              label={submitting ? 'Memproses...' : 'Bayar Sekarang'}
              icon="pi pi-arrow-right"
              iconPos="right"
              severity="success"
              loading={submitting}
              onClick={submit}
              style={{ width: '100%', height: 48, marginTop: 16 }}
            />
          </aside>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
