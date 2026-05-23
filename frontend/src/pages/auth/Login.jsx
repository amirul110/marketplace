import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Message } from 'primereact/message';
import useAuthStore from '../../store/authStore.js';
import TopBar from '../../components/TopBar.jsx';

export default function Login() {
  const [email, setEmail] = useState('buyer@safetrade.id');
  const [password, setPassword] = useState('buyer123');
  const [error, setError] = useState(null);
  const login = useAuthStore((s) => s.login);
  const loading = useAuthStore((s) => s.loading);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const user = await login(email, password);
      const fallback =
        user.role === 'admin' ? '/admin/disputes'
        : user.role === 'seller' ? '/seller/dashboard'
        : '/buyer/orders';
      navigate(from || fallback, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <TopBar minimal />
      <main
        style={{
          minHeight: 'calc(100vh - 64px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24, background: 'var(--color-bg-subtle)',
        }}
      >
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'var(--color-secondary-container)',
                color: 'var(--color-on-secondary-container)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <i className="pi pi-lock" style={{ fontSize: 28 }} />
            </div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Selamat Datang Kembali</h1>
            <p style={{ color: 'var(--color-on-surface-variant)', marginTop: 8 }}>
              Silakan masuk untuk melanjutkan transaksi Anda dengan aman.
            </p>
          </div>

          <Card>
            <Message
              severity="info"
              text="Anda wajib masuk ke akun Anda sebelum dapat menyelesaikan pembelian."
              style={{ width: '100%', marginBottom: 16 }}
            />

            {error && (
              <Message severity="error" text={error} style={{ width: '100%', marginBottom: 16 }} />
            )}

            <form onSubmit={onSubmit}>
              <div className="form-row">
                <label htmlFor="email">Alamat Email</label>
                <span className="p-input-icon-left" style={{ width: '100%' }}>
                  <i className="pi pi-envelope" />
                  <InputText
                    id="email"
                    style={{ width: '100%', height: 48, paddingLeft: 36 }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    required
                  />
                </span>
              </div>

              <div className="form-row">
                <label htmlFor="password">Kata Sandi</label>
                <Password
                  inputId="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  toggleMask
                  feedback={false}
                  inputStyle={{ width: '100%', height: 48 }}
                  style={{ width: '100%' }}
                  placeholder="Masukkan kata sandi"
                />
              </div>

              <Button
                type="submit"
                label="Masuk"
                icon="pi pi-arrow-right"
                iconPos="right"
                severity="success"
                loading={loading}
                style={{ width: '100%', height: 48, marginTop: 8 }}
              />
            </form>

            <div
              style={{
                marginTop: 20, paddingTop: 16,
                borderTop: '1px solid var(--color-outline-variant)',
                textAlign: 'center', color: 'var(--color-on-surface-variant)',
              }}
            >
              Belum punya akun? <Link to="/" style={{ fontWeight: 700 }}>Lihat Beranda</Link>
            </div>
          </Card>

          <div
            style={{
              marginTop: 20, display: 'flex', justifyContent: 'center', gap: 16,
              opacity: 0.6, fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
              letterSpacing: '0.05em', textTransform: 'uppercase',
            }}
          >
            <span><i className="pi pi-verified" /> Terenkripsi 256-bit</span>
            <span><i className="pi pi-shield" /> Layanan Rekening Bersama</span>
          </div>

          <div style={{ marginTop: 24, fontSize: 12, color: 'var(--color-on-surface-variant)', textAlign: 'center' }}>
            <strong>Demo:</strong>{' '}
            <code>buyer@safetrade.id</code> / <code>buyer123</code> ·{' '}
            <code>seller@safetrade.id</code> / <code>seller123</code> ·{' '}
            <code>admin@safetrade.id</code> / <code>admin123</code>
          </div>
        </div>
      </main>
    </>
  );
}
