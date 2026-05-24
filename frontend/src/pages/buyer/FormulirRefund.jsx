import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import TopBar from '../../components/TopBar.jsx';
import { orderService } from '../../services/order.service.js';
import { refundService } from '../../services/refund.service.js';
import { formatRupiah, REFUND_REASONS } from '../../utils/format.js';

export default function FormulirRefund() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState(null);
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);
  const toast = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    orderService
      .get(id)
      .then((res) => setOrder(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...picked].slice(0, 6));
  };

  const submit = async () => {
    if (!reason) {
      toast.current?.show({ severity: 'warn', summary: 'Pilih alasan dahulu' });
      return;
    }
    if (description.length < 10) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Deskripsi minimal 10 karakter',
      });
      return;
    }
    setSubmitting(true);
    try {
      await refundService.create({
        order_id: order.id,
        reason,
        description,
        files,
      });
      toast.current?.show({
        severity: 'success',
        summary: 'Permintaan pengembalian dikirim',
        detail: 'Penjual akan merespon dalam 48 jam.',
      });
      setTimeout(() => navigate(`/buyer/orders/${order.id}`), 800);
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setSubmitting(false);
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
      <div className="container-page" style={{ maxWidth: 960 }}>
        <nav
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            color: 'var(--color-on-surface-variant)', fontSize: 13, marginBottom: 16,
          }}
        >
          <Link to="/buyer/orders" style={{ color: 'inherit' }}>Pesanan</Link>
          <i className="pi pi-chevron-right" style={{ fontSize: 12 }} />
          <span>{order.order_code}</span>
          <i className="pi pi-chevron-right" style={{ fontSize: 12 }} />
          <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>Refund Request</span>
        </nav>

        {/* Order summary */}
        <section
          className="card"
          style={{ marginBottom: 24, display: 'flex', gap: 16, alignItems: 'center' }}
        >
          <img
            src={order.product_image}
            alt={order.product_name}
            style={{
              width: 80, height: 80, objectFit: 'cover',
              borderRadius: 'var(--radius-md)',
            }}
          />
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>{order.product_name}</h2>
            <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', marginTop: 4 }}>
              Qty: {order.quantity} · Penjual: {order.seller_shop_name || order.seller_name}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'var(--color-primary)', fontWeight: 700, fontSize: 20 }}>
              {formatRupiah(order.total_amount)}
            </div>
            <Tag value="Escrow Protected" severity="success" style={{ marginTop: 4 }} />
          </div>
        </section>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
            gap: 24,
          }}
        >
          {/* Form */}
          <div className="card">
            <h2 style={{ marginTop: 0 }}>Refund Details</h2>

            <div className="form-row">
              <label>Alasan Pengembalian</label>
              <Dropdown
                value={reason}
                options={REFUND_REASONS}
                optionLabel="label"
                optionValue="value"
                placeholder="Pilih alasan pengembalian"
                onChange={(e) => setReason(e.value)}
                style={{ width: '100%', height: 48 }}
              />
            </div>

            <div className="form-row">
              <label>Deskripsi Detail</label>
              <InputTextarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan masalah secara detail untuk mempercepat proses peninjauan..."
                autoResize
              />
            </div>

            <div className="form-row">
              <label>Bukti (Foto / Video)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={onPickFiles}
                style={{ display: 'none' }}
              />
              <div className="dropzone" onClick={() => fileInputRef.current?.click()}>
                <i
                  className="pi pi-cloud-upload"
                  style={{ fontSize: 28, color: 'var(--color-primary)' }}
                />
                <div style={{ marginTop: 8 }}>
                  <strong>Klik untuk mengunggah</strong> atau drag & drop
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-neutral-gray)', marginTop: 4 }}>
                  Maks 25MB (PNG, JPG, MP4)
                </div>
              </div>

              {files.length > 0 && (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                    gap: 12, marginTop: 12,
                  }}
                >
                  {files.map((f, idx) => (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        aspectRatio: '1',
                        background: 'var(--color-surface-container)',
                        border: '1px solid var(--color-outline-variant)',
                        borderRadius: 'var(--radius-md)',
                        overflow: 'hidden',
                      }}
                    >
                      {f.type.startsWith('image') ? (
                        <img
                          src={URL.createObjectURL(f)}
                          alt={f.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            fontSize: 12,
                            padding: 8,
                            textAlign: 'center',
                          }}
                        >
                          <i className="pi pi-video" /> {f.name}
                        </div>
                      )}
                      <Button
                        icon="pi pi-times"
                        rounded
                        severity="danger"
                        size="small"
                        style={{ position: 'absolute', top: 4, right: 4, width: 24, height: 24 }}
                        onClick={() =>
                          setFiles((prev) => prev.filter((_, i) => i !== idx))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
              <Button
                label={submitting ? 'Mengirim...' : 'Submit Refund Request'}
                icon="pi pi-send"
                severity="success"
                loading={submitting}
                onClick={submit}
                style={{ flex: 1, minWidth: 200, height: 48 }}
              />
              <Button
                label="Batal"
                icon="pi pi-times"
                severity="danger"
                outlined
                onClick={() => navigate(-1)}
                style={{ height: 48 }}
              />
            </div>
          </div>

          {/* Sidebar */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ marginTop: 0, fontSize: 14 }} className="label-caps">
                <i className="pi pi-info-circle" style={{ color: 'var(--color-warning)' }} />
                {' '}Resolution Timeline
              </h3>
              {[
                { t: 'Permintaan Dikirim', s: 'Hari ini', active: true },
                { t: 'Tanggapan Penjual', s: 'Dalam 48 jam' },
                { t: 'Mediasi (jika perlu)', s: '3-5 hari kerja' },
              ].map((item) => (
                <div
                  key={item.t}
                  style={{
                    display: 'flex', gap: 12,
                    paddingBottom: 12,
                    opacity: item.active ? 1 : 0.5,
                  }}
                >
                  <div
                    style={{
                      width: 4, borderRadius: 2,
                      background: item.active ? 'var(--color-primary)' : 'var(--color-outline-variant)',
                    }}
                  />
                  <div>
                    <strong style={{ fontSize: 14 }}>{item.t}</strong>
                    <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
                      {item.s}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              className="card"
              style={{
                background: 'rgba(0,82,204,0.05)',
                borderColor: 'rgba(0,61,155,0.2)',
              }}
            >
              <div className="label-caps" style={{ color: 'var(--color-primary)' }}>
                Buyer Protection
              </div>
              <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 14 }}>
                Dana Anda ditahan aman di SafeTrade Escrow. Dana tidak akan
                dilepaskan ke penjual sebelum sengketa terselesaikan.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
