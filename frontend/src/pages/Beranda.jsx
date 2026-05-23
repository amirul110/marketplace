import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { InputText } from 'primereact/inputtext';
import TopBar from '../components/TopBar.jsx';
import { productService } from '../services/product.service.js';
import { formatRupiah } from '../utils/format.js';
import useAuthStore from '../store/authStore.js';

export default function Beranda() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    setLoading(true);
    productService
      .list()
      .then((res) => setProducts(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    : products;

  return (
    <>
      <TopBar />
      <div className="container-page">
        {/* Hero */}
        <section className="hero">
          <div>
            <h1>Transaksi Aman Tanpa Khawatir.</h1>
            <p>
              Sistem escrow terpercaya untuk melindungi dana pembeli dan
              memastikan pembayaran diterima penjual setelah barang
              diverifikasi. Transparan, aman, dan profesional.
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
                  rounded
                  outlined
                  style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}
                  onClick={() => navigate('/login')}
                />
              )}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.2)',
                padding: 24,
                borderRadius: 'var(--radius-xl)',
                width: '100%', maxWidth: 360,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 48, height: 48, borderRadius: '50%',
                    background: 'var(--color-secondary-container)',
                    color: 'var(--color-on-secondary-container)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <i className="pi pi-check-circle" style={{ fontSize: 24 }} />
                </div>
                <div>
                  <div className="label-caps" style={{ color: 'rgba(255,255,255,0.8)' }}>
                    Total Verified
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>IDR 2.4B+</div>
                </div>
              </div>
              <div style={{ marginTop: 16, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>
                Dana diamankan oleh sistem escrow Kami. Pembayaran hanya
                dilepas setelah pembeli mengonfirmasi barang.
              </div>
            </div>
          </div>
        </section>

        {/* Search */}
        <div style={{ maxWidth: 480, marginBottom: 24 }}>
          <span className="p-input-icon-left" style={{ width: '100%' }}>
            <i className="pi pi-search" />
            <InputText
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              style={{ width: '100%', height: 44, paddingLeft: 36, borderRadius: 999 }}
            />
          </span>
        </div>

        {/* Product Grid */}
        <section id="produk-unggulan">
          <div
            style={{
              display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <div>
              <h2 style={{ margin: 0 }}>Produk Unggulan</h2>
              <p style={{ color: 'var(--color-on-surface-variant)', margin: 0 }}>
                Koleksi pilihan dengan verifikasi ketat.
              </p>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <ProgressSpinner />
            </div>
          ) : (
            <div className="product-grid">
              {filtered.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className="product-card"
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="product-card-image"
                    onError={(e) => {
                      e.currentTarget.style.background = 'var(--color-surface-container)';
                    }}
                  />
                  <div className="product-card-body">
                    <span className="label-caps">{p.category}</span>
                    <strong style={{ fontSize: 16, lineHeight: 1.3 }}>{p.name}</strong>
                    <div
                      style={{
                        marginTop: 'auto', display: 'flex',
                        justifyContent: 'space-between', alignItems: 'center', gap: 8,
                      }}
                    >
                      <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                        {formatRupiah(p.price)}
                      </span>
                      {p.is_verified && (
                        <span className="badge badge-success">
                          <i className="pi pi-verified" style={{ fontSize: 12 }} />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Trust Stats */}
        <section
          style={{
            marginTop: 48,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
          }}
        >
          {[
            { icon: 'pi pi-shield', title: 'Dana Terjamin',
              desc: 'Pembayaran hanya dilepaskan jika barang sudah sesuai kesepakatan.' },
            { icon: 'pi pi-flag', title: 'Resolusi Sengketa',
              desc: 'Tim mediator profesional kami siap membantu jika terjadi ketidaksesuaian.' },
            { icon: 'pi pi-headphones', title: 'Dukungan 24/7',
              desc: 'Kami selalu ada untuk memastikan transaksi Anda berjalan lancar.' },
          ].map((s) => (
            <div key={s.title} className="card" style={{ textAlign: 'center' }}>
              <i className={s.icon} style={{ fontSize: 32, color: 'var(--color-primary)' }} />
              <h3 style={{ margin: '12px 0 4px' }}>{s.title}</h3>
              <p style={{ color: 'var(--color-on-surface-variant)', margin: 0 }}>{s.desc}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
