import { useEffect, useMemo, useState } from 'react';
import { ShoeArt } from '../../shoeArt.jsx';
import { resolveImageUrl, listAllReviews, deleteReview } from '../../api.js';
import { CATEGORIES } from '../../data/products.js';

export default function ReviewsPage({ products, loading, token, showToast, onChanged }) {
  const [reviews, setReviews] = useState([]);
  const load = () => listAllReviews(token).then((r) => setReviews(r.reviews)).catch((e) => showToast(e.message));
  useEffect(() => { load(); }, []);
  async function remove(r) {
    if (!window.confirm("Sharhni o'chirasizmi?")) return;
    try { await deleteReview(token, r.id); load(); onChanged(); } catch (e) { showToast(e.message); }
  }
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
        Mijoz sharh yozgach, mahsulot reytingi haqiqiy sharhlardan qayta hisoblanadi.
      </p>

      <div className="admin-stats-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="admin-stat-card"><div className="sc-label">Jami sharhlar</div><div className="sc-value">{totalReviews}</div></div>
        <div className="admin-stat-card"><div className="sc-label">O'rtacha reyting</div><div className="sc-value">★ {avgRating}</div></div>
      </div>

      <div className="admin-panel" style={{ marginBottom: 18 }}>
        <div className="admin-panel-head"><h3>Mijozlar yozgan sharhlar ({reviews.length})</h3></div>
        <table className="admin-table">
          <thead><tr><th>Mijoz</th><th>Mahsulot</th><th>Baho</th><th>Matn</th><th>Amal</th></tr></thead>
          <tbody>
            {reviews.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={5}>Hali sharh yo'q.</td></tr>
            ) : reviews.map((r) => (
              <tr key={r.id}>
                <td>{r.userName}{r.verified && ' ✓'}</td>
                <td>{products.find((p) => p.id === r.productId)?.name || '—'}</td>
                <td>★ {r.rating}</td>
                <td style={{ maxWidth: 320 }}>{r.text || '—'}</td>
                <td><button className="mini-edit-btn" onClick={() => remove(r)}>O'chirish</button></td>
              </tr>
            ))}
          </tbody>
        </table>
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
