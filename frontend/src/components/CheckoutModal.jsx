import { useState } from 'react';
import { fmt, REGIONS } from '../data/products.js';
import { computeTotals } from '../utils/pricing.js';
import { tx } from '../i18n/extra.js';
import { TotalRows } from './CartPanel.jsx';

const digits = (v) => String(v || '').replace(/\D/g, '');
export function formatPhone(v) {
  let d = digits(v);
  if (d.startsWith('998')) d = d.slice(3);
  d = d.slice(0, 9);
  return ['+998', d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
}

export default function CheckoutModal({ user, lines, settings, promo, onClose, onSubmit, loading, lang }) {
  const T = (k, v) => tx(lang, k, v);
  const savedCards = user.savedCards || [];
  const [f, setF] = useState({
    customerName: `${user.firstName || ''} ${user.lastName || ''}`.trim(), phone: formatPhone(user.phone),
    region: REGIONS[0], address: '', note: '', giftNote: '',
  });
  const [payment, setPayment] = useState('naqd');
  const [how, setHow] = useState('delivery');
  const [location, setLocation] = useState(null);
  const [card, setCard] = useState('');
  const [selectedCard, setSelectedCard] = useState(savedCards[0]?.id || '');
  const [giftWrap, setGiftWrap] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setF((o) => ({ ...o, [k]: k === 'phone' ? formatPhone(e.target.value) : e.target.value }));
  const calc = (points) => computeTotals({ lines: lines.map((l) => ({ price: l.p.price, qty: l.qty })), promoPercent: promo?.percent, settings, fulfillment: how, giftWrap, points });
  const canUse = calc(user.points || 0).pointsUsed;
  const totals = calc(usePoints ? user.points || 0 : 0);

  const balance = user.balance || 0;
  const short = totals.total - balance;

  function getLocation() {
    if (!navigator.geolocation) return setError(T('co_gps_err'));
    navigator.geolocation.getCurrentPosition(
      (p) => setLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setError(T('co_gps_err')),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
  function submit(e) {
    e.preventDefault(); setError('');
    if (f.customerName.trim().length < 2) return setError(T('co_e_name'));
    if (digits(f.phone).length !== 12) return setError(T('co_e_phone'));
    if (how === 'delivery' && !f.address.trim() && !location) return setError(T('co_e_addr'));
    const saved = savedCards.find((c) => c.id === selectedCard);
    if (payment === 'karta' && !saved && digits(card).length !== 16) return setError(T('co_e_card'));
    if (payment === 'balans' && short > 0) return setError(T('co_bal_low', { s: fmt(short) }));
    onSubmit({
      ...f, paymentMethod: payment, fulfillment: how, location: how === 'delivery' ? location : null, giftWrap, usePoints,
      cardLast4: payment === 'karta' ? saved?.last4 || digits(card).slice(-4) : null,
    }, setError);
  }
  const choice = (cur, val, setter, title, sub) => (
    <button type="button" className={cur === val ? 'choice active' : 'choice'} onClick={() => setter(val)}><b>{title}</b><span>{sub}</span></button>
  );

  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal" onClick={(e) => e.stopPropagation()}>
        <div className="checkout-head"><div><span className="eyebrow">TOP OBUV</span><h2>{T('co_title')}</h2></div><button onClick={onClose} aria-label="Yopish">×</button></div>
        <form onSubmit={submit} noValidate>
          <div className="checkout-section">
            <h3>1. {T('co_contact')}</h3>
            <div className="co-grid">
              <label>{T('co_name')}<input value={f.customerName} onChange={set('customerName')} autoComplete="name" /></label>
              <label>{T('co_phone')}<input value={f.phone} onChange={set('phone')} type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" /></label>
            </div>
          </div>

          <div className="checkout-section">
            <h3>2. {T('co_how')}</h3>
            <div className="choice-grid">
              {choice(how, 'delivery', setHow, T('co_delivery'), T('co_delivery_t'))}
              {choice(how, 'pickup', setHow, T('co_pickup'), T('co_pickup_t'))}
            </div>
            {how === 'delivery' ? (
              <div className="co-grid" style={{ marginTop: 14 }}>
                <label>{T('co_region')}<select value={f.region} onChange={set('region')}>{REGIONS.map((r) => <option key={r}>{r}</option>)}</select></label>
                <label>{T('co_address')}<input value={f.address} onChange={set('address')} autoComplete="street-address" placeholder={T('co_address_ph')} /></label>
                <button type="button" className={location ? 'location-btn active' : 'location-btn'} onClick={getLocation}>📍 {location ? T('co_gps_ok') : T('co_gps')}</button>
              </div>
            ) : (
              <div className="pickup-info"><b>TOP OBUV</b><span>{settings.address}</span>{settings.address && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noopener noreferrer">{T('open_map')} ↗</a>}</div>
            )}
          </div>

          <div className="checkout-section">
            <h3>3. {T('co_pay')}</h3>
            <div className="choice-grid">
              {choice(payment, 'naqd', setPayment, T('co_cash'), T('co_cash_t'))}
              {choice(payment, 'karta', setPayment, T('co_card'), T('co_card_t'))}
              {choice(payment, 'balans', setPayment, T('co_bal'), fmt(balance))}
            </div>
            {payment === 'balans' && short > 0 && <div className="cart-note" style={{ marginTop: 12 }}>{T('co_bal_low', { s: fmt(short) })}</div>}
            {payment === 'karta' && (
              <div className="secure-note">
                {savedCards.length > 0 && (
                  <>
                    <label>{T('co_card_saved')}</label>
                    <div className="checkout-saved-cards">
                      {savedCards.map((c) => (
                        <button type="button" key={c.id} className={selectedCard === c.id ? 'saved-choice active' : 'saved-choice'} onClick={() => setSelectedCard(c.id)}>
                          <b>{c.brand}</b><span>•••• {c.last4}</span><small>{String(c.expiryMonth).padStart(2, '0')}/{String(c.expiryYear).slice(-2)}</small>
                        </button>
                      ))}
                      <button type="button" className={selectedCard ? 'saved-choice' : 'saved-choice active'} onClick={() => setSelectedCard('')}><b>+ {T('co_card_new')}</b></button>
                    </div>
                  </>
                )}
                {!selectedCard && <><label>{T('co_card_no')}</label><input inputMode="numeric" maxLength="19" placeholder="8600 0000 0000 0000" value={card} onChange={(e) => setCard(digits(e.target.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '))} /></>}
                <small>{T('co_card_note')}</small>
              </div>
            )}
          </div>

          <div className="checkout-section">
            <h3>4. {T('co_extra')}</h3>
            <label className="co-check"><input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} /> 🎁 {T('co_gift')} <small>{settings.giftWrapPrice > 0 ? `+${fmt(settings.giftWrapPrice)}` : T('free')}</small></label>
            {giftWrap && <div className="co-grid one"><input value={f.giftNote} onChange={set('giftNote')} maxLength={200} placeholder={T('co_gift_ph')} /></div>}
            {canUse > 0 && <label className="co-check"><input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} /> ★ {T('co_points')} <small>{T('co_points_t', { n: user.points, m: canUse })}</small></label>}
            <div className="co-grid one"><textarea rows={2} value={f.note} onChange={set('note')} maxLength={500} placeholder={T('co_note')} /></div>
          </div>

          <TotalRows totals={totals} promo={promo} lang={lang} />
          {error && <div className="checkout-error" role="alert">{error}</div>}
          <button className="btn btn-primary btn-block checkout-submit" disabled={loading}>{loading ? T('co_sending') : T('co_submit')}</button>
        </form>
      </div>
    </div>
  );
}

export function OrderSuccess({ order, onTrack, onClose, lang }) {
  return (
    <div className="checkout-overlay" onClick={onClose}>
      <div className="checkout-modal order-ok" onClick={(e) => e.stopPropagation()}>
        <div className="order-ok-tick">✓</div>
        <h2>{tx(lang, 'ok_title')}</h2>
        <p>{tx(lang, 'ok_text', { n: order.number })}</p>
        <strong>{fmt(order.total)}</strong>
        {order.pointsEarned > 0 && <p>★ {tx(lang, 'ok_points', { n: order.pointsEarned })}</p>}
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={onTrack}>{tx(lang, 'nav_track')}</button>
          <button className="btn btn-outline" onClick={onClose}>OK</button>
        </div>
      </div>
    </div>
  );
}
