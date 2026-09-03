import { useState } from 'react';
import { fmt } from '../data/products.js';

export default function CheckoutModal({ cart, products, total, onClose, onSubmit, loading, savedCards = [] }) {
  const [payment, setPayment] = useState('naqd');
  const [pickup, setPickup] = useState('delivery');
  const [address, setAddress] = useState('');
  const [location, setLocation] = useState(null);
  const [card, setCard] = useState('');
  const [selectedCard, setSelectedCard] = useState(savedCards[0]?.id || '');
  const [error, setError] = useState('');
  const find = id => products.find(p => p.id === id);
  const getLocation = () => {
    if (!navigator.geolocation) return setError('Brauzeringiz geolokatsiyani qo\'llab-quvvatlamaydi.');
    navigator.geolocation.getCurrentPosition(
      p => setLocation({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setError('Lokatsiyaga ruxsat berilmadi. Brauzer sozlamalaridan GPS ruxsatini yoqing.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };
  const submit = e => {
    e.preventDefault(); setError('');
    if (pickup === 'delivery' && !address.trim() && !location) return setError('Yetkazib berish uchun manzil yoki lokatsiya kerak.');
    if (payment === 'karta' && !selectedCard && card.replace(/\D/g,'').length < 12) return setError('Saqlangan kartani tanlang yoki yangi karta raqamini kiriting.');
    const selected = savedCards.find(c => c.id === selectedCard);
    onSubmit({ paymentMethod: payment, fulfillment: pickup, address, location, cardLast4: payment === 'karta' ? (selected?.last4 || card.replace(/\D/g,'').slice(-4)) : null, cardId: payment === 'karta' ? (selected?.id || null) : null });
  };
  return <div className="checkout-overlay" onClick={onClose}><div className="checkout-modal" onClick={e=>e.stopPropagation()}>
    <div className="checkout-head"><div><span className="eyebrow">TOP OBUV</span><h2>Buyurtmani rasmiylashtirish</h2></div><button onClick={onClose}>×</button></div>
    <form onSubmit={submit}>
      <div className="checkout-section"><h3>1. To‘lov turi</h3><div className="choice-grid">
        <button type="button" className={payment==='naqd'?'choice active':'choice'} onClick={()=>setPayment('naqd')}><b>Naqd pul</b><span>Yetkazilganda to‘lash</span></button>
        <button type="button" className={payment==='karta'?'choice active':'choice'} onClick={()=>setPayment('karta')}><b>Bank kartasi</b><span>Karta orqali to‘lash</span></button>
      </div>{payment==='karta'&&<div className="secure-note">{savedCards.length>0&&<><label>Saqlangan kartani tanlang</label><div className="checkout-saved-cards">{savedCards.map(c=><button type="button" key={c.id} className={selectedCard===c.id?'saved-choice active':'saved-choice'} onClick={()=>{setSelectedCard(c.id);setCard('')}}><b>{c.brand}</b><span>•••• {c.last4}</span><small>{String(c.expiryMonth).padStart(2,'0')}/{String(c.expiryYear).slice(-2)}</small></button>)}</div></>}{!selectedCard&&<><label>Karta raqami</label><input inputMode="numeric" maxLength="19" placeholder="8600 0000 0000 0000" value={card} onChange={e=>setCard(e.target.value.replace(/[^0-9 ]/g,'').replace(/(\d{4})(?=\d)/g,'$1 ').slice(0,19))}/></>}<small>Xavfsizlik uchun to‘liq karta raqami saqlanmaydi. Saqlangan karta faqat oxirgi 4 raqami va muddati bilan ko‘rsatiladi.</small></div>}</div>
      <div className="checkout-section"><h3>2. Olish usuli</h3><div className="choice-grid"><button type="button" className={pickup==='delivery'?'choice active':'choice'} onClick={()=>setPickup('delivery')}><b>Yetkazib berish</b><span>Manzilingizga olib boramiz</span></button><button type="button" className={pickup==='pickup'?'choice active':'choice'} onClick={()=>setPickup('pickup')}><b>Do‘konimizdan olib ketish</b><span>Tayyor bo‘lganda olib ketasiz</span></button></div>
      {pickup==='delivery' ? <div className="delivery-fields"><label>Yetkazib berish manzili</label><textarea value={address} onChange={e=>setAddress(e.target.value)} placeholder="Viloyat, shahar, ko‘cha, uy..."/><button type="button" className={location?'location-btn active':'location-btn'} onClick={getLocation}>{location?`Lokatsiya olindi: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`:'Haqiqiy lokatsiyamni olish'}</button></div> : <div className="pickup-info"><b>TOP OBUV do‘koni</b><span>Mahsulotingiz tayyor bo‘lgach, do‘konimizdan olib ketishingiz mumkin.</span></div>}</div>
      {error&&<div className="checkout-error">{error}</div>}
      <div className="checkout-summary"><span>Jami</span><strong>{fmt(total)}</strong></div>
      <button className="btn btn-primary btn-block checkout-submit" disabled={loading}>{loading?'Buyurtma yuborilmoqda...':'Buyurtmani tasdiqlash'}</button>
    </form>
  </div></div>;
}
