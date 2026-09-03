import { CATEGORIES, COLORS, SIZES } from '../data/products.js';
import { fmt } from '../data/products.js';
import ProductCard from '../components/ProductCard.jsx';
import { Icon } from '../icons.jsx';
import { t } from '../i18n/translations.js';

export default function Products({
  navigate,
  filterCats,
  toggleCat,
  filterSizes,
  toggleSize,
  filterColors,
  toggleColor,
  maxPrice,
  setMaxPrice,
  setPageNum,
  clearFilters,
  sort,
  setSort,
  filtered,
  pageItems,
  totalPages,
  curPage,
  wish,
  onToggleWish,
  onAddToCart,
  lang,
  loading,
  onOpenDetail,
}) {
  const visiblePages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (i) => i <= 3 || i === totalPages || Math.abs(i - curPage) <= 1
  );

  return (
    <section>
      <div className="listing-wrap">
        <div className="breadcrumb">
          <a onClick={() => navigate('home')}>{t(lang, 'nav.home')}</a> / <span className="cur">{t(lang, 'nav.products')}</span>
        </div>
        <div className="listing-head">
          <h1>{t(lang, 'products.title')}</h1>
          <p>{t(lang, 'products.subtitle')}</p>
        </div>
        <div className="listing-layout">
          <aside>
            <div className="filter-box">
              <h3>{t(lang, 'products.category')}</h3>
              {CATEGORIES.filter((c) => c.id !== 'aksiya').map((c) => (
                <div key={c.id} className={`filter-cat ${filterCats.has(c.id) ? 'active' : ''}`} onClick={() => toggleCat(c.id)}>
                  <span>{t(lang, `categories.${c.id}`)}</span>
                  <span className="count">{c.count}</span>
                </div>
              ))}
            </div>
            <div className="filter-box">
              <h3>{t(lang, 'products.size')}</h3>
              <div className="size-grid">
                {SIZES.map((s) => (
                  <div key={s} className={`size-chip ${filterSizes.has(s) ? 'active' : ''}`} onClick={() => toggleSize(s)}>
                    {s}
                  </div>
                ))}
              </div>
            </div>
            <div className="filter-box">
              <h3>{t(lang, 'products.color')}</h3>
              <div className="color-grid">
                {COLORS.map((c) => (
                  <div
                    key={c.id}
                    className={`color-dot ${filterColors.has(c.id) ? 'active' : ''}`}
                    style={{ background: c.hex }}
                    title={c.id}
                    onClick={() => toggleColor(c.id)}
                  >
                    {filterColors.has(c.id) && (
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>✓</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="filter-box">
              <h3>{t(lang, 'products.price')}</h3>
              <input
                type="range"
                min="90000"
                max="850000"
                step="10000"
                value={maxPrice}
                className="price-range"
                onChange={(e) => {
                  setMaxPrice(parseInt(e.target.value));
                  setPageNum(1);
                }}
              />
              <div className="price-labels">
                <span>90 000 so'm</span>
                <span>{fmt(maxPrice)}</span>
              </div>
            </div>
            <div className="clear-filters" onClick={clearFilters}>{t(lang, 'products.clear')}</div>
          </aside>

          <div>
            <div className="listing-toolbar">
              <div className="result-count">{t(lang, 'products.results')(filtered.length)}</div>
              <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="popular">{t(lang, 'products.sortPopular')}</option>
                <option value="price-asc">{t(lang, 'products.sortPriceAsc')}</option>
                <option value="price-desc">{t(lang, 'products.sortPriceDesc')}</option>
                <option value="rating">{t(lang, 'products.sortRating')}</option>
              </select>
            </div>
            <div className="grid-products">
              {loading ? (
                <div className="empty-state">Yuklanmoqda...</div>
              ) : pageItems.length ? (
                pageItems.map((p) => (
                  <ProductCard key={p.id} p={p} wished={wish.has(p.id)} onToggleWish={onToggleWish} onAddToCart={onAddToCart} onOpenDetail={onOpenDetail} lang={lang} />
                ))
              ) : (
                <div className="empty-state">
                  <div className="em">{Icon.search({ width: 40, height: 40 })}</div>
                  {t(lang, 'products.emptyTitle')}
                  <br />
                  {t(lang, 'products.emptySub')}
                </div>
              )}
            </div>
            <div className="pagination">
              {visiblePages.map((i) => (
                <div
                  key={i}
                  className={`page-btn ${i === curPage ? 'active' : ''}`}
                  onClick={() => {
                    setPageNum(i);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {i}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
