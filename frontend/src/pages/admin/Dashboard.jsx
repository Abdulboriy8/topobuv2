import { useMemo } from 'react';
import { Icon } from '../../icons.jsx';
import { ShoeArt } from '../../shoeArt.jsx';
import { resolveImageUrl } from '../../api.js';
import { RevenueChart, DonutChart } from '../../components/Charts.jsx';
import { CATEGORIES, fmt } from '../../data/products.js';

const STATUS_LABEL = { yangi: 'Yangi', jarayonda: 'Jarayonda', yetkazilgan: 'Yetkazilgan', bekor: 'Bekor qilingan' };
const STATUS_COLOR = { yangi: '#e6b95c', jarayonda: '#7fa8e0', yetkazilgan: '#7fbf8a', bekor: '#e08a7f' };
const UZ_MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const LOW_STOCK_THRESHOLD = 10;

function buildRevenueSeries(orders) {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ y: d.getFullYear(), m: d.getMonth(), label: UZ_MONTHS[d.getMonth()] });
  }
  return months.map(({ y, m, label }) => {
    const total = orders
      .filter((o) => {
        const od = new Date(o.createdAt);
        return od.getFullYear() === y && od.getMonth() === m;
      })
      .reduce((s, o) => s + o.total, 0);
    return { label, value: Math.round((total / 1_000_000) * 10) / 10 };
  });
}

