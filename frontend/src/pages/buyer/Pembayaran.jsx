import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Checkbox } from 'primereact/checkbox';
import { Toast } from 'primereact/toast';
import TopBar from '../../components/TopBar.jsx';
import { productService } from '../../services/product.service.js';
import { orderService } from '../../services/order.service.js';
import { formatRupiah } from '../../utils/format.js';
import useAuthStore from '../../store/authStore.js';

export default function Pembayaran() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const toast = useRef(null);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saveToProfile, setSaveToProfile] = useState(true);
  const [editAddress, setEditAddress] = useState(false);

  useEffect(() => {
    productService.get(productId)
      .then((res) => setProduct(res.data))
      .finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    if (user) {
      setRecipient(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      // First-time users with empty address: open editor
      if (!user.address) setEditAddress(true);
    }
  }, [user]);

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
    if (!recipient || !phone || !address) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Lengkapi alamat',
        detail: 'Nama penerima, nomor HP, dan alamat wajib diisi.',
      });
      setEditAddress(true);
      return;
    }
    setSubmitting(true);
    try {
      const orderRes = await orderService.checkout({
        product_id: product.id,
        quantity: 1,
        shipping_recipient: recipient,
        shipping_phone: phone,
        shipping_address: address,
        save_address_to_profile: saveToProfile,
      });
      const orderId = orderRes.data.id;
      // Sync user store if address persisted
      if (saveToProfile && setUser) {
        setUser({ ...user, name: recipient, phone, address });
      }
      // Redirect to payment gateway page (mock Midtrans)
      navigate(`/buyer/payment/${orderId}`);
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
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
            {/* Shipping Address */}
            <section className="card">
              <div
                style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: 12,
                }}
              >
                <h2 style={{ margin: 0 }}>Alamat Pengiriman</h2>
                <Button
                  label={editAddress ? 'Selesai' : 'Ubah'}
                  text
                  size="small"
                  icon={editAddress ? 'pi pi-check' : 'pi pi-pencil'}
                  onClick={() => setEditAddress((v) => !v)}
                />
              </div>

              {!editAddress ? (
                <div style={{ display: 'flex', gap: 12 }}>
                  <i
                    className="pi pi-map-marker"
                    style={{ fontSize: 20, color: 'var(--color-neutral-gray)', marginTop: 4 }}
                  />
                  <div>
                    <strong>{recipient || '-'} (Utama)</strong>
                    <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 14 }}>
                      {address || 'Alamat belum diisi. Klik "Ubah" untuk mengisi.'}
                    </div>
                    <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 14, marginTop: 4 }}>
                      {phone || '-'}
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="form-row">
                    <label>Nama Penerima</label>
                    <InputText
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="Nama lengkap penerima"
                    />
                  </div>
                  <div className="form-row">
                    <label>No. Telepon</label>
                    <InputText
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812-3456-7890"
                    />
                  </div>
                  <div className="form-row">
                    <label>Alamat Lengkap</label>
                    <InputTextarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Jl. Contoh No. 1, Kelurahan, Kecamatan, Kota, Provinsi, Kode Pos"
                      autoResize
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Checkbox
                      inputId="save-addr"
                      checked={saveToProfile}
                      onChange={(e) => setSaveToProfile(e.checked)}
                    />
                    <label htmlFor="save-addr" style={{ fontSize: 14 }}>
                      Simpan ke profil saya untuk transaksi berikutnya
                    </label>
                  </div>
                </div>
              )}
            </section>

            {/* Order Items */}
            <section className="card">
              <h2 style={{ marginTop: 0 }}>Rincian Pesanan</h2>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <img
                  src={product.image_url}
                  alt={product.name}
                  style={{
                    width: 96, height: 96, objectFit: 'cover',
                    borderRadius: 'var(--radius-md)', flexShrink: 0,
                    background: 'var(--color-surface-container)',
                  }}
                />
                <div style={{ flex: 1 }}>
                  <span className="product-card-brand" style={{ fontSize: 11 }}>{product.brand}</span>
                  <strong style={{ display: 'block', marginTop: 2 }}>{product.name}</strong>
                  <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                    1 pasang
                  </div>
                  <div style={{ color: 'var(--color-primary)', fontWeight: 700, marginTop: 4 }}>
                    {formatRupiah(product.price)}
                  </div>
                </div>
              </div>
            </section>

            {/* Payment method info */}
            <section className="card">
              <h2 style={{ marginTop: 0 }}>Metode Pembayaran</h2>
              <p style={{ color: 'var(--color-on-surface-variant)', marginBottom: 0, fontSize: 14 }}>
                Anda dapat memilih metode pembayaran (Bank Transfer / E-Wallet
                / QRIS) di halaman selanjutnya. Dana akan ditahan oleh
                payment gateway berlisensi sebagai escrow.
              </p>
            </section>
          </div>

          {/* Right: Summary */}
          <aside className="card" style={{ position: 'sticky', top: 80 }}>
            <h2 style={{ marginTop: 0 }}>Ringkasan Harga</h2>
            <Row label="Subtotal" value={formatRupiah(subtotal)} />
            <Row label="Biaya Pengiriman" value={formatRupiah(shipping)} />
            <Row
              label="Biaya Escrow"
              value={<span style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>FREE</span>}
            />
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
                <strong>Perlindungan SoleSafe:</strong> Dana ditahan oleh
                Midtrans sampai Anda konfirmasi sepatu diterima. Anda dapat
                refund kapan saja sebelum confirm.
              </div>
            </div>
            <Button
              label={submitting ? 'Memproses...' : 'Lanjut ke Pembayaran'}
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
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
      <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
