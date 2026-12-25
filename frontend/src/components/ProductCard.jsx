import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { ShoeArt, CAT_SHOE_TYPE } from '../shoeArt.jsx';
import { fmt } from '../data/products.js';
import { resolveImageUrl } from '../api.js';
import { flyToCart } from '../utils/motion.js';
import { t, productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';

const BADGE_MAP = {
  new: ['YANGI', 'badge-new'],
  top: ['TOP', 'badge-top'],
  sale: ['AKSIYA', 'badge-sale'],
};

export default function ProductCard({ p, wished, onToggleWish, onAddToCart, onOpenDetail, lang = 'uz' }) {
  const [justAdded, setJustAdded] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const fullStars = Math.round(p.rating);
  const stars = '★'.repeat(fullStars) + '☆'.repeat(5 - fullStars);

  return (
    <div className="product-card" onClick={() => onOpenDetail && onOpenDetail(p)} style={{ cursor: onOpenDetail ? 'pointer' : 'default' }}>
      <div className="product-media">
        {p.badge && <div className={`product-badge ${BADGE_MAP[p.badge][1]}`}>{BADGE_MAP[p.badge][0]}</div>}
        <button className={`wish-btn ${wished ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); onToggleWish(p.id); }} aria-label="Sevimlilarga qo'shish">
          {Icon.heart({ width: 16, height: 16 }, wished)}
        </button>
        {p.imageUrl && !imgBroken ? (
          <img className="product-photo" src={resolveImageUrl(p.imageUrl)} alt={p.name} onError={() => setImgBroken(true)} />
        ) : (
          <ShoeArt type={CAT_SHOE_TYPE[p.category]} style={{ width: '78%', height: 'auto' }} />
        )}
      </div>
      <div className="product-info">
        <div className="product-cat">{t(lang, `categories.${p.category}`) || p.category}</div>
        <div className="product-name">{productName(p, lang)}</div>
        <div className="product-rating">
          <span className="stars">{stars}</span> ({p.reviews})
        </div>
        {p.stock <= 5 && <div className="low-stock">{p.stock > 0 ? tx(lang, 'only_left', { n: p.stock }) : tx(lang, 'sold_out')}</div>}
        <div className="product-bottom">
          <div className="product-price">
            <span className="price-now">{fmt(p.price)}</span>
            {p.oldPrice && <span className="price-old">{fmt(p.oldPrice)}</span>}
          </div>
          <button
            className={`add-btn ${justAdded ? 'added' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              const media = e.currentTarget.closest('.product-card').querySelector('.product-media');
              if (!onAddToCart(p.id)) return; // o'lcham tanlash kerak bo'lsa mahsulot oynasi ochiladi
              flyToCart(media);
              setJustAdded(true);
              setTimeout(() => setJustAdded(false), 900);
            }}
            aria-label="Savatga qo'shish"
            disabled={p.stock <= 0}
          >
            {Icon.cart({ width: 17, height: 17 })}
          </button>
        </div>
      </div>
    </div>
  );
}
