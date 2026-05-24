import { useEffect, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import DashboardLayout from '../../components/DashboardLayout.jsx';
import useAuthStore from '../../store/authStore.js';
import { profileService } from '../../services/profile.service.js';

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const toast = useRef(null);

  const [form, setForm] = useState({
    name: '', username: '', phone: '', address: '', shop_name: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        username: user.username || '',
        phone: user.phone || '',
        address: user.address || '',
        shop_name: user.shop_name || '',
      });
    }
  }, [user]);

  const updateField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const updatePw = (k) => (e) => setPwForm((f) => ({ ...f, [k]: e.target.value }));

  const submitProfile = async () => {
    setProfileSaving(true);
    try {
      const res = await profileService.update(form);
      if (setUser) setUser(res.user);
      toast.current?.show({
        severity: 'success',
        summary: 'Profil tersimpan',
        detail: 'Perubahan berhasil disimpan ke server.',
      });
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const submitPassword = async () => {
    if (!pwForm.current || !pwForm.next) {
      toast.current?.show({ severity: 'warn', summary: 'Isi kata sandi lama dan baru' });
      return;
    }
    if (pwForm.next.length < 6) {
      toast.current?.show({ severity: 'warn', summary: 'Kata sandi baru minimal 6 karakter' });
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      toast.current?.show({ severity: 'warn', summary: 'Konfirmasi kata sandi tidak cocok' });
      return;
    }
    setPwSaving(true);
    try {
      await profileService.changePassword(pwForm.current, pwForm.next);
      setPwForm({ current: '', next: '', confirm: '' });
      toast.current?.show({
        severity: 'success',
        summary: 'Kata sandi diganti',
        detail: 'Gunakan kata sandi baru untuk login berikutnya.',
      });
    } catch (e) {
      toast.current?.show({
        severity: 'error',
        summary: 'Gagal',
        detail: e.response?.data?.message || e.message,
      });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <Toast ref={toast} />
      <h1 style={{ margin: 0 }}>Profil Saya</h1>
      <p style={{ color: 'var(--color-on-surface-variant)' }}>
        Kelola informasi akun, alamat, dan kata sandi Anda.
      </p>

      <div className="profile-grid" style={{ marginTop: 16 }}>
        <aside className="card" style={{ textAlign: 'center', position: 'sticky', top: 80 }}>
          <div
            style={{
              width: 96, height: 96, borderRadius: '50%',
              background: 'var(--color-primary-fixed)',
              color: 'var(--color-primary)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 40, fontWeight: 700, marginBottom: 12,
            }}
          >
            {(user?.name || 'U').slice(0, 1).toUpperCase()}
          </div>
          <div><strong>{user?.name}</strong></div>
          <div style={{ fontSize: 13, color: 'var(--color-on-surface-variant)' }}>
            {user?.email}
          </div>
          <div className="label-caps" style={{ color: 'var(--color-secondary)', marginTop: 8 }}>
            {(user?.role || 'user').toUpperCase()}
          </div>
        </aside>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Profile fields */}
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Informasi Akun</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div className="form-row">
                <label>Nama Lengkap</label>
                <InputText value={form.name} onChange={updateField('name')} />
              </div>
              <div className="form-row">
                <label>Username</label>
                <InputText value={form.username} onChange={updateField('username')} placeholder="username unik" />
              </div>
            </div>
            <div className="form-row">
              <label>Email</label>
              <InputText value={user?.email || ''} disabled />
              <small style={{ color: 'var(--color-on-surface-variant)' }}>
                Email tidak dapat diganti melalui form ini. Hubungi support.
              </small>
            </div>
            <div className="form-row">
              <label>No. Telepon</label>
              <InputText value={form.phone} onChange={updateField('phone')} />
            </div>
            <div className="form-row">
              <label>Alamat Pengiriman Default</label>
              <InputTextarea value={form.address} onChange={updateField('address')} rows={3} autoResize />
            </div>
            {user?.role === 'seller' && (
              <div className="form-row">
                <label>Nama Toko</label>
                <InputText value={form.shop_name} onChange={updateField('shop_name')} />
              </div>
            )}
            <Button
              label={profileSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              icon="pi pi-save"
              severity="success"
              loading={profileSaving}
              onClick={submitProfile}
              style={{ height: 44 }}
            />
          </section>

          {/* Password change */}
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Ganti Kata Sandi</h2>
            <p style={{ color: 'var(--color-on-surface-variant)', marginTop: 0 }}>
              Untuk keamanan, masukkan <strong>kata sandi lama</strong> sebelum mengubah.
            </p>
            <div className="form-row">
              <label>Kata Sandi Lama</label>
              <Password
                value={pwForm.current}
                onChange={updatePw('current')}
                toggleMask
                feedback={false}
                inputStyle={{ width: '100%' }}
                style={{ width: '100%' }}
              />
            </div>
            <div className="form-row">
              <label>Kata Sandi Baru</label>
              <Password
                value={pwForm.next}
                onChange={updatePw('next')}
                toggleMask
                inputStyle={{ width: '100%' }}
                style={{ width: '100%' }}
                promptLabel="Masukkan kata sandi"
                weakLabel="Lemah" mediumLabel="Sedang" strongLabel="Kuat"
              />
            </div>
            <div className="form-row">
              <label>Konfirmasi Kata Sandi Baru</label>
              <Password
                value={pwForm.confirm}
                onChange={updatePw('confirm')}
                toggleMask
                feedback={false}
                inputStyle={{ width: '100%' }}
                style={{ width: '100%' }}
              />
            </div>
            <Button
              label={pwSaving ? 'Menyimpan...' : 'Ganti Kata Sandi'}
              icon="pi pi-key"
              severity="success"
              loading={pwSaving}
              onClick={submitPassword}
              style={{ height: 44 }}
            />
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
