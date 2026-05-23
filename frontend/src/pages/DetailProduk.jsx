import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Tag } from 'primereact/tag';
import TopBar from '../components/TopBar.jsx';
import { productService } from '../services/product.service.js';
import { formatRupiah } from '../utils/format.js';
import useAuthStore from '../store/authStore.js';

export default function DetailProduk() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    setLoading(true);
    productService
      .get(id)
      .then((res) => setProduct(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  const onBuy = () => {
    if (!user) navigate('/login', { state: { from: { pathname: `/buyer/checkout/${id}` } } });
    else navigate(`/buyer/checkout/${id}`);
  };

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

  return (
    <>
      <TopBar />
      <div className="container-page">
        {/* Breadcrumb */}
        <nav
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            color: 'var(--color-on-surface-variant)', fontSize: 14,
            marginBottom: 16,
          }}
        >
          <Link to="/" style={{ color: 'inherit' }}>Beranda</Link>
          <i className="pi pi-chevron-right" style={{ fontSize: 12 }} />
          <span>{product.category}</span>
          <i className="pi pi-chevron-right" style={{ fontSize: 12 }} />
          <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{product.name}</span>
        </nav>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
            gap: 24,
          }}
        >
          {/* Gallery */}
          <div>
            <div className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
              <img
                src={product.image_url}
                alt={product.name}
                style={{
                  width: '100%', aspectRatio: '16/10', objectFit: 'contain',
                  background: 'var(--color-surface)',
                }}
              />
              {product.is_verified && (
                <div
                  style={{
                    position: 'absolute', top: 16, left: 16,
                    background: 'var(--color-primary)', color: 'white',
                    padding: '4px 12px', borderRadius: 999,
                    fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
                    fontWeight: 600, letterSpacing: '0.05em',
                  }}
                >
                  <i className="pi pi-verified" style={{ marginRight: 4 }} />
                  PRODUK ASLI
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div
                style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'flex-start', marginBottom: 6,
                }}
              >
                <span className="label-caps">{product.category}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-warning)' }}>
                  <i className="pi pi-star-fill" style={{ fontSize: 14 }} />
                  <strong>{Number(product.rating || 0).toFixed(1)}</strong>
                  <span style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                    ({product.review_count} review)
                  </span>
                </span>
              </div>
              <h2 style={{ marginTop: 4, marginBottom: 16, fontSize: 24, lineHeight: 1.25 }}>
                {product.name}
              </h2>

              <div
                style={{
                  background: 'var(--color-surface-low)',
                  border: '1px solid var(--color-outline-variant)',
                  padding: 16, borderRadius: 'var(--radius-md)', marginBottom: 16,
                }}
              >
                <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                  Harga Unit
                </div>
                <div style={{ color: 'var(--color-primary)', fontSize: 28, fontWeight: 700 }}>
                  {formatRupiah(product.price)}
                </div>
              </div>

              <div className="escrow-banner" style={{ marginBottom: 16 }}>
                <i className="pi pi-shield" style={{ fontSize: 20 }} />
                <div>
                  <strong>Escrow Protected</strong>
                  <div style={{ fontSize: 13, marginTop: 2 }}>
                    Dana Anda aman. Seller baru menerima pembayaran setelah Anda
                    konfirmasi barang diterima.
                  </div>
                </div>
              </div>

              <Button
                label="Beli Sekarang"
                icon="pi pi-arrow-right"
                iconPos="right"
                severity="success"
                style={{ width: '100%', height: 48, marginBottom: 8 }}
                onClick={onBuy}
                disabled={product.stock <= 0}
              />
              <Button
                label="Hubungi Penjual"
                icon="pi pi-comment"
                outlined
                style={{ width: '100%', height: 48 }}
              />
            </div>

            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'var(--color-surface-container-high)',
                  color: 'var(--color-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700,
                }}
              >
                {(product.seller_shop_name || product.seller_name || 'S').slice(0, 1)}
              </div>
              <div style={{ flex: 1 }}>
                <strong>{product.seller_shop_name || product.seller_name}</strong>
                <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                  <i className="pi pi-map-marker" style={{ fontSize: 12, marginRight: 4 }} />
                  {product.seller_address || 'Indonesia'}
                  {' · '}
                  <Tag
                    severity="success"
                    value="Pro Seller"
                    style={{ fontSize: 10, padding: '2px 6px' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Resolution Timeline */}
        <div className="section-grid" style={{ marginTop: 24 }}>
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Ringkasan Produk</h3>
            <p style={{ color: 'var(--color-on-surface-variant)' }}>{product.description}</p>
          </div>
          <div className="card">
            <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="pi pi-verified" style={{ color: 'var(--color-primary)' }} />
              Jaminan Keamanan
            </h3>
            {[
              { n: 1, t: 'Pembayaran di Escrow',
                d: 'Dana disimpan sementara oleh sistem kami yang terenkripsi.' },
              { n: 2, t: 'Verifikasi & Pengiriman',
                d: 'Seller mengirim barang dengan kurir terpercaya.' },
              { n: 3, t: 'Konfirmasi Terima',
                d: 'Anda memiliki waktu 48 jam untuk mengecek kondisi barang sebelum dana dilepas.' },
            ].map((s) => (
              <div key={s.n} className="timeline-item" style={{ paddingBottom: 16 }}>
                <div className="timeline-dot">
                  <span
                    style={{
                      position: 'absolute', inset: 0, color: 'white', fontSize: 10,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700,
                    }}
                  >
                    {s.n}
                  </span>
                </div>
                <strong>{s.t}</strong>
                <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                  {s.d}
                </div>
              </div>
            ))}
            <div
              style={{
                marginTop: 12, padding: 12,
                background: 'rgba(245,158,11,0.1)',
                border: '1px solid rgba(245,158,11,0.3)',
                borderRadius: 'var(--radius-md)',
                display: 'flex', gap: 8, alignItems: 'flex-start',
              }}
            >
              <i className="pi pi-clock" style={{ color: 'var(--color-warning)' }} />
              <div>
                <strong style={{ fontSize: 14 }}>Perlindungan 48 Jam</strong>
                <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                  Ajukan komplain jika barang tidak sesuai sebelum window otomatis selesai.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
