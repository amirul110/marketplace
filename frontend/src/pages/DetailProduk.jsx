import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Tag } from 'primereact/tag';
import TopBar from '../components/TopBar.jsx';
import { productService } from '../services/product.service.js';
import { conversationService } from '../services/conversation.service.js';
import { formatRupiah } from '../utils/format.js';
import useAuthStore from '../store/authStore.js';

function parseJson(v) {
  if (!v) return [];
  if (typeof v === 'object') return v;
  try { return JSON.parse(v); } catch { return []; }
}

export default function DetailProduk() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [openingChat, setOpeningChat] = useState(false);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    setLoading(true);
    productService
      .get(id)
      .then((res) => {
        setProduct(res.data);
        const sizes = parseJson(res.data.sizes);
        const colors = parseJson(res.data.colors);
        if (sizes.length) setSize(sizes[0]);
        if (colors.length) setColor(colors[0]);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const onBuy = () => {
    if (!user) navigate('/login', { state: { from: { pathname: `/buyer/checkout/${id}` } } });
    else navigate(`/buyer/checkout/${id}`, { state: { size, color } });
  };

  const onContactSeller = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    if (user.role !== 'buyer') return;
    setOpeningChat(true);
    try {
      const res = await conversationService.getOrCreate({
        seller_id: product.seller_id,
        product_id: product.id,
      });
      navigate(`/buyer/chat/${res.data.id}`);
    } catch (e) {
      alert(e.response?.data?.message || e.message);
    } finally {
      setOpeningChat(false);
    }
  };

  const sizes = useMemo(() => parseJson(product?.sizes), [product]);
  const colors = useMemo(() => parseJson(product?.colors), [product]);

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
        <nav
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            color: 'var(--color-on-surface-variant)', fontSize: 14, marginBottom: 16,
          }}
        >
          <Link to="/" style={{ color: 'inherit' }}>Beranda</Link>
          <i className="pi pi-chevron-right" style={{ fontSize: 12 }} />
          <span>{product.category}</span>
          <i className="pi pi-chevron-right" style={{ fontSize: 12 }} />
          <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>{product.brand}</span>
        </nav>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)',
            gap: 24,
          }}
        >
          {/* Gallery */}
          <div>
            <div className="card fade-up" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
              <img
                src={product.image_url}
                alt={product.name}
                style={{
                  width: '100%', aspectRatio: '4/3', objectFit: 'cover',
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
                  <i className="pi pi-verified" style={{ marginRight: 4 }} /> 100% AUTHENTIC
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card fade-up-delay-1">
              <div
                style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'flex-start', marginBottom: 6,
                }}
              >
                <span className="product-card-brand" style={{ fontSize: 13 }}>
                  {product.brand}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-warning)' }}>
                  <i className="pi pi-star-fill" style={{ fontSize: 14 }} />
                  <strong>{Number(product.rating || 0).toFixed(1)}</strong>
                  <span style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                    ({product.review_count} review)
                  </span>
                </span>
              </div>
              <h2 style={{ marginTop: 4, marginBottom: 4, fontSize: 22, lineHeight: 1.25 }}>
                {product.name}
              </h2>
              {product.subtitle && (
                <p style={{ color: 'var(--color-on-surface-variant)', marginTop: 0, fontStyle: 'italic' }}>
                  {product.subtitle}
                </p>
              )}

              <div
                style={{
                  background: 'var(--color-surface-low)',
                  border: '1px solid var(--color-outline-variant)',
                  padding: 16, borderRadius: 'var(--radius-md)', marginBottom: 16,
                }}
              >
                <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>
                  Harga
                </div>
                <div style={{ color: 'var(--color-primary)', fontSize: 28, fontWeight: 700 }}>
                  {formatRupiah(product.price)}
                </div>
              </div>

              {/* Color picker */}
              {colors.length > 0 && (
                <div className="form-row">
                  <label>Pilih Warna: <span style={{ textTransform: 'none', color: 'var(--color-on-surface)' }}>{color?.name}</span></label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        title={c.name}
                        onClick={() => setColor(c)}
                        className={`color-swatch ${color?.name === c.name ? 'active' : ''}`}
                        style={{ background: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Size picker */}
              {sizes.length > 0 && (
                <div className="form-row">
                  <label>Pilih Ukuran (EU)</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`size-pill ${size === s ? 'active' : ''}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="escrow-banner" style={{ marginBottom: 16 }}>
                <i className="pi pi-shield" style={{ fontSize: 20 }} />
                <div>
                  <strong>Escrow Protected</strong>
                  <div style={{ fontSize: 13, marginTop: 2 }}>
                    Dana ditahan oleh payment gateway (Midtrans/Xendit) hingga
                    Anda konfirmasi sepatu sesuai. Tanpa KYC pribadi.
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
                label={openingChat ? 'Membuka chat...' : 'Hubungi Penjual'}
                icon="pi pi-comment"
                outlined
                loading={openingChat}
                style={{ width: '100%', height: 48 }}
                onClick={onContactSeller}
              />
            </div>

            <div className="card fade-up-delay-2" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
                  <Tag severity="success" value="Pro Seller" style={{ fontSize: 10, padding: '2px 6px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="section-grid" style={{ marginTop: 24 }}>
          <div className="card fade-up">
            <h3 style={{ marginTop: 0 }}>Tentang Produk</h3>
            <p style={{ color: 'var(--color-on-surface-variant)', whiteSpace: 'pre-line' }}>
              {product.description}
            </p>
            <div
              style={{
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: 16, marginTop: 16,
              }}
            >
              <Cell label="BRAND" value={product.brand || '-'} />
              <Cell label="GENDER" value={(product.gender || '-').toUpperCase()} />
              <Cell label="KATEGORI" value={product.category || '-'} />
              <Cell label="STOK" value={`${product.stock} pasang`} />
            </div>
          </div>
          <div className="card fade-up-delay-1">
            <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <i className="pi pi-verified" style={{ color: 'var(--color-primary)' }} />
              Jaminan Authenticity
            </h3>
            {[
              { n: 1, t: 'Verifikasi Sebelum Kirim',
                d: 'Setiap pasang dicek secara fisik oleh authenticator kami.' },
              { n: 2, t: 'Dana di Escrow Midtrans',
                d: 'Pembayaran ditampung di rekening penampung berlisensi BI/OJK.' },
              { n: 3, t: 'Easy Return',
                d: '48 jam window setelah barang sampai. Refund otomatis kalau tidak ori.' },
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
                <div style={{ color: 'var(--color-on-surface-variant)', fontSize: 13 }}>{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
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
