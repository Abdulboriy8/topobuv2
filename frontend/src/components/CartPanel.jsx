import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { fmt } from '../data/products.js';
import { ShoeArt, CAT_SHOE_TYPE } from '../shoeArt.jsx';
import { t } from '../i18n/translations.js';
import { resolveImageUrl } from '../api.js';
import { productName } from '../i18n/translations.js';

export default function CartPanel({
  cartOpen,
  setCartOpen,
  cart,
  products,
  changeQty,
  removeFromCart,
  cartTotal,
  navigate,
  onCheckout,
  checkingOut,
  lang,
}) {
  const delivery = cartTotal > 500000 ? 0 : 25000;
  const findProduct = (id) => products.find((p) => p.id === id);
  const [brokenImgIds, setBrokenImgIds] = useState(() => new Set());

  return (
    <>
      <div className={`cart-overlay ${cartOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)}></div>
      <div className={`cart-panel ${cartOpen ? 'open' : ''}`}>
        <div className="cart-head">
          <h3>{t(lang, 'cart.title')}</h3>
          <button className="cart-close" onClick={() => setCartOpen(false)}>
            {Icon.close({ width: 18, height: 18 })}
          </button>
        </div>
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <div className="em">{Icon.bag({ width: 46, height: 46 })}</div>
              {t(lang, 'cart.empty')}
              <br />
              <br />
              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  navigate('products');
                  setCartOpen(false);
                }}
              >
                {t(lang, 'cart.emptyCta')}
              </button>
            </div>
          ) : (
            cart.map((c) => {
              const p = findProduct(c.id);
              if (!p) return null;
              return (
                <div className="cart-item" key={c.id}>
                  <div className="cart-item-media">
                    {p.imageUrl && !brokenImgIds.has(p.id) ? (
                      <img src={resolveImageUrl(p.imageUrl)} alt={p.name} onError={() => setBrokenImgIds((s) => new Set(s).add(p.id))} />
                    ) : (
                      <ShoeArt type={CAT_SHOE_TYPE[p.category]} style={{ width: '85%' }} />
                    )}
                  </div>
                  <div className="cart-item-body">
                    <h5>{productName(p, lang)}</h5>
                    <div className="meta">{t(lang, `categories.${p.category}`)}</div>
                    <div className="qty-row">
                      <div className="qty-ctrl">
                        <button onClick={() => changeQty(p.id, -1)}>−</button>
                        <span>{c.qty}</span>
                        <button onClick={() => changeQty(p.id, 1)}>+</button>
                      </div>
                      <div className="cart-item-price">{fmt(p.price * c.qty)}</div>
                    </div>
                    <div className="remove-item" onClick={() => removeFromCart(p.id)}>
                      {t(lang, 'cart.remove')}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {cart.length > 0 && (
          <div className="cart-foot">
            <div className="cart-sum"><span>{t(lang, 'cart.items')}</span><span>{fmt(cartTotal)}</span></div>
            <div className="cart-sum"><span>{t(lang, 'cart.delivery')}</span><span>{delivery === 0 ? t(lang, 'cart.free') : fmt(delivery)}</span></div>
            <div className="cart-total"><span>{t(lang, 'cart.total')}</span><span>{fmt(cartTotal + delivery)}</span></div>
            <button className="btn btn-primary btn-block" onClick={onCheckout} disabled={checkingOut}>
              {checkingOut ? '...' : t(lang, 'cart.checkout')}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
