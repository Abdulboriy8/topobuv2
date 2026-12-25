import { useRef, useState } from 'react';
import { aiPhotoSearch, resolveImageUrl } from '../api.js';
import { fmt } from '../data/products.js';
import { productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';
import { Icon } from '../icons.jsx';

// Rasmni 1024px gacha kichraytirib JPEG qiladi — tez yuklanadi va server limitiga sig'adi.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1024 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

export const CameraIcon = (p = {}) => (
  <svg viewBox="0 0 24 24" width={p.width || 19} height={p.height || 19} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13.5" r="3.5" />
  </svg>
);

export default function PhotoSearch({ products, onOpenDetail, onAddToCart, lang, className = 'icon-btn' }) {
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { description, items }
  const [error, setError] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setOpen(true); setResult(null); setError(''); setBusy(true);
    try {
      if (!file.type.startsWith('image/')) throw Object.assign(new Error('bad'), { status: 400 });
      const dataUrl = await shrink(file);
      setPreview(dataUrl);
      const r = await aiPhotoSearch(dataUrl.split(',')[1], 'image/jpeg', lang);
      setResult({ description: r.description, items: (r.productIds || []).map((id) => products.find((p) => p.id === id)).filter(Boolean) });
    } catch (err) {
      setError(tx(lang, err.status === 429 ? 'ai_many' : err.status === 503 ? 'ps_off' : err.status === 400 || err.message === 'bad image' ? 'ps_bad' : 'ai_err'));
    } finally { setBusy(false); }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => inputRef.current?.click()} aria-label={tx(lang, 'ps_btn')} title={tx(lang, 'ps_btn')}>
        {CameraIcon()}
      </button>
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />
      {open && (
        <div className="checkout-overlay" onClick={() => !busy && setOpen(false)}>
          <div className="ps-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ps-head">
              <h3>{CameraIcon({ width: 18, height: 18 })} {tx(lang, 'ps_title')}</h3>
              <button onClick={() => setOpen(false)} aria-label="Yopish">{Icon.close({ width: 18, height: 18 })}</button>
            </div>
            <div className="ps-body">
              {preview && <img className="ps-preview" src={preview} alt="" />}
              <div className="ps-result">
                {busy && <div className="ps-busy"><span className="ps-spin" /> {tx(lang, 'ps_busy')}</div>}
                {error && <div className="checkout-error">{error}</div>}
                {result && (
                  <>
                    {result.description && <p className="ps-desc">✦ {result.description}</p>}
                    {result.items.length === 0 ? (
                      <p className="muted">{tx(lang, 'ps_none')}</p>
                    ) : (
                      <div className="ps-list">
                        {result.items.map((p) => (
                          <div key={p.id} className="ps-item">
                            <button className="ps-item-main" onClick={() => { setOpen(false); onOpenDetail(p); }}>
                              <span className="ss-thumb">{p.imageUrl ? <img src={resolveImageUrl(p.imageUrl)} alt="" /> : '👟'}</span>
                              <span className="ss-name">{productName(p, lang)}<small>{fmt(p.price)}</small></span>
                            </button>
                            {p.stock > 0 && <button className="add-btn" onClick={() => { setOpen(false); onAddToCart(p.id); }} aria-label="Savatga">{Icon.cart({ width: 16, height: 16 })}</button>}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="ps-foot">
              <button className="btn btn-outline btn-sm" onClick={() => inputRef.current?.click()} disabled={busy}>{tx(lang, 'ps_again')}</button>
              <span className="ai-note">{tx(lang, 'ps_note')}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
