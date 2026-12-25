import { useState, useMemo } from 'react';
import { fmt } from '../../data/products.js';

const STATUS_LABEL = { yangi: 'Yangi', jarayonda: 'Jarayonda', yetkazilgan: 'Yetkazilgan', bekor: 'Bekor qilingan' };

export default function OrdersPage({ orders, loading, onChangeStatus }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    let list = orders;
    if (statusFilter !== 'all') list = list.filter((o) => o.status === statusFilter);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(
        (o) => o.number.toLowerCase().includes(q) || (o.customerName || '').toLowerCase().includes(q) || (o.customerEmail || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, statusFilter, query]);

  return (
    <>
      <div className="admin-page-head">
        <h1>Buyurtmalar ({orders.length})</h1>
      </div>

      <div className="admin-panel" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Raqami, mijoz nomi yoki email bo'yicha qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, minWidth: 220, background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 10, padding: '10px 14px', color: 'var(--text)', fontSize: 13.5 }}
          />
          <select className="sort-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Barcha holatlar</option>
            {Object.keys(STATUS_LABEL).map((k) => (
              <option key={k} value={k}>{STATUS_LABEL[k]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr><th>Raqami</th><th>Mijoz</th><th>Mahsulotlar</th><th>Summa</th><th>To‘lov</th><th>Olish</th><th>Manzil / GPS</th><th>Holati</th><th>Sana</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={9}>Yuklanmoqda...</td></tr>
            ) : filtered.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={9}>Hech qanday buyurtma topilmadi.</td></tr>
            ) : (
              filtered.map((o) => (
                <tr key={o.id}>
                  <td>{o.number}</td>
                  <td>
                    <div>{o.customerName || '—'}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-mute)' }}>{o.customerEmail}</div>
                    {o.phone && <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`} style={{ fontSize: 12, color: 'var(--gold-bright)' }}>{o.phone}</a>}
                  </td>
                  <td style={{ maxWidth: 260 }}>
                    {o.items.map((it) => `${it.name}${it.size ? ` (${[it.size, it.color].filter(Boolean).join(', ')})` : ''} ×${it.qty}`).join(', ')}
                    {o.giftWrap && <div style={{ fontSize: 11.5 }}>🎁 Sovg'a qadog'i{o.giftNote ? `: «${o.giftNote}»` : ''}</div>}
                    {o.note && <div style={{ fontSize: 11.5, color: 'var(--text-mute)' }}>✎ {o.note}</div>}
                  </td>
                  <td>
                    {fmt(o.total)}
                    <div style={{ fontSize: 11, color: 'var(--text-mute)' }}>
                      {o.bundleDiscount > 0 && <div>2+1: −{fmt(o.bundleDiscount)}</div>}
                      {o.promoDiscount > 0 && <div>{o.promoCode}: −{fmt(o.promoDiscount)}</div>}
                      {o.pointsUsed > 0 && <div>Ball: −{fmt(o.pointsUsed)}</div>}
                    </div>
                  </td>
                  <td><b>{o.paymentMethod === 'balans' ? '👛 Balans (to‘langan)' : o.paymentMethod === 'karta' ? '💳 Karta' : '💵 Naqd'}</b>{o.cardLast4 && <div style={{fontSize:11,color:'var(--text-mute)'}}>•••• {o.cardLast4}</div>}</td>
                  <td>{o.fulfillment === 'delivery' ? '🚚 Yetkazish' : '🏪 Do‘kon'}</td>
                  <td>{o.fulfillment === 'delivery' ? <><div>{[o.region, o.address].filter(Boolean).join(', ') || 'GPS lokatsiya'}</div>{o.location?.lat && <a href={`https://www.google.com/maps?q=${o.location.lat},${o.location.lng}`} target="_blank" rel="noreferrer" style={{color:'var(--gold-bright)',fontSize:11}}>Xaritada ochish</a>}</> : 'Do‘kondan olib ketish'}</td>
                  <td>
                    <select className="status-select" value={o.status} disabled={o.status === 'bekor'} onChange={(e) => onChangeStatus(o.id, e.target.value)}>
                      {Object.keys(STATUS_LABEL).map((k) => (
                        <option key={k} value={k}>{STATUS_LABEL[k]}</option>
                      ))}
                    </select>
                  </td>
                  <td>{new Date(o.createdAt).toLocaleString('uz-UZ')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
