import { useEffect, useState } from 'react';
import { getSettings, saveSettings } from '../../api.js';

const FIELDS = [
  ['phone', 'Telefon (asosiy)'], ['phone2', 'Telefon (qo‘shimcha)'], ['email', 'Email'], ['address', 'Manzil'],
  ['instagram', 'Instagram havolasi'], ['telegram', 'Telegram havolasi'],
];

export default function ShopSettings({ token, showToast }) {
  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { getSettings().then((r) => setS(r.settings)).catch((e) => showToast(e.message)); }, []);
  if (!s) return <div className="admin-panel" style={{ maxWidth: 640, marginBottom: 18 }}>Yuklanmoqda...</div>;

  const set = (k, v) => setS((o) => ({ ...o, [k]: v }));
  const setVideo = (i, k, v) => setS((o) => ({ ...o, videos: o.videos.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try { const r = await saveSettings(token, s); setS(r.settings); showToast('Sozlamalar saqlandi.'); }
    catch (err) { showToast(err.message); } finally { setSaving(false); }
  }

  return (
    <form className="admin-panel" style={{ maxWidth: 640, marginBottom: 18 }} onSubmit={save}>
      <div className="admin-panel-head"><h3>Do'kon sozlamalari</h3></div>
      {FIELDS.map(([k, l]) => (
        <div className="admin-form-field" key={k}><label>{l}</label><input value={s[k] || ''} onChange={(e) => set(k, e.target.value)} /></div>
      ))}
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="admin-form-field" style={{ flex: 1 }}><label>Yetkazib berish narxi (so'm)</label><input type="number" min="0" value={s.deliveryPrice} onChange={(e) => set('deliveryPrice', e.target.value)} /></div>
        <div className="admin-form-field" style={{ flex: 1 }}><label>Bepul yetkazish (so'mdan)</label><input type="number" min="0" value={s.freeFrom} onChange={(e) => set('freeFrom', e.target.value)} /></div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <div className="admin-form-field" style={{ flex: 1 }}><label>Sovg'a qadog'i (so'm)</label><input type="number" min="0" value={s.giftWrapPrice} onChange={(e) => set('giftWrapPrice', e.target.value)} /></div>
        <div className="admin-form-field" style={{ flex: 1 }}><label>Keshbek, % (0 — o'chiq)</label><input type="number" min="0" max="100" value={s.cashbackPercent} onChange={(e) => set('cashbackPercent', e.target.value)} /></div>
        <div className="admin-form-field" style={{ flex: 1 }}><label>Ball bilan to'lash, eng ko'pi %</label><input type="number" min="0" max="100" value={s.maxPointsPercent} onChange={(e) => set('maxPointsPercent', e.target.value)} /></div>
      </div>
      <div className="admin-form-field"><label>E'lon satri (sayt tepasida; bo'sh qoldirsangiz ko'rinmaydi)</label><input value={s.announce || ''} onChange={(e) => set('announce', e.target.value)} /></div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13.5, margin: '6px 0 16px' }}>
        <input type="checkbox" checked={!!s.bundleEnabled} onChange={(e) => set('bundleEnabled', e.target.checked)} />
        "2+1" aksiyasi yoqilgan (har 3 juftlikdan eng arzoni bepul)
      </label>
      <div className="admin-panel-head"><h3>Videolar (YouTube, .mp4 yoki Instagram havolasi)</h3></div>
      {(s.videos || []).map((v, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input style={{ flex: 1 }} className="admin-inline-input" placeholder="Sarlavha" value={v.title} onChange={(e) => setVideo(i, 'title', e.target.value)} />
          <input style={{ flex: 2 }} className="admin-inline-input" placeholder="https://youtu.be/..." value={v.url} onChange={(e) => setVideo(i, 'url', e.target.value)} />
          <button type="button" className="mini-edit-btn" onClick={() => setS((o) => ({ ...o, videos: o.videos.filter((_, j) => j !== i) }))}>×</button>
        </div>
      ))}
      <button type="button" className="btn btn-outline btn-sm" onClick={() => setS((o) => ({ ...o, videos: [...(o.videos || []), { title: '', url: '' }] }))}>+ Video qo'shish</button>
      <div style={{ marginTop: 18 }}><button className="btn btn-primary" disabled={saving}>{saving ? 'Saqlanmoqda...' : 'Saqlash'}</button></div>
    </form>
  );
}
