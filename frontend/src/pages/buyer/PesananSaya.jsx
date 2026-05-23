import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Button } from 'primereact/button';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { orderService } from '../../services/order.service.js';
import { formatRupiah, timeRemaining } from '../../utils/format.js';

export default function PesananSaya() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .myOrders()
      .then((res) => setOrders(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <h1 style={{ marginTop: 0 }}>Pesanan Saya</h1>
      <p style={{ color: 'var(--color-on-surface-variant)' }}>
        Kelola transaksi escrow Anda dan konfirmasi penerimaan barang.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <ProgressSpinner />
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <i
            className="pi pi-shopping-bag"
            style={{ fontSize: 40, color: 'var(--color-outline)' }}
          />
          <h3>Belum ada pesanan</h3>
          <Link to="/">Kembali ke beranda untuk mulai belanja</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((o) => (
            <div key={o.id} className="order-card">
              {o.auto_complete_at && o.status === 'delivered' && (
                <div className="order-card-safety">
                  <i className="pi pi-clock" style={{ fontSize: 12 }} />
                  {timeRemaining(o.auto_complete_at) || '—'}
                </div>
              )}
              <img
                src={o.product_image}
                alt={o.product_name}
                className="order-card-image"
              />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="label-caps">{o.order_code}</span>
                  <StatusBadge status={o.status} />
                </div>
                <strong style={{ fontSize: 16 }}>{o.product_name}</strong>
                <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                  Penjual: {o.seller_shop_name || o.seller_name}
                </div>
                <div
                  style={{
                    marginTop: 'auto',
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', flexWrap: 'wrap', gap: 8,
                  }}
                >
                  <strong style={{ color: 'var(--color-primary)', fontSize: 18 }}>
                    {formatRupiah(o.total_amount)}
                  </strong>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link to={`/buyer/orders/${o.id}`}>
                      <Button label="Lihat Detail" size="small" outlined />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
