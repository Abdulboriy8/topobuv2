import { useState, useMemo, useEffect } from 'react';
import { Icon } from '../../icons.jsx';
import { ShoeArt } from '../../shoeArt.jsx';
import { resolveImageUrl } from '../../api.js';
import { CATEGORIES, fmt } from '../../data/products.js';

const LOW_STOCK_THRESHOLD = 10;

export default function ProductsPage({ products, loading, onAdd, onEdit, onDelete, defaultCategoryFilter }) {
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState(defaultCategoryFilter || 'all');
  const [brokenImgIds, setBrokenImgIds] = useState(() => new Set());

  useEffect(() => {
    if (defaultCategoryFilter) setCatFilter(defaultCategoryFilter);
  }, [defaultCategoryFilter]);

  const filtered = useMemo(() => {
    let list = products;
    if (catFilter !== 'all') list = list.filter((p) => p.category === catFilter);
    if (query) list = list.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
    return list;
  }, [products, catFilter, query]);

  return (
    <>
      <div className="admin-page-head">
        <h1>Mahsulotlar ({products.length})</h1>
        <button className="btn btn-primary btn-sm" onClick={onAdd}>
          {Icon.plus({ width: 16, height: 16 })} Mahsulot qo'shish
        </button>
      </div>

      <div className="admin-panel" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Mahsulot nomi bo'yicha qidirish..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, minWidth: 220, background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 10, padding: '10px 14px', color: 'var(--text)', fontSize: 13.5 }}
          />
          <select className="sort-select" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">Barcha kategoriyalar</option>
            {CATEGORIES.filter((c) => c.id !== 'aksiya').map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr><th>Mahsulot</th><th>Kategoriya</th><th>Narx</th><th>Zaxira</th><th>Reyting</th><th>Amal</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={6}>Yuklanmoqda...</td></tr>
            ) : filtered.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={6}>Hech qanday mahsulot topilmadi.</td></tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="stock-product">
                      <div className="stock-thumb">{p.imageUrl && !brokenImgIds.has(p.id) ? <img src={resolveImageUrl(p.imageUrl)} alt={p.name} onError={() => setBrokenImgIds((s) => new Set(s).add(p.id))} /> : <ShoeArt type={p.category} />}</div>
                      {p.name}
                    </div>
                  </td>
                  <td>{CATEGORIES.find((c) => c.id === p.category)?.name || p.category}</td>
                  <td>
                    {fmt(p.price)}
                    {p.oldPrice && <div style={{ fontSize: 11, color: 'var(--text-mute)', textDecoration: 'line-through' }}>{fmt(p.oldPrice)}</div>}
                  </td>
                  <td><span className={p.stock <= LOW_STOCK_THRESHOLD ? 'stock-qty' : ''}>{p.stock} ta</span></td>
                  <td>★ {p.rating} ({p.reviews})</td>
                  <td>
                    <button className="mini-edit-btn" onClick={() => onEdit(p)}>Tahrirlash</button>
                    <button className="admin-del-btn" onClick={() => onDelete(p.id, p.name)}>O'chirish</button>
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
