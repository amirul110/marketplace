import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { refundService } from '../../services/refund.service.js';
import { formatRupiah } from '../../utils/format.js';

export default function PendingRefunds() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useRef(null);

  const reload = () => {
    setLoading(true);
    refundService.listForSeller().then((r) => setRefunds(r.data || [])).finally(() => setLoading(false));
  };
  useEffect(() => { reload(); }, []);

  const approve = async (r) => {
    try { await refundService.approve(r.id); toast.current?.show({ severity: 'success', summary: 'Refund disetujui' }); reload(); }
    catch (e) { toast.current?.show({ severity: 'error', summary: 'Gagal', detail: e.response?.data?.message || e.message }); }
  };

  const confirmReceived = async (r) => {
    try { await refundService.confirmReceived(r.id); toast.current?.show({ severity: 'success', summary: 'Barang diterima' }); reload(); }
    catch (e) { toast.current?.show({ severity: 'error', summary: 'Gagal', detail: e.response?.data?.message || e.message }); }
  };

  const verify = async (r, decision) => {
    try { await refundService.verify(r.id, decision, ''); toast.current?.show({ severity: 'success', summary: decision === 'match' ? 'Refund dikembalikan' : 'Dana tetap ke Anda' }); reload(); }
    catch (e) { toast.current?.show({ severity: 'error', summary: 'Gagal', detail: e.response?.data?.message || e.message }); }
  };

  return (
    <DashboardLayout>
      <Toast ref={toast} />
      <h1 style={{ marginTop: 0 }}>Pending Refunds</h1>
      <p style={{ color: 'var(--color-on-surface-variant)' }}>Detail pesanan & uang yang masih ditahan di escrow. Uang diteruskan ke Anda setelah buyer konfirmasi selesai.</p>

      {loading ? <div style={{ textAlign: 'center', padding: 40 }}><ProgressSpinner /></div> : refunds.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <i className="pi pi-check-circle" style={{ fontSize: 40, color: 'var(--color-secondary)' }} />
          <h3>Tidak ada refund pending</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {refunds.map((r) => (
            <div key={r.id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <img src={r.product_image} alt="" style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover' }} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div className="label-caps">Order #{r.order_code}</div>
                <strong>{r.product_name}</strong>
                <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>Buyer: {r.buyer_name}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: 18 }}>{formatRupiah(r.total_amount)}</div>
                <StatusBadge status={r.order_status || r.status} />
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {r.status === 'pending' && <Button label="Setujui" size="small" severity="success" onClick={() => approve(r)} />}
                {r.shipment_status === 'shipped_by_buyer' && <Button label="Barang Sampai" size="small" onClick={() => confirmReceived(r)} />}
                {r.shipment_status === 'received_by_seller' && (
                  <>
                    <Button label="Sesuai → Refund" size="small" severity="success" onClick={() => verify(r, 'match')} />
                    <Button label="Tidak Sesuai" size="small" severity="danger" outlined onClick={() => verify(r, 'mismatch')} />
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
