import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { InputText } from 'primereact/inputtext';
import TopBar from '../components/TopBar.jsx';
import { productService } from '../services/product.service.js';
import { formatRupiah } from '../utils/format.js';
import useAuthStore from '../store/authStore.js';

const CATEGORIES = ['All', 'Running', 'Sneakers', 'Basketball', 'Casual', 'Skate'];
const BRAND_LOOP = ['NIKE', 'ADIDAS', 'NEW BALANCE', 'PUMA', 'CONVERSE', 'VANS', 'ASICS', 'HOKA', 'ONITSUKA', 'JORDAN'];

export default function Beranda() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    setLoading(true);
    productService
      .list()
      .then((res) => setProducts(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = products;
    if (category !== 'All') list = list.filter((p) => p.category === category);
    if (search) list = list.filter((p) =>
      `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase())
    );
    return list;
  }, [products, category, search]);

  const heroProduct = products[0];

  return (
    <>
      <TopBar />
      <div className="container-wide">
        {/* Hero */}
        <section className="hero-shoes">
          <div className="fade-up">
            <span className="label-caps" style={{ color: 'rgba(255,255,255,0.7)', marginBottom: 12, display: 'inline-block' }}>
              <i className="pi pi-shield" /> 100% AUTHENTIC · ESCROW PROTECTED
            </span>
            <h1>
              Sepatu Original.<br />
              Belanja <span className="highlight">tanpa khawatir</span>.
            </h1>
            <p>
              Marketplace sepatu premium dengan sistem escrow. Dana Anda
              ditahan sampai sepatu sampai di tangan dan dipastikan ori.
              Bisa refund kalau tidak sesuai — no questions asked.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Button
                label="Mulai Belanja"
                icon="pi pi-shopping-cart"
                severity="success"
                rounded
                onClick={() =>
                  document
                    .getElementById('produk-unggulan')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              />
              {!user && (
                <Button
                  label="Masuk Sekarang"
                  icon="pi pi-sign-in"
                  rounded outlined
                  style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}
                  onClick={() => navigate('/login')}
                />
              )}
            </div>

            <div className="hero-stats fade-up-delay-1">
              <div className="hero-stat">
                <div className="num">12+</div>
                <div className="lbl">Premium Brands</div>
              </div>
              <div className="hero-stat">
                <div className="num">2.4K+</div>
                <div className="lbl">Sepatu Terverifikasi</div>
              </div>
              <div className="hero-stat">
                <div className="num">99.6%</div>
                <div className="lbl">Buyer Happy Rate</div>
              </div>
            </div>
          </div>

          <div className="hero-shoe-card fade-up-delay-2">
            <div className="hero-shoe-img">
              {heroProduct ? (
                <img src={heroProduct.image_url} alt={heroProduct.name} />
              ) : (
                <i className="pi pi-shop" style={{ fontSize: 80, color: 'rgba(255,255,255,0.4)' }} />
              )}
            </div>
          </div>
        </section>

        {/* Brand strip */}
        <div className="brand-strip">
          <div className="brand-strip-track">
            {[...BRAND_LOOP, ...BRAND_LOOP].map((b, i) => (
              <span key={i}>{b}</span>
            ))}
          </div>
        </div>

        {/* Search + categories */}
        <div className="cat-row">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`cat-chip ${category === c ? 'active' : ''}`}
              onClick={() => setCategory(c)}
              type="button"
            >
              {c}
            </button>
          ))}
          <div style={{ marginLeft: 'auto', minWidth: 240 }}>
            <span className="p-input-icon-left" style={{ width: '100%' }}>
              <i className="pi pi-search" />
              <InputText
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari sepatu / brand..."
                style={{ width: '100%', height: 42, paddingLeft: 36, borderRadius: 999 }}
              />
            </span>
          </div>
        </div>

        {/* Products */}
        <section id="produk-unggulan">
          <div
            style={{
              display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
              marginBottom: 16, flexWrap: 'wrap', gap: 8,
            }}
          >
            <div>
              <h2 style={{ margin: 0 }}>Koleksi Sepatu Pilihan</h2>
              <p style={{ color: 'var(--color-on-surface-variant)', margin: 0 }}>
                Brand premium dengan verifikasi authenticator kami.
              </p>
            </div>
            <span className="label-caps">
              {filtered.length} produk{category !== 'All' ? ` di ${category}` : ''}
            </span>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <ProgressSpinner />
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((p, i) => (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className="product-card fade-up"
                  style={{ color: 'inherit', textDecoration: 'none', animationDelay: `${i * 30}ms` }}
                >
                  <div style={{ overflow: 'hidden' }}>
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="product-card-image"
                      onError={(e) => {
                        e.currentTarget.style.background = 'var(--color-surface-container)';
                      }}
                    />
                  </div>
                  <div className="product-card-body">
                    <span className="product-card-brand">{p.brand || p.category}</span>
                    <strong style={{ fontSize: 15, lineHeight: 1.3 }}>{p.name}</strong>
                    <span style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
                      {p.subtitle || p.category}
                    </span>
                    <div className="price-row">
                      <span className="price">{formatRupiah(p.price)}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-warning)', fontSize: 13 }}>
                        <i className="pi pi-star-fill" style={{ fontSize: 12 }} />
                        <strong>{Number(p.rating || 0).toFixed(1)}</strong>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Trust */}
        <section
          style={{
            marginTop: 56,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
          }}
        >
          {[
            { icon: 'pi pi-shield', title: 'Escrow Terjamin',
              desc: 'Pembayaran ditahan oleh Midtrans (PG resmi OJK) sampai sepatu diterima dan dipastikan ori.' },
            { icon: 'pi pi-verified', title: '100% Authentic',
              desc: 'Setiap pasang diverifikasi oleh authenticator profesional kami sebelum dikirim.' },
            { icon: 'pi pi-replay', title: 'Easy Refund',
              desc: 'Tidak puas? Kirim balik ke dropoff terdekat — uang kembali ke rekening Anda dalam 1×24 jam.' },
            { icon: 'pi pi-headphones', title: 'Dukungan 24/7',
              desc: 'Tim resolusi siap membantu jika ada masalah dengan sepatu Anda.' },
          ].map((s, i) => (
            <div key={s.title} className="card fade-up" style={{ textAlign: 'center', animationDelay: `${i * 60}ms` }}>
              <i className={s.icon} style={{ fontSize: 32, color: 'var(--color-primary)' }} />
              <h3 style={{ margin: '12px 0 4px' }}>{s.title}</h3>
              <p style={{ color: 'var(--color-on-surface-variant)', margin: 0, fontSize: 14 }}>{s.desc}</p>
            </div>
          ))}
        </section>

        <footer
          style={{
            marginTop: 64, padding: '32px 16px', textAlign: 'center',
            color: 'var(--color-on-surface-variant)', fontSize: 13,
          }}
        >
          <strong>SoleSafe Escrow</strong> · Marketplace Sepatu Premium · ©{' '}
          {new Date().getFullYear()} · Powered by SafeTrade Escrow
        </footer>
      </div>
    </>
  );
}
