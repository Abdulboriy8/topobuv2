import { useState } from 'react';
import { trackOrder } from '../api.js';
import { fmt } from '../data/products.js';
import { productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';

const STEPS = ['yangi', 'jarayonda', 'yetkazilgan'];

export default function Track({ lang }) {
  const [number, setNumber] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setError(''); setOrder(null); setLoading(true);
    try {
      const { order } = await trackOrder(number, phone);
      setOrder(order);
    } catch {
      setError(tx(lang, 'track_nf'));
    } finally { setLoading(false); }
  }

  const cur = order ? STEPS.indexOf(order.status) : -1;
  const when = (st) => order?.history?.find((h) => h.status === st)?.at;

  return (
    <div className="page-wrap">
      <div className="page-head-x">
        <div className="eyebrow">{tx(lang, 'nav_track')}</div>
        <h1>{tx(lang, 'track_title')}</h1>
        <p>{tx(lang, 'track_text')}</p>
      </div>
      <form className="track-form reveal" onSubmit={submit}>
        <label>{tx(lang, 'track_num')}<input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="#16845" required /></label>
        <label>{tx(lang, 'track_phone')}<input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="+998 90 123 45 67" required /></label>
        <button className="btn btn-primary" disabled={loading}>{loading ? '...' : tx(lang, 'track_btn')}</button>
      </form>
      {error && <div className="checkout-error" style={{ maxWidth: 640, margin: '16px auto' }}>{error}</div>}
      {order && (
        <div className="track-card">
          <div className="track-head">
            <h3>{order.number}</h3>
            <span className={`status-pill status-${order.status}`}>{tx(lang, `st_${order.status}`)}</span>
          </div>
          {order.status !== 'bekor' && (
            <ol className="track-steps">
              {STEPS.map((s, i) => (
                <li key={s} className={i <= cur ? 'done' : ''}>
                  <b>{i + 1}</b><span>{tx(lang, `st_${s}`)}</span>
                  {when(s) && <small>{new Date(when(s)).toLocaleString('uz-UZ')}</small>}
                </li>
              ))}
            </ol>
          )}
          {order.estimatedDelivery && order.status !== 'yetkazilgan' && order.status !== 'bekor' && (
            <p className="muted">{tx(lang, 'track_eta')}: <b>{new Date(order.estimatedDelivery).toLocaleDateString('uz-UZ')}</b></p>
          )}
          <p className="muted">{tx(lang, 'track_items')}: {order.items.map((i) => `${productName(i.name, lang)} ×${i.qty}`).join(', ')}</p>
          <p><b>{fmt(order.total)}</b></p>
        </div>
      )}
    </div>
  );
}
