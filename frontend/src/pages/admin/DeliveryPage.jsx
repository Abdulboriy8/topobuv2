import { useMemo } from 'react';
import { fmt } from '../../data/products.js';

const STATUS_LABEL = { yangi: 'Yangi', jarayonda: 'Jarayonda', yetkazilgan: 'Yetkazilgan', bekor: 'Bekor qilingan' };

export default function DeliveryPage({ orders, loading, onChangeStatus }) {
  const queue = useMemo(
    () => orders.filter((o) => o.status === 'yangi' || o.status === 'jarayonda'),
    [orders]
  );
  const delivered = useMemo(() => orders.filter((o) => o.status === 'yetkazilgan'), [orders]);

  return (
    <>
      <div className="admin-page-head">
        <h1>Yetkazib berish</h1>
      </div>

      <div className="admin-stats-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="admin-stat-card">
          <div className="sc-label">Kutilmoqda</div>
          <div className="sc-value">{queue.length}</div>
        </div>
        <div className="admin-stat-card">
          <div className="sc-label">Yetkazilgan</div>
          <div className="sc-value">{delivered.length}</div>
        </div>
        <div className="admin-stat-card">
          <div className="sc-label">Jami buyurtmalar</div>
          <div className="sc-value">{orders.length}</div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-table-head"><h3>Yetkazib berish navbatida</h3></div>
        <table className="admin-table">
          <thead><tr><th>Raqami</th><th>Mijoz</th><th>Manzil</th><th>Summa</th><th>Holati</th></tr></thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={5}>Yuklanmoqda...</td></tr>
            ) : queue.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={5}>Yetkazib berish kutilayotgan buyurtma yo'q.</td></tr>
            ) : (
              queue.map((o) => (
                <tr key={o.id}>
                  <td>{o.number}</td>
                  <td>{o.customerName || o.customerEmail}</td>
                  <td style={{ fontSize: 12.5 }}>{o.fulfillment === 'pickup' ? "🏪 Do'kondan olib ketadi" : [o.region, o.address].filter(Boolean).join(', ') || 'GPS lokatsiya'}{o.phone && <div style={{ color: 'var(--text-mute)' }}>{o.phone}</div>}</td>
                  <td>{fmt(o.total)}</td>
                  <td>
                    <select className="status-select" value={o.status} onChange={(e) => onChangeStatus(o.id, e.target.value)}>
                      {Object.keys(STATUS_LABEL).map((k) => (
                        <option key={k} value={k}>{STATUS_LABEL[k]}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
