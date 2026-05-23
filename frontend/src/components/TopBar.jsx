import { Link, useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import useAuthStore from '../store/authStore.js';

export default function TopBar({ minimal = false }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <Link to="/" className="topbar-brand" style={{ textDecoration: 'none' }}>
        <i className="pi pi-shield" />
        <span>SafeTrade Escrow</span>
      </Link>

      {!minimal && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user ? (
            <>
              <span style={{ fontSize: 14, color: 'var(--color-on-surface-variant)' }}>
                Halo, <strong>{user.name}</strong>
                <span className="label-caps" style={{ marginLeft: 8 }}>
                  {user.role.toUpperCase()}
                </span>
              </span>
              {user.role === 'buyer' && (
                <Button
                  label="Pesanan"
                  icon="pi pi-shopping-bag"
                  text
                  size="small"
                  onClick={() => navigate('/buyer/orders')}
                />
              )}
              {user.role === 'seller' && (
                <Button
                  label="Dashboard Toko"
                  icon="pi pi-th-large"
                  text
                  size="small"
                  onClick={() => navigate('/seller/dashboard')}
                />
              )}
              {user.role === 'admin' && (
                <Button
                  label="Resolusi Sengketa"
                  icon="pi pi-shield"
                  text
                  size="small"
                  onClick={() => navigate('/admin/disputes')}
                />
              )}
              <Button
                label="Keluar"
                icon="pi pi-sign-out"
                size="small"
                severity="secondary"
                outlined
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
              />
            </>
          ) : (
            <Button
              label="Masuk"
              icon="pi pi-sign-in"
              size="small"
              onClick={() => navigate('/login')}
            />
          )}
        </div>
      )}
    </header>
  );
}
