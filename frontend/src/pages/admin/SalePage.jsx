import { useMemo } from 'react';
import { ShoeArt } from '../../shoeArt.jsx';
import { resolveImageUrl } from '../../api.js';
import { CATEGORIES, fmt } from '../../data/products.js';

export default function SalePage({ products, loading, onEdit }) {
  const onSale = useMemo(() => products.filter((p) => p.badge === 'sale' || p.oldPrice), [products]);

  return (
    <>
      <div className="admin-page-head">
        <h1>Aksiya va chegirmalar ({onSale.length})</h1>
      </div>
      <p style={{ color: 'var(--text-mute)', fontSize: 13, marginBottom: 18 }}>
        "Aksiya" belgisi bilan yoki eski narxi ko'rsatilgan mahsulotlar shu yerda ko'rinadi. Yangi aksiya
        qo'shish uchun Mahsulotlar bo'limida mahsulotni tahrirlab, "Eski narxi" maydonini to'ldiring va
        "Belgi" — Aksiya qilib belgilang.
      </p>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr><th>Mahsulot</th><th>Kategoriya</th><th>Hozirgi narx</th><th>Eski narx</th><th>Chegirma</th><th>Amal</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={6}>Yuklanmoqda...</td></tr>
            ) : onSale.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={6}>Hozircha aksiyadagi mahsulot yo'q.</td></tr>
            ) : (
              onSale.map((p) => {
                const pct = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="stock-product">
                        <div className="stock-thumb">{p.imageUrl ? <img src={resolveImageUrl(p.imageUrl)} alt={p.name} /> : <ShoeArt type={p.category} />}</div>
                        {p.name}
                      </div>
                    </td>
                    <td>{CATEGORIES.find((c) => c.id === p.category)?.name || p.category}</td>
                    <td>{fmt(p.price)}</td>
                    <td>{p.oldPrice ? fmt(p.oldPrice) : '—'}</td>
                    <td>{pct > 0 ? <span className="status-pill status-bekor">-{pct}%</span> : '—'}</td>
                    <td><button className="mini-edit-btn" onClick={() => onEdit(p)}>Tahrirlash</button></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
