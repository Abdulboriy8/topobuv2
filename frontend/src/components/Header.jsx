import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { t, LANGS } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';
import SearchSuggest from './SearchSuggest.jsx';
import PhotoSearch from './PhotoSearch.jsx';

export default function Header({
  page,
  navigate,
  mobileNavOpen,
  setMobileNavOpen,
  searchOpen,
  setSearchOpen,
  query,
  setQuery,
  wishCount,
  cartCount,
  onOpenCart,
  onOpenWishHint,
  onOpenAccount,
  lang,
  setLang,
  theme,
  toggleTheme,
  authUser,
  products,
  settings,
  onOpenDetail,
  onAddToCart,
}) {
  const [langOpen, setLangOpen] = useState(false);
  const [suggest, setSuggest] = useState(false);

  const NAV_LINKS = [
    { id: 'home', label: t(lang, 'nav.home') },
    { id: 'products', label: t(lang, 'nav.products') },
    { id: 'quiz', label: tx(lang, 'nav_quiz') },
    { id: 'track', label: tx(lang, 'nav_track') },
    { id: 'contact', label: t(lang, 'nav.contact') },
  ];
  // Tor menyuda joy yetmaydi — mobil menyu va futerda ko'rinadi.
  const EXTRA_LINKS = [{ id: 'news', label: t(lang, 'nav.news') }, { id: 'about', label: t(lang, 'nav.about') }, { id: 'videos', label: tx(lang, 'nav_videos') }, { id: 'faq', label: tx(lang, 'nav_faq') }];

  function handleSearchChange(e) {
    setQuery(e.target.value);
    setSuggest(true);
  }
  const searchInput = (
    <input
      type="text"
      placeholder={t(lang, 'header.search')}
      value={query}
      onChange={handleSearchChange}
      onFocus={() => setSuggest(true)}
      onBlur={() => setSuggest(false)}
      onKeyDown={(e) => { if (e.key === 'Enter') { setSuggest(false); navigate('products'); } if (e.key === 'Escape') setSuggest(false); }}
    />
  );
  const suggestions = suggest && (
    <SearchSuggest products={products} query={query} lang={lang}
      onPick={(p) => { setSuggest(false); setMobileNavOpen(false); onOpenDetail(p); }}
      onAll={() => { setSuggest(false); navigate('products'); }} />
  );

  return (
    <header className="site">
      <div className="header-inner">
        <a className="brand" onClick={() => navigate('home')}>
          <div className="brand-mark"><img src="/logo.jpg" alt="TopObuv" /></div>
          <div className="brand-text">
            <div className="name">TOPOBUV UZBEKISTAN</div>
            <div className="tag">{t(lang, 'brand.tag')}</div>
          </div>
        </a>

          <button className="icon-btn mobile-toggle" onClick={() => setMobileNavOpen((v) => !v)} aria-label="Menyu">
            {Icon.menu({ width: 22, height: 22 })}
          </button>

          <nav className={`main-nav ${mobileNavOpen ? 'open' : ''}`}>
            {/* Search / theme / language move in here on small screens — see .mobile-nav-extras CSS */}
            <div className="mobile-nav-extras">
              <div className="mobile-search-row">
                {Icon.search({ width: 16, height: 16 })}
                {searchInput}
                {suggestions}
              </div>
              <button className="mobile-extra-btn" onClick={toggleTheme}>
                {theme === 'dark' ? Icon.sun({ width: 17, height: 17 }) : Icon.moon({ width: 17, height: 17 })}
                <span>{theme === 'dark' ? t(lang, 'theme.light') : t(lang, 'theme.dark')}</span>
              </button>
              <div className="mobile-lang-row">
                {LANGS.map((l) => (
                  <button key={l.code} className={`mobile-lang-chip ${lang === l.code ? 'active' : ''}`} onClick={() => setLang(l.code)}>
                    {l.code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {NAV_LINKS.map((l) => (
              <a key={l.id} className={page === l.id ? 'active' : ''} onClick={() => navigate(l.id)}>
                {l.label}
              </a>
            ))}
            {EXTRA_LINKS.map((l) => <a key={l.id} className={`nav-extra ${page === l.id ? 'active' : ''}`} onClick={() => navigate(l.id)}>{l.label}</a>)}
          </nav>

        <div className="header-actions">
              <div className="search-wrap"><div className={`search-box ${searchOpen ? 'open' : ''}`}>
                {Icon.search({ width: 16, height: 16 })}
                {searchInput}
              </div>{searchOpen && suggestions}</div>
              {settings.ai && <PhotoSearch products={products} onOpenDetail={onOpenDetail} onAddToCart={onAddToCart} lang={lang} />}
              <button className="icon-btn header-search-toggle" onClick={() => setSearchOpen((v) => !v)} aria-label={t(lang, 'header.search')}>
                {Icon.search({ width: 19, height: 19 })}
              </button>

          <button
            className="icon-btn header-theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t(lang, 'theme.light') : t(lang, 'theme.dark')}
            title={theme === 'dark' ? t(lang, 'theme.light') : t(lang, 'theme.dark')}
          >
            {theme === 'dark' ? Icon.sun({ width: 19, height: 19 }) : Icon.moon({ width: 19, height: 19 })}
          </button>

          <div className="lang-switch header-lang-switch">
            <button className="lang-btn" onClick={() => setLangOpen((v) => !v)} aria-label="Til / \u042f\u0437\u044b\u043a / Language">
              {Icon.globe({ width: 17, height: 17 })}
              <span>{lang.toUpperCase()}</span>
              {Icon.chevronDown({ width: 12, height: 12 })}
            </button>
            {langOpen && (
              <div className="lang-dropdown" onMouseLeave={() => setLangOpen(false)}>
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    className={lang === l.code ? 'active' : ''}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                  >
                    <span>{l.label}</span>
                    {lang === l.code && Icon.check({ width: 14, height: 14 })}
                  </button>
                ))}
              </div>
            )}
          </div>

              <button className="icon-btn" onClick={onOpenWishHint} aria-label={t(lang, 'header.wishlist')}>
                {Icon.heart({ width: 19, height: 19 }, false)}
                {wishCount > 0 && <span className="cart-count" key={wishCount}>{wishCount}</span>}
              </button>

              {authUser ? <button
                className="icon-btn profile-trigger"
                onClick={onOpenAccount}
                aria-label="Profilim"
                title="Profilim"
              >
                {authUser.avatarUrl ? (
                  <img className="header-avatar" src={authUser.avatarUrl} alt="Profil" />
                ) : (
                  Icon.user({ width: 19, height: 19 })
                )}
              </button> : <button className="btn btn-primary btn-sm login-btn" onClick={() => navigate('signin')}>{tx(lang, 'login')}</button>}

              <button className="icon-btn header-cart-btn" onClick={onOpenCart} aria-label={t(lang, 'header.cart')}>
                {Icon.cart({ width: 19, height: 19 })}
                {cartCount > 0 && <span className="cart-count" key={cartCount}>{cartCount}</span>}
              </button>
        </div>
      </div>
    </header>
  );
}
