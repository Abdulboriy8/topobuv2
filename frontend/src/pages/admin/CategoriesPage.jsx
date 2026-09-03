import { useMemo } from 'react';
import { ShoeArt } from '../../shoeArt.jsx';
import { CATEGORIES, fmt } from '../../data/products.js';

export default function CategoriesPage({ products, loading, onGoToProducts }) {
  const stats = useMemo(() => {
    return CATEGORIES.filter((c) => c.id !== 'aksiya').map((c) => {
      const items = products.filter((p) => p.category === c.id);
      const totalStock = items.reduce((s, p) => s + p.stock, 0);
      const avgPrice = items.length ? Math.round(items.reduce((s, p) => s + p.price, 0) / items.length) : 0;
      return { ...c, productCount: items.length, totalStock, avgPrice };
    });
  }, [products]);

  return (
    <>
      <div className="admin-page-head">
        <h1>Kategoriyalar</h1>
      </div>

      <div className="values-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 16 }}>
        {loading ? (
          <p style={{ color: 'var(--text-mute)' }}>Yuklanmoqda...</p>
        ) : (
          stats.map((c) => (
            <div className="admin-panel" key={c.id} style={{ cursor: 'pointer' }} onClick={() => onGoToProducts(c.id)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div className="stock-thumb" style={{ width: 44, height: 44 }}><ShoeArt type={c.id} /></div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-mute)' }}>{c.productCount} ta mahsulot</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--text-dim)' }}>
                <span>Zaxira: {c.totalStock} ta</span>
                <span>O'rtacha narx: {c.avgPrice ? fmt(c.avgPrice) : '—'}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
