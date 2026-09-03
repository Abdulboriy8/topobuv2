import { useState, useEffect } from 'react';
import { Icon } from '../../icons.jsx';
import { ShoeArt } from '../../shoeArt.jsx';
import { CATEGORIES, COLORS, SIZES } from '../../data/products.js';
import { createProduct, updateProduct, uploadProductImage, resolveImageUrl } from '../../api.js';

const EMPTY_FORM = {
  name: '', category: 'sport', price: '', oldPrice: '', stock: 20, badge: '',
  sizes: [], colors: [], imageUrl: null,
};

export default function ProductModal({ token, editingProduct, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [urlInput, setUrlInput] = useState('');
  const [justApplied, setJustApplied] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price,
        oldPrice: editingProduct.oldPrice || '',
        stock: editingProduct.stock,
        badge: editingProduct.badge || '',
        sizes: editingProduct.sizes || [],
        colors: editingProduct.colors || [],
        imageUrl: editingProduct.imageUrl || null,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
    setJustApplied(false);
  }, [editingProduct]);

  function toggleSize(s) {
    setForm((f) => ({ ...f, sizes: f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s] }));
  }
  function toggleColor(c) {
    setForm((f) => ({ ...f, colors: f.colors.includes(c) ? f.colors.filter((x) => x !== c) : [...f.colors, c] }));
  }

  async function handleImagePick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const { url } = await uploadProductImage(token, file);
      setForm((f) => ({ ...f, imageUrl: url }));
      setJustApplied(true);
      setTimeout(() => setJustApplied(false), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function applyUrl() {
    const value = urlInput.trim();
    if (!value) return;
    setError('');
    setForm((f) => ({ ...f, imageUrl: value }));
    setUrlInput('');
    setJustApplied(true);
    setTimeout(() => setJustApplied(false), 2500);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.category || !form.price) {
      setError('Nomi, kategoriyasi va narxi majburiy.');
      return;
    }
    setError('');
    setSaving(true);
    const payload = {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      stock: Number(form.stock) || 0,
      badge: form.badge || null,
      sizes: form.sizes,
      colors: form.colors,
      imageUrl: form.imageUrl || null,
    };
    try {
      const result = editingProduct
        ? await updateProduct(token, editingProduct.id, payload)
        : await createProduct(token, payload);
      onSaved(result.product, editingProduct ? 'Mahsulot yangilandi.' : "Yangi mahsulot qo'shildi.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <h3>{editingProduct ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}</h3>
          <button className="admin-modal-close" onClick={onClose}>{Icon.close({ width: 18, height: 18 })}</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-field">
            <label>Mahsulot rasmi</label>
            <div className="image-upload-row">
              <div className="image-upload-preview">
                {form.imageUrl ? (
                  <img src={resolveImageUrl(form.imageUrl)} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                ) : (
                  <ShoeArt type={form.category} />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <div className="image-mode-tabs">
                  <button type="button" className={imageMode === 'upload' ? 'active' : ''} onClick={() => setImageMode('upload')}>Fayl yuklash</button>
                  <button type="button" className={imageMode === 'url' ? 'active' : ''} onClick={() => setImageMode('url')}>Havola (URL)</button>
                </div>

                {imageMode === 'upload' ? (
                  <label className="btn btn-outline btn-sm image-upload-btn">
                    {uploading ? 'Yuklanmoqda...' : form.imageUrl ? "Rasmni almashtirish" : "Rasm yuklash"}
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleImagePick} disabled={uploading} hidden />
                  </label>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://... rasm havolasi"
                      style={{ flex: 1, background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 8, padding: '8px 12px', color: 'var(--text)', fontSize: 12.5 }}
                    />
                    <button type="button" className="btn btn-outline btn-sm" onClick={applyUrl}>Qo'llash</button>
                  </div>
                )}

                {justApplied && (
                  <div style={{ color: '#7fbf8a', fontSize: 12, fontWeight: 600, marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {Icon.check({ width: 14, height: 14 })} Rasm qo'llandi
                  </div>
                )}

                {form.imageUrl && (
                  <button type="button" className="admin-del-btn" style={{ marginLeft: 8, marginTop: 8 }} onClick={() => setForm((f) => ({ ...f, imageUrl: null }))}>
                    O'chirish
                  </button>
                )}
                <p style={{ fontSize: 11, color: 'var(--text-mute)', marginTop: 8 }}>
                  Rasm yuklanmasa, avtomatik vektor grafika ko'rsatiladi. JPG/PNG/WEBP, 5MB gacha.
                  Rasmni tanlagandan so'ng, pastdagi <strong>"{editingProduct ? 'Saqlash' : "Qo'shish"}"</strong> tugmasini
                  bosishni unutmang.
                </p>
              </div>
            </div>
          </div>

          <div className="admin-form-field">
            <label>Mahsulot nomi</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Masalan: Sport krossovka" />
          </div>

          <div className="admin-form-row">
            <div className="admin-form-field">
              <label>Kategoriya</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.filter((c) => c.id !== 'aksiya').map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="admin-form-field">
              <label>Belgi</label>
              <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })}>
                <option value="">Yo'q</option>
                <option value="new">Yangi</option>
                <option value="top">Top</option>
                <option value="sale">Aksiya</option>
              </select>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-field">
              <label>Narxi (so'm)</label>
              <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="399000" />
            </div>
            <div className="admin-form-field">
              <label>Eski narxi (ixtiyoriy)</label>
              <input type="number" min="0" value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} placeholder="480000" />
            </div>
          </div>

          <div className="admin-form-field">
            <label>Ombordagi soni</label>
            <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>

          <div className="admin-form-field">
            <label>O'lchamlar</label>
            <div className="admin-chip-row">
              {SIZES.map((s) => (
                <div key={s} className={`admin-chip ${form.sizes.includes(s) ? 'active' : ''}`} onClick={() => toggleSize(s)}>{s}</div>
              ))}
            </div>
          </div>

          <div className="admin-form-field">
            <label>Ranglar</label>
            <div className="admin-chip-row">
              {COLORS.map((c) => (
                <div key={c.id} className={`admin-chip ${form.colors.includes(c.id) ? 'active' : ''}`} onClick={() => toggleColor(c.id)}>{c.id}</div>
              ))}
            </div>
          </div>

          {error && <div className="admin-error">{error}</div>}

          <div className="admin-modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose} style={{ flex: 1 }}>Bekor qilish</button>
            <button type="submit" className="btn btn-primary" disabled={saving || uploading} style={{ flex: 1 }}>
              {saving ? '...' : editingProduct ? 'Saqlash' : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
