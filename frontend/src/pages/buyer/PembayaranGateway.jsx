// Mock Midtrans-style payment gateway page.
// Buyer picks bank/e-wallet/QRIS, gets a VA number / QR code, then can
// click "Saya Sudah Bayar" to simulate the gateway webhook.
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import TopBar from '../../components/TopBar.jsx';
import { orderService } from '../../services/order.service.js';
import { paymentService } from '../../services/payment.service.js';
import {
  formatRupiah,
  PAYMENT_BANKS,
  PAYMENT_EWALLETS,
} from '../../utils/format.js';

const METHODS = [
  { id: 'bank_transfer', label: 'Bank Transfer (VA)', icon: 'pi pi-building-columns', desc: 'BCA · BNI · BRI · Mandiri · Permata' },
  { id: 'ewallet', label: 'E-Wallet', icon: 'pi pi-wallet', desc: 'GoPay · OVO · DANA · ShopeePay' },
  { id: 'qris', label: 'QRIS', icon: 'pi pi-qrcode', desc: 'Scan QR pakai aplikasi favorit' },
];

export default function PembayaranGateway() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const toast = useRef(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('bank_transfer');
  const [bank, setBank] = useState('BCA');
  const [ewallet, setEwallet] = useState('gopay');
  const [txn, setTxn] = useState(null);
  const [charging, setCharging] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    orderService.get(orderId)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [orderId]);

  // If page is reopened and order is paid, auto redirect
  useEffect(() => {
    if (order && order.status !== 'pending_payment') {
      setTimeout(() => navigate(`/buyer/orders/${order.id}`), 600);
    }
  }, [order, navigate]);

  const charge = async () => {
    setCharging(true);
    try {
      const body = { order_id: Number(orderId), payment_method: method };
      if (method === 'bank_transfer') body.bank_code = bank;
      if (method === 'ewallet') body.ewallet_provider = ewallet;
      const res = await paymentService.charge(body);
      setTxn(res.data);
      toast.current?.show({
        severity: 'info',
        summary: 'Instruksi pembayaran dibuat',
        detail: 'Selesaikan pembayaran sebelum kedaluwarsa.',
      });
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setCharging(false);
    }
  };

  const simulatePaid = async () => {
    setPaying(true);
    try {
      await paymentService.simulatePaid(txn.transaction_code);
      toast.current?.show({
        severity: 'success',
        summary: 'Pembayaran diterima!',
        detail: 'Dana sudah di rekening escrow Midtrans.',
      });
      setTimeout(() => navigate(`/buyer/orders/${orderId}`), 800);
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setPaying(false);
    }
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

  return (
    <>
      <TopBar />
      <Toast ref={toast} />
      <div className="container-page" style={{ maxWidth: 880 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <i className="pi pi-shield" style={{ fontSize: 32, color: 'var(--color-primary)' }} />
          <div>
            <span className="label-caps">Mock Midtrans Sandbox</span>
            <h1 style={{ margin: 0 }}>Pilih Metode Pembayaran</h1>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <span className="label-caps">ORDER</span>
              <strong style={{ display: 'block', marginTop: 4 }}>{order.order_code}</strong>
              <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                {order.product_name}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="label-caps">TOTAL</span>
              <strong style={{ display: 'block', color: 'var(--color-primary)', fontSize: 22 }}>
                {formatRupiah(order.total_amount)}
              </strong>
            </div>
          </div>
        </div>

        {!txn && (
          <div className="card">
            {METHODS.map((m) => (
              <div
                key={m.id}
                onClick={() => setMethod(m.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: 16, marginBottom: 8, cursor: 'pointer',
                  border: '1px solid',
                  borderColor: method === m.id ? 'var(--color-primary)' : 'var(--color-outline-variant)',
                  background: method === m.id ? 'var(--color-surface-low)' : 'white',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div
                  style={{
                    width: 48, height: 48,
                    background: 'var(--color-surface-container-high)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <i className={m.icon} style={{ color: 'var(--color-primary)', fontSize: 22 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <strong>{m.label}</strong>
                  <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>{m.desc}</div>
                </div>
                <i className={`pi ${method === m.id ? 'pi-check-circle' : 'pi-circle'}`} style={{ color: method === m.id ? 'var(--color-primary)' : 'var(--color-outline)', fontSize: 22 }} />
              </div>
            ))}

            {method === 'bank_transfer' && (
              <div className="form-row" style={{ marginTop: 12 }}>
                <label>Pilih Bank</label>
                <Dropdown
                  value={bank}
                  options={PAYMENT_BANKS}
                  optionLabel="label"
                  optionValue="value"
                  onChange={(e) => setBank(e.value)}
                  style={{ width: '100%' }}
                />
              </div>
            )}
            {method === 'ewallet' && (
              <div className="form-row" style={{ marginTop: 12 }}>
                <label>Pilih E-Wallet</label>
                <Dropdown
                  value={ewallet}
                  options={PAYMENT_EWALLETS}
                  optionLabel="label"
                  optionValue="value"
                  onChange={(e) => setEwallet(e.value)}
                  style={{ width: '100%' }}
                />
              </div>
            )}

            <Button
              label={charging ? 'Memproses...' : 'Lanjutkan Pembayaran'}
              icon="pi pi-arrow-right"
              iconPos="right"
              severity="success"
              loading={charging}
              onClick={charge}
              style={{ width: '100%', height: 48, marginTop: 12 }}
            />

            <div style={{ marginTop: 16, fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
              <i className="pi pi-info-circle" /> Tidak perlu KYC pribadi.
              Payment gateway (Midtrans/Xendit) hanya butuh data merchant
              dari pihak SoleSafe — buyer cukup bayar via VA/e-wallet biasa.
            </div>
          </div>
        )}

        {txn && (
          <div className="card scale-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span className="label-caps">TRANSACTION CODE</span>
                <div style={{ fontFamily: 'JetBrains Mono, monospace' }}>{txn.transaction_code}</div>
              </div>
              <Tag value={txn.status?.toUpperCase()} severity="warning" />
            </div>

            {txn.payment_method === 'bank_transfer' && (
              <>
                <h2 style={{ marginTop: 0 }}>Bayar ke Virtual Account {txn.bank_code}</h2>
                <div className="va-display">
                  <div className="label-caps">NOMOR VIRTUAL ACCOUNT</div>
                  <div className="va-num">
                    {txn.va_number}
                    <Button
                      icon="pi pi-copy"
                      rounded
                      text
                      onClick={() => {
                        navigator.clipboard?.writeText(txn.va_number);
                        toast.current?.show({ severity: 'success', summary: 'Disalin', detail: txn.va_number });
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                    Total: <strong>{formatRupiah(txn.amount)}</strong>
                  </div>
                </div>
              </>
            )}

            {txn.payment_method === 'ewallet' && (
              <>
                <h2 style={{ marginTop: 0 }}>Bayar dengan {txn.ewallet_provider?.toUpperCase()}</h2>
                <div className="va-display">
                  <i className="pi pi-mobile" style={{ fontSize: 56, color: 'var(--color-primary)' }} />
                  <div style={{ marginTop: 8 }}>
                    Buka aplikasi <strong>{txn.ewallet_provider?.toUpperCase()}</strong> Anda dan
                    setujui pembayaran sebesar <strong>{formatRupiah(txn.amount)}</strong>.
                  </div>
                </div>
              </>
            )}

            {txn.payment_method === 'qris' && (
              <>
                <h2 style={{ marginTop: 0 }}>Scan QRIS</h2>
                <div className="va-display">
                  <div
                    style={{
                      width: 220, height: 220, margin: '0 auto',
                      background: 'repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 24px 24px',
                      borderRadius: 12,
                    }}
                  />
                  <div style={{ marginTop: 12, fontFamily: 'JetBrains Mono, monospace', fontSize: 11, opacity: 0.6 }}>
                    {txn.qr_payload}
                  </div>
                </div>
              </>
            )}

            <div
              style={{
                background: 'var(--color-surface-low)',
                border: '1px solid var(--color-outline-variant)',
                borderRadius: 'var(--radius-md)',
                padding: 14,
                margin: '16px 0',
              }}
            >
              <div className="label-caps" style={{ marginBottom: 4 }}>Cara Bayar</div>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                <li>Buka aplikasi mobile banking / e-wallet Anda.</li>
                <li>Pilih menu Transfer / Bayar.</li>
                <li>Salin nomor di atas dan masukkan jumlah persis.</li>
                <li>Pembayaran otomatis terkonfirmasi (real-world: webhook PG).</li>
              </ol>
            </div>

            <Button
              label={paying ? 'Mengonfirmasi...' : 'Saya Sudah Bayar (Simulasi)'}
              icon="pi pi-check"
              severity="success"
              loading={paying}
              onClick={simulatePaid}
              style={{ width: '100%', height: 48 }}
            />
            <div style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginTop: 8, textAlign: 'center' }}>
              Pada implementasi nyata, tombol ini dipicu otomatis oleh webhook
              dari Midtrans saat pembayaran masuk.
            </div>
          </div>
        )}
      </div>
    </>
  );
}
