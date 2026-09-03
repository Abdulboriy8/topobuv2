import { useMemo } from 'react';
import { ShoeArt } from '../../shoeArt.jsx';
import { resolveImageUrl } from '../../api.js';
import { CATEGORIES } from '../../data/products.js';

export default function ReviewsPage({ products, loading }) {
  const sorted = useMemo(() => [...products].sort((a, b) => (b.reviews || 0) - (a.reviews || 0)), [products]);
  const totalReviews = useMemo(() => products.reduce((s, p) => s + (Number(p.reviews) || 0), 0), [products]);
  const avgRating = useMemo(() => {
    if (!products.length) return 0;
    return (products.reduce((s, p) => s + Number(p.rating || 0), 0) / products.length).toFixed(1);
  }, [products]);

  return (
    <>
      <div className="admin-page-head">
        <h1>Sharhlar</h1>
      </div>
      <p style={{ color: 'var(--text-mute)', fontSize: 13, marginBottom: 18 }}>
        Alohida sharh matnlari tizimda hali saqlanmaydi — bu yerda har bir mahsulotning umumiy
        reyting va sharhlar soni ko'rsatilgan.
      </p>

      <div className="admin-stats-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="admin-stat-card"><div className="sc-label">Jami sharhlar</div><div className="sc-value">{totalReviews}</div></div>
        <div className="admin-stat-card"><div className="sc-label">O'rtacha reyting</div><div className="sc-value">★ {avgRating}</div></div>
      </div>

      <div className="admin-panel">
        <table className="admin-table">
          <thead><tr><th>Mahsulot</th><th>Kategoriya</th><th>Reyting</th><th>Sharhlar soni</th></tr></thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={4}>Yuklanmoqda...</td></tr>
            ) : sorted.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={4}>Mahsulot yo'q.</td></tr>
            ) : (
              sorted.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="stock-product">
                      <div className="stock-thumb">{p.imageUrl ? <img src={resolveImageUrl(p.imageUrl)} alt={p.name} /> : <ShoeArt type={p.category} />}</div>
                      {p.name}
                    </div>
                  </td>
                  <td>{CATEGORIES.find((c) => c.id === p.category)?.name || p.category}</td>
                  <td>★ {p.rating}</td>
                  <td>{p.reviews}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
