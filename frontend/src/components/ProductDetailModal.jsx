import { useState, useEffect } from 'react';
import { Icon } from '../icons.jsx';
import { ShoeArt, CAT_SHOE_TYPE } from '../shoeArt.jsx';
import { fmt, COLORS } from '../data/products.js';
import { resolveImageUrl } from '../api.js';
import { t, productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';
import ProductCard from './ProductCard.jsx';
import Reviews from './Reviews.jsx';

const BADGE_MAP = {
  new: ['YANGI', 'badge-new'],
  top: ['TOP', 'badge-top'],
  sale: ['AKSIYA', 'badge-sale'],
};

export default function ProductDetailModal({ product, products, wish, onToggleWish, onAddToCart, onBuyNow, onOpenDetail, onClose, onNotify, onReviewed, user, settings, navigate, showToast, lang }) {
  const wished = wish.has(product?.id);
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
    if (!onAddToCart(product.id, { size, color, qty })) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  async function share() {
    const url = `${window.location.origin}/#/p/${product.id}`;
    try {
      if (navigator.share) return await navigator.share({ title: productName(product, lang), url });
      await navigator.clipboard.writeText(url);
      showToast(tx(lang, 'link_copied'));
    } catch (e) { if (e?.name !== 'AbortError') window.prompt(tx(lang, 'share'), url); }
  }
  const related = products
    .filter((p) => p.id !== product.id && p.stock > 0)
    .map((p) => ({ p, s: (p.category === product.category ? 3 : 0) - Math.abs(Math.log((p.price || 1) / (product.price || 1))) }))
    .sort((a, b) => b.s - a.s).slice(0, 4).map((x) => x.p);
  const tg = settings.telegram && `${settings.telegram}${settings.telegram.includes('?') ? '&' : '?'}text=${encodeURIComponent(tx(lang, 'tg_msg', { p: [productName(product, lang), size].filter(Boolean).join(', '), s: fmt(product.price * qty), u: `${window.location.origin}/#/p/${product.id}` }))}`;
  const waiting = (user?.notify || []).includes(product.id);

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
              <span className="stars">{stars}</span> {product.rating} · {tx(lang, 'rv_count', { n: product.reviews })}
            </div>

            <div className="detail-price-row">
              <span className="price-now" style={{ fontSize: 24 }}>{fmt(product.price)}</span>
              {product.oldPrice && <span className="price-old" style={{ fontSize: 15 }}>{fmt(product.oldPrice)}</span>}
            </div>

            <div className={`detail-stock ${inStock ? 'in' : 'out'}`}>
              {!inStock ? tx(lang, 'sold_out') : product.stock <= 5 ? tx(lang, 'only_left', { n: product.stock }) : tx(lang, 'in_stock')}
            </div>

            {product.sizes?.length > 0 && (
              <div className="detail-field">
                <label>{tx(lang, 'size')} {!size && <span className="detail-required">{tx(lang, 'choose')}</span>}</label>
                <div className="size-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
                  {product.sizes.map((s) => (
                    <div key={s} className={`size-chip ${size === s ? 'active' : ''}`} onClick={() => setSize(s)}>{s}</div>
                  ))}
                </div>
              </div>
            )}

            {product.colors?.length > 0 && (
              <div className="detail-field">
                <label>{tx(lang, 'color')} {!color && <span className="detail-required">{tx(lang, 'choose')}</span>}</label>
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
              <label>{tx(lang, 'qty')}</label>
              <div className="qty-ctrl" style={{ width: 'fit-content' }}>
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}>+</button>
              </div>
            </div>

            <div className="detail-actions">
              <button className={`btn btn-primary btn-block ${added ? 'added' : ''}`} onClick={handleAdd} disabled={!canAdd}>
                {added ? `✓ ${tx(lang, 'added')}` : inStock ? tx(lang, 'add_cart') : tx(lang, 'sold_out')}
              </button>
              <button className={`btn btn-outline wish-toggle-btn ${wished ? 'active' : ''}`} onClick={() => onToggleWish(product.id)}>
                {Icon.heart({ width: 17, height: 17 }, wished)}
              </button>
              <button className="btn btn-outline wish-toggle-btn" onClick={share} aria-label={tx(lang, 'share')} title={tx(lang, 'share')}>{Icon.externalLink({ width: 17, height: 17 })}</button>
            </div>
            <div className="detail-more">
              {inStock ? (
                <>
                  <button className="btn btn-outline btn-sm" disabled={!canAdd} onClick={() => onBuyNow(product.id, { size, color, qty })}>{tx(lang, 'buy_now')}</button>
                  {tg && <a className="btn btn-outline btn-sm" href={tg} target="_blank" rel="noopener noreferrer">{Icon.telegram({ width: 15, height: 15 })} {tx(lang, 'tg_order')}</a>}
                </>
              ) : (
                <button className="btn btn-outline btn-sm" onClick={() => onNotify(product.id, !waiting)}>{tx(lang, waiting ? 'notify_on' : 'notify_btn')}</button>
              )}
            </div>
            {settings.bundleEnabled && inStock && <div className="cart-note">🎁 {tx(lang, 'b21_sub')}</div>}
          </div>
        </div>
        <div className="detail-below">
          <Reviews productId={product.id} user={user} navigate={navigate} onChanged={onReviewed} lang={lang} />
          {related.length > 0 && (
            <>
              <h3>{tx(lang, 'related')}</h3>
              <div className="grid-products">{related.map((p) => <ProductCard key={p.id} p={p} wished={wish.has(p.id)} onToggleWish={onToggleWish} onAddToCart={onAddToCart} onOpenDetail={onOpenDetail} lang={lang} />)}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
