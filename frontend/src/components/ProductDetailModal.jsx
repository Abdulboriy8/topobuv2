import { useState, useEffect } from 'react';
import { Icon } from '../icons.jsx';
import { ShoeArt, CAT_SHOE_TYPE } from '../shoeArt.jsx';
import { fmt, COLORS } from '../data/products.js';
import { resolveImageUrl } from '../api.js';
import { t, productName } from '../i18n/translations.js';

const BADGE_MAP = {
  new: ['YANGI', 'badge-new'],
  top: ['TOP', 'badge-top'],
  sale: ['AKSIYA', 'badge-sale'],
};

export default function ProductDetailModal({ product, wished, onToggleWish, onAddToCart, onClose, lang }) {
  const [size, setSize] = useState(null);
  const [color, setColor] = useState(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    setSize(null);
    setColor(null);
    setQty(1);
    setAdded(false);
    setImgBroken(false);
  }, [product?.id]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!product) return null;

  const fullStars = Math.round(product.rating);
  const stars = '★'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
  const inStock = product.stock > 0;

  function handleAdd() {
    if ((product.sizes?.length && !size) || (product.colors?.length && !color)) {
      return;
    }
    for (let i = 0; i < qty; i++) onAddToCart(product.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  const canAdd = inStock && (!product.sizes?.length || size) && (!product.colors?.length || color);

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
        <button className="detail-close" onClick={onClose} aria-label="Yopish">
          {Icon.close({ width: 18, height: 18 })}
        </button>

        <div className="detail-grid">
          <div className="detail-media">
            {product.badge && <div className={`product-badge ${BADGE_MAP[product.badge][1]}`}>{BADGE_MAP[product.badge][0]}</div>}
            <ShoeArt type={CAT_SHOE_TYPE[product.category] || product.category} style={{ width: '70%', height: 'auto', display: product.imageUrl && !imgBroken ? 'none' : 'block' }} />
            {product.imageUrl && !imgBroken && <img src={resolveImageUrl(product.imageUrl)} alt={product.name} onError={() => setImgBroken(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', padding: 28, boxSizing: 'border-box', borderRadius: 'var(--radius) 0 0 var(--radius)' }} />}
          </div>

          <div className="detail-info">
            <div className="product-cat">{t(lang, `categories.${product.category}`) || product.category}</div>
            <h2 className="detail-name">{productName(product, lang)}</h2>
            <div className="product-rating" style={{ marginBottom: 14 }}>
              <span className="stars">{stars}</span> {product.rating} · {product.reviews} sharh
            </div>

            <div className="detail-price-row">
              <span className="price-now" style={{ fontSize: 24 }}>{fmt(product.price)}</span>
              {product.oldPrice && <span className="price-old" style={{ fontSize: 15 }}>{fmt(product.oldPrice)}</span>}
            </div>

            <div className={`detail-stock ${inStock ? 'in' : 'out'}`}>
              {inStock ? `Omborda bor — ${product.stock} ta qoldi` : 'Afsuski, hozircha tugagan'}
            </div>

            {product.sizes?.length > 0 && (
              <div className="detail-field">
                <label>O'lcham {!size && <span className="detail-required">— tanlang</span>}</label>
                <div className="size-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
                  {product.sizes.map((s) => (
                    <div key={s} className={`size-chip ${size === s ? 'active' : ''}`} onClick={() => setSize(s)}>{s}</div>
                  ))}
                </div>
              </div>
            )}

            {product.colors?.length > 0 && (
              <div className="detail-field">
                <label>Rang {!color && <span className="detail-required">— tanlang</span>}</label>
                <div className="color-grid">
                  {product.colors.map((cid) => {
                    const hex = COLORS.find((c) => c.id === cid)?.hex || '#888';
                    return (
                      <div key={cid} className={`color-dot ${color === cid ? 'active' : ''}`} style={{ background: hex }} title={cid} onClick={() => setColor(cid)}>
                        {color === cid && <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>✓</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="detail-field">
              <label>Miqdor</label>
              <div className="qty-ctrl" style={{ width: 'fit-content' }}>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}>+</button>
              </div>
            </div>

            <div className="detail-actions">
              <button className={`btn btn-primary btn-block ${added ? 'added' : ''}`} onClick={handleAdd} disabled={!canAdd}>
                {added ? '✓ Savatga qo\u2018shildi' : !inStock ? 'Omborda yo\u2018q' : t(lang, 'header.cart') + ' ga qo\u2018shish'}
              </button>
              <button className={`btn btn-outline wish-toggle-btn ${wished ? 'active' : ''}`} onClick={() => onToggleWish(product.id)}>
                {Icon.heart({ width: 17, height: 17 }, wished)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