export default function Dashboard({ products, orders, userCount, loading, onAddProduct, onEditProduct, onRefresh, onGoTo }) {
  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + o.total, 0), [orders]);
  const totalReviews = useMemo(() => products.reduce((s, p) => s + (Number(p.reviews) || 0), 0), [products]);
  const lowStock = useMemo(() => products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).sort((a, b) => a.stock - b.stock), [products]);
  const revenueSeries = useMemo(() => buildRevenueSeries(orders), [orders]);
  const revenueMax = useMemo(() => {
    const peak = Math.max(1, ...revenueSeries.map((d) => d.value));
    return Math.ceil((peak * 1.3) / 100) * 100 || 100;
  }, [revenueSeries]);

  const orderStatusSegments = useMemo(() => {
    const counts = { yangi: 0, jarayonda: 0, yetkazilgan: 0, bekor: 0 };
    orders.forEach((o) => { if (counts[o.status] !== undefined) counts[o.status]++; });
    const total = orders.length || 1;
    return Object.keys(counts).map((key) => ({
      label: STATUS_LABEL[key],
      pct: Math.round((counts[key] / total) * 100),
      count: counts[key],
      color: STATUS_COLOR[key],
    }));
  }, [orders]);

  const STAT_CARDS = [
    { icon: 'cart', label: 'Jami buyurtmalar', value: String(orders.length) },
    { icon: 'coin', label: 'Jami daromad', value: fmt(totalRevenue) },
    { icon: 'box', label: 'Jami mahsulotlar', value: String(products.length) },
    { icon: 'usersGroup', label: 'Foydalanuvchilar', value: userCount === null ? '—' : String(userCount) },
    { icon: 'chat', label: 'Sharhlar', value: String(totalReviews) },
  ];

  return (
    <>
      <div className="admin-page-head">
        <h1>Boshqaruv paneli</h1>
        <button className="btn btn-primary btn-sm" onClick={onAddProduct}>
          {Icon.plus({ width: 16, height: 16 })} Mahsulot qo'shish
        </button>
      </div>

      <div className="admin-stats-row">
        {STAT_CARDS.map((c) => (
          <div className="admin-stat-card" key={c.label}>
            <div className="sc-top">
              <div className="sc-icon">{Icon[c.icon]({})}</div>
              <div className="sc-label">{c.label}</div>
            </div>
            <div className="sc-value">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-charts-row">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <h3>Daromad statistikasi</h3>
            <div className="admin-select-sm">Oxirgi 6 oy</div>
          </div>
          <RevenueChart data={revenueSeries} maxValue={revenueMax} />
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head"><h3>Buyurtmalar holati</h3></div>
          {orders.length === 0 ? (
            <p style={{ color: 'var(--text-mute)', fontSize: 13, textAlign: 'center', padding: '30px 0' }}>Hali buyurtma yo'q.</p>
          ) : (
            <div className="donut-wrap">
              <DonutChart segments={orderStatusSegments} total={String(orders.length)} totalLabel="Jami" />
              <div className="donut-legend">
                {orderStatusSegments.map((s) => (
                  <div className="dl-item" key={s.label}>
                    <span className="dl-dot" style={{ background: s.color }}></span>
                    <div>{s.label}<span className="dl-pct">{s.pct}% ({s.count})</span></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head"><h3>Tezkor amallar</h3></div>
          <div className="quick-actions">
            <button className="qa-btn" onClick={onAddProduct}>
              <span className="qa-icon">{Icon.box({ width: 17, height: 17 })}</span>
              Yangi mahsulot qo'shish
              <span className="qa-arrow">{Icon.arrow({ width: 15, height: 15 })}</span>
            </button>
            <button className="qa-btn" onClick={() => onGoTo('orders')}>
              <span className="qa-icon">{Icon.cart({ width: 17, height: 17 })}</span>
              Barcha buyurtmalarni ko'rish
              <span className="qa-arrow">{Icon.arrow({ width: 15, height: 15 })}</span>
            </button>
            <button className="qa-btn" onClick={onRefresh}>
              <span className="qa-icon">{Icon.refreshCw({ width: 17, height: 17 })}</span>
              Ma'lumotlarni yangilash
              <span className="qa-arrow">{Icon.arrow({ width: 15, height: 15 })}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="admin-tables-row">
        <div className="admin-panel">
          <div className="admin-table-head">
            <h3>So'nggi buyurtmalar</h3>
            <a onClick={() => onGoTo('orders')}>Barchasini ko'rish {Icon.arrow({ width: 13, height: 13 })}</a>
          </div>
          <table className="admin-table">
            <thead><tr><th>Raqami</th><th>Mijoz</th><th>Summa</th><th>Holati</th><th>Sana</th></tr></thead>
            <tbody>
              {loading ? (
                <tr className="admin-empty-row"><td colSpan={5}>Yuklanmoqda...</td></tr>
              ) : orders.length === 0 ? (
                <tr className="admin-empty-row"><td colSpan={5}>Hali hech kim buyurtma bermagan.</td></tr>
              ) : (
                orders.slice(0, 6).map((o) => (
                  <tr key={o.id}>
                    <td>{o.number}</td>
                    <td>{o.customerName || o.customerEmail}</td>
                    <td>{fmt(o.total)}</td>
                    <td><span className={`status-pill status-${o.status}`}>{STATUS_LABEL[o.status]}</span></td>
                    <td>{new Date(o.createdAt).toLocaleDateString('uz-UZ')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="admin-panel">
          <div className="admin-table-head">
            <h3>Kam ombordagi mahsulotlar</h3>
            <a onClick={() => onGoTo('products')}>Barchasini ko'rish {Icon.arrow({ width: 13, height: 13 })}</a>
          </div>
          <table className="admin-table">
            <thead><tr><th>Mahsulot</th><th>Kategoriya</th><th>Qolgan son</th><th>Amal</th></tr></thead>
            <tbody>
              {loading ? (
                <tr className="admin-empty-row"><td colSpan={4}>Yuklanmoqda...</td></tr>
              ) : lowStock.length === 0 ? (
                <tr className="admin-empty-row"><td colSpan={4}>Hozircha kam qolgan mahsulot yo'q.</td></tr>
              ) : (
                lowStock.slice(0, 6).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="stock-product">
                        <div className="stock-thumb">{p.imageUrl ? <img src={resolveImageUrl(p.imageUrl)} alt={p.name} /> : <ShoeArt type={p.category} />}</div>
                        {p.name}
                      </div>
                    </td>
                    <td>{CATEGORIES.find((c) => c.id === p.category)?.name || p.category}</td>
                    <td><span className="stock-qty">{p.stock} ta</span></td>
                    <td><button className="mini-edit-btn" onClick={() => onEditProduct(p)}>Tahrirlash</button></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
