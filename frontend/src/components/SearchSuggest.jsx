import { useMemo } from 'react';
import { score } from '../utils/fuzzy.js';
import { fmt } from '../data/products.js';
import { resolveImageUrl } from '../api.js';
import { t, productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';

export function searchProducts(products, query, lang) {
  if (!query.trim()) return products;
  return products
    .map((p) => ({ p, s: score(query, `${p.name} ${productName(p, 'uz')} ${productName(p, 'ru')} ${productName(p, 'en')} ${t(lang, `categories.${p.category}`) || p.category}`) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);
}

export default function SearchSuggest({ products, query, lang, onPick, onAll }) {
  const list = useMemo(() => searchProducts(products, query, lang).slice(0, 6), [products, query, lang]);
  if (!query.trim()) return null;
  return (
    <div className="search-suggest" onMouseDown={(e) => e.preventDefault()}>
      {list.length === 0 ? (
        <div className="ss-empty">{tx(lang, 'sugg_none')}</div>
      ) : (
        list.map((p) => (
          <button key={p.id} className="ss-item" onClick={() => onPick(p)}>
            <span className="ss-thumb">{p.imageUrl ? <img src={resolveImageUrl(p.imageUrl)} alt="" /> : '👟'}</span>
            <span className="ss-name">{productName(p, lang)}<small>{t(lang, `categories.${p.category}`)}</small></span>
            <b>{fmt(p.price)}</b>
          </button>
        ))
      )}
      {list.length > 0 && <button className="ss-all" onClick={onAll}>{tx(lang, 'sugg_all')} →</button>}
    </div>
  );
}
