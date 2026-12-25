import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { fmt } from '../data/products.js';
import { ShoeArt, CAT_SHOE_TYPE } from '../shoeArt.jsx';
import { t, productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';
import { resolveImageUrl } from '../api.js';

export default function CartPanel({ cartOpen, setCartOpen, lines, totals, settings, changeQty, removeFromCart, navigate, onCheckout, lang, promo, onApplyPromo, onRemovePromo }) {
  const [brokenImgIds, setBrokenImgIds] = useState(() => new Set());
  const [code, setCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [busy, setBusy] = useState(false);

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const freeFrom = Number(settings.freeFrom) || 0;
  const freeLeft = Math.max(0, freeFrom - totals.goods);
  const toBundle = count % 3 ? 3 - (count % 3) : 0;

  async function applyPromo(e) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true); setPromoError('');
    try { await onApplyPromo(code.trim()); setCode(''); }
    catch (err) { setPromoError(err.status === 404 ? tx(lang, 'promo_bad') : err.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <div className={`cart-overlay ${cartOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)}></div>
      <div className={`cart-panel ${cartOpen ? 'open' : ''}`}>
        <div className="cart-head">
          <h3>{t(lang, 'cart.title')}</h3>
          <button className="cart-close" onClick={() => setCartOpen(false)} aria-label="Yopish">{Icon.close({ width: 18, height: 18 })}</button>
        </div>
        <div className="cart-items">
          {lines.length === 0 ? (
            <div className="cart-empty">
              <div className="em">{Icon.bag({ width: 46, height: 46 })}</div>
              {t(lang, 'cart.empty')}
              <br /><br />
              <button className="btn btn-outline btn-sm" onClick={() => { navigate('products'); setCartOpen(false); }}>{t(lang, 'cart.emptyCta')}</button>
            </div>
          ) : lines.map(({ key, p, qty, size, color }) => (
            <div className="cart-item" key={key}>
              <div className="cart-item-media">
                {p.imageUrl && !brokenImgIds.has(p.id) ? (
                  <img src={resolveImageUrl(p.imageUrl)} alt={p.name} onError={() => setBrokenImgIds((s) => new Set(s).add(p.id))} />
                ) : (
                  <ShoeArt type={CAT_SHOE_TYPE[p.category]} style={{ width: '85%' }} />
                )}
              </div>
              <div className="cart-item-body">
                <h5>{productName(p, lang)}</h5>
                <div className="meta">{[t(lang, `categories.${p.category}`), size, color].filter(Boolean).join(' · ')}</div>
                <div className="qty-row">
                  <div className="qty-ctrl">
                    <button onClick={() => changeQty(key, -1)}>−</button>
                    <span>{qty}</span>
                    <button onClick={() => changeQty(key, 1)}>+</button>
                  </div>
                  <div className="cart-item-price">{fmt(p.price * qty)}</div>
                </div>
                <div className="remove-item" onClick={() => removeFromCart(key)}>{t(lang, 'cart.remove')}</div>
              </div>
            </div>
          ))}
        </div>
        {lines.length > 0 && (
          <div className="cart-foot">
            {settings.bundleEnabled && toBundle > 0 && <div className="cart-note">🎁 {tx(lang, 'b21_hint', { n: toBundle })}</div>}
            {freeFrom > 0 && (
              <div className="free-bar">
                {freeLeft > 0 ? tx(lang, 'free_left', { s: fmt(freeLeft) }) : tx(lang, 'free_got')}
                <i><em style={{ width: `${Math.min(100, (totals.goods / freeFrom) * 100)}%` }} /></i>
              </div>
            )}
            {promo ? (
              <div className="cart-note ok">{tx(lang, 'promo_ok', { p: promo.percent })} <button onClick={onRemovePromo}>{tx(lang, 'promo_remove')}</button></div>
            ) : (
              <form className="promo-form" onSubmit={applyPromo}>
                <input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setPromoError(''); }} placeholder={tx(lang, 'promo_ph')} maxLength={20} />
                <button className="btn btn-outline btn-sm" disabled={busy}>{tx(lang, 'apply')}</button>
              </form>
            )}
            {promoError && <div className="promo-error">{promoError}</div>}
            <TotalRows totals={totals} promo={promo} lang={lang} />
            <button className="btn btn-primary btn-block" onClick={onCheckout}>{t(lang, 'cart.checkout')}</button>
          </div>
        )}
      </div>
    </>
  );
}

// Savatda ham, rasmiylashtirishda ham bir xil hisob-kitob qatorlari.
export function TotalRows({ totals: T, promo, lang }) {
  const row = (label, value, cls = '') => <div className={`cart-sum ${cls}`}><span>{label}</span><span>{value}</span></div>;
  return (
    <>
      {row(tx(lang, 'goods'), fmt(T.subtotal))}
      {T.bundleDiscount > 0 && row(tx(lang, 'b21_line'), `−${fmt(T.bundleDiscount)}`, 'minus')}
      {T.promoDiscount > 0 && row(`${tx(lang, 'promo_line')} ${promo?.code || ''}`, `−${fmt(T.promoDiscount)}`, 'minus')}
      {T.giftPrice > 0 && row(tx(lang, 'co_gift'), fmt(T.giftPrice))}
      {row(tx(lang, 'delivery'), T.delivery === 0 ? tx(lang, 'free') : fmt(T.delivery))}
      {T.pointsUsed > 0 && row(tx(lang, 'points'), `−${fmt(T.pointsUsed)}`, 'minus')}
      <div className="cart-total"><span>{tx(lang, 'total')}</span><span>{fmt(T.total)}</span></div>
    </>
  );
}
