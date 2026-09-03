import { useEffect, useMemo, useState } from 'react';
import { listMyOrders, updateProfile, resolveImageUrl } from '../api.js';
import { fmt } from '../data/products.js';

const STATUS = {
  yangi: 'Yangi',
  jarayonda: 'Jarayonda',
  yetkazilgan: 'Yetkazilgan',
  bekor: 'Bekor qilingan',
};

export default function ProfileModal({ user, token, onUser, onClose }) {
  const [tab, setTab] = useState('profile');
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [form, setForm] = useState({
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    phone: user.phone || '',
    email: user.email || '',
  });
  const [photo, setPhoto] = useState(user.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingOrders(true);
    listMyOrders(token)
      .then((r) => { if (active) setOrders(r.orders || []); })
      .catch(() => { if (active) setOrders([]); })
      .finally(() => { if (active) setLoadingOrders(false); });
    return () => { active = false; };
  }, [token]);

  const initials = useMemo(
    () => `${form.firstName?.[0] || ''}${form.lastName?.[0] || ''}`.toUpperCase() || 'U',
    [form.firstName, form.lastName]
  );

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setMsg('');
    setError('');
  }

  function photoFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Faqat rasm faylini tanlang.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Profil rasmi 2 MB dan kichik bo‘lishi kerak.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      const payload = { ...form, avatarUrl: photo };
      const result = await updateProfile(token, payload);
      onUser(result.user);
      setMsg('Profil muvaffaqiyatli saqlandi.');
    } catch (err) {
      setError(err.message || 'Profilni saqlashda xatolik yuz berdi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="profile-overlay" onClick={onClose}>
      <section className="profile-modal profile-modal-premium" onClick={(e) => e.stopPropagation()}>
        <div className="profile-hero">
          <div className="profile-avatar-large">
            {photo ? <img src={resolveImageUrl(photo)} alt="Profil rasmi" /> : <span>{initials}</span>}
          </div>
          <div className="profile-identity">
            <span className="eyebrow">SHAXSIY KABINET</span>
            <h2>{form.firstName || 'Foydalanuvchi'} {form.lastName}</h2>
            <p>{form.email || 'Email ko‘rsatilmagan'}</p>
          </div>
          <button className="profile-close" onClick={onClose} aria-label="Yopish">×</button>
        </div>

        <div className="profile-tabs profile-tabs-premium">
          <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>Profilim</button>
          <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Buyurtmalarim <span>{orders.length}</span></button>
        </div>

        {tab === 'profile' ? (
          <form className="profile-form profile-form-premium" onSubmit={save}>
            <div className="profile-section-title">Shaxsiy ma’lumotlar</div>
            <label>Ism<input value={form.firstName} onChange={(e) => setField('firstName', e.target.value)} required /></label>
            <label>Familiya<input value={form.lastName} onChange={(e) => setField('lastName', e.target.value)} /></label>
            <label>Telefon raqam<input value={form.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="+998 90 123 45 67" /></label>
            <label>Gmail / Email<input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} required /></label>

            <div className="profile-section-title profile-photo-title">Profil rasmi</div>
            <div className="profile-photo-editor">
              <div className="profile-avatar-preview">
                {photo ? <img src={resolveImageUrl(photo)} alt="Yangi profil rasmi" /> : <span>{initials}</span>}
              </div>
              <div className="profile-photo-actions">
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={photoFile} />
                <input type="url" value={photo.startsWith('data:') ? '' : photo} onChange={(e) => setPhoto(e.target.value)} placeholder="Yoki rasm URL manzilini kiriting" />
                <small>PNG, JPG yoki WEBP · maksimal 2 MB</small>
              </div>
            </div>

            {error && <div className="profile-msg profile-error">{error}</div>}
            {msg && <div className="profile-msg">{msg}</div>}
            <button className="btn btn-primary profile-save-btn" disabled={saving}>
              {saving ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
            </button>
          </form>
        ) : (
          <div className="orders-history profile-orders-premium">
            {loadingOrders ? (
              <div className="profile-empty">Buyurtmalar yuklanmoqda...</div>
            ) : orders.length ? orders.map((order) => (
              <article className="history-card profile-order-card" key={order.id}>
                <div className="order-card-head">
                  <div><span>BUYURTMA</span><b>{order.number}</b></div>
                  <span>{new Date(order.createdAt).toLocaleString('uz-UZ')}</span>
                </div>
                <div className="order-items-list">
                  {(order.items || []).map((item) => (
                    <p key={`${order.id}-${item.productId}`}>{item.name} <b>× {item.qty}</b></p>
                  ))}
                </div>
                <div className="order-card-meta">
                  <strong>{fmt(order.total)}</strong>
                  <span className={`order-status ${order.status}`}>{STATUS[order.status] || order.status || 'Yangi'}</span>
                </div>
                <div className="order-delivery-info">
                  {order.fulfillment === 'delivery' ? (
                    <span>🚚 Yetkazib berish · {order.address || 'Lokatsiya ko‘rsatilgan'}</span>
                  ) : <span>🏪 Do‘konimizdan olib ketish</span>}
                  {order.estimatedDelivery && <span>📅 Yetib kelishi: {new Date(order.estimatedDelivery).toLocaleDateString('uz-UZ')}</span>}
                </div>
              </article>
            )) : (
              <div className="profile-empty">
                <div className="profile-empty-icon">🛍</div>
                <b>Hali buyurtmalar yo‘q</b>
                <p>Mahsulot tanlab, birinchi buyurtmangizni bering.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
