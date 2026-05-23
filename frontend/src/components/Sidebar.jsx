import { NavLink } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

export default function Sidebar({ items = [] }) {
  const user = useAuthStore((s) => s.user);

  return (
    <aside className="dash-sidebar">
      <div className="dash-sidebar-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44, height: 44, borderRadius: '50%',
              background: 'var(--color-primary-fixed)',
              color: 'var(--color-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700,
            }}
          >
            {(user?.name || 'U').slice(0, 1)}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
              {user?.role === 'admin'
                ? 'Admin Portal'
                : user?.role === 'seller'
                ? 'Merchant Portal'
                : 'Buyer Portal'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
              {user?.shop_name || user?.name}
            </div>
            <div className="label-caps" style={{ color: 'var(--color-secondary)', marginTop: 2 }}>
              Escrow Level 4
            </div>
          </div>
        </div>
      </div>
      {items.map((item) => (
        <NavLink
          key={item.label}
          to={item.to}
          end
          className={({ isActive }) => `menu-item${isActive ? ' active' : ''}`}
        >
          <i className={item.icon} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </aside>
  );
}
