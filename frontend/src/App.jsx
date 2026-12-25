import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartPanel from './components/CartPanel.jsx';
import Toast from './components/Toast.jsx';
import ProductDetailModal from './components/ProductDetailModal.jsx';
import CheckoutModal, { OrderSuccess } from './components/CheckoutModal.jsx';
import AiChat from './components/AiChat.jsx';
import FloatingActions from './components/FloatingActions.jsx';
import { searchProducts } from './components/SearchSuggest.jsx';
import Quiz from './pages/Quiz.jsx';
import Track from './pages/Track.jsx';
import Faq from './pages/Faq.jsx';
import Videos from './pages/Videos.jsx';
import Profile from './pages/Profile.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import About from './pages/About.jsx';
import News from './pages/News.jsx';
import Contact from './pages/Contact.jsx';
import SignIn from './pages/SignIn.jsx';
import SignUp from './pages/SignUp.jsx';
import Admin from './pages/Admin.jsx';
import { t, productName } from './i18n/translations.js';
import { tx } from './i18n/extra.js';
import { watchReveal } from './utils/motion.js';
import { computeTotals } from './utils/pricing.js';
import { CATEGORIES, isOnSale } from './data/products.js';
import { fetchMe, logout as apiLogout, listProducts, createOrder, getSettings, checkPromo, setNotify } from './api.js';

const PER_PAGE = 8;
const MAX_PRICE = 850000; // slayder oxiri — "cheklovsiz" degani
const PAGES = ['home', 'products', 'about', 'news', 'contact', 'wishlist', 'profile', 'signin', 'signup', 'admin', 'quiz', 'track', 'faq', 'videos'];
const PRIVATE_PAGES = ['profile', 'admin'];

// Server javob berguncha (yoki bermasa) ishlatiladigan qiymatlar.
const DEFAULT_SETTINGS = {
  phone: '+998 98 363 80 04', phone2: '+998 93 388 50 98', email: 'topobuv_uzbekistan@mail.uz',
  address: "Toshkent, Uch Qahramon bozori, E blok 3-do'kon",
  instagram: 'https://www.instagram.com/topobuv_uzbekistan/', telegram: 'https://t.me/Topobuv_uzbekistan',
  deliveryPrice: 25000, freeFrom: 500000, announce: '', giftWrapPrice: 0, cashbackPercent: 0, maxPointsPercent: 0, videos: [], ai: false,
};

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function useStored(key, fallback) {
  const [v, setV] = useState(() => load(key, fallback));
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV];
}
const lineKey = (c) => [c.id, c.size ?? '', c.color ?? ''].join('|');
// Manzil: #/products — sahifa, #/p/<id> — mahsulot (ulashish uchun)
function parseHash() {
  const [, a, b] = window.location.hash.split('/');
  if (a === 'p' && b) return { product: b };
  return { page: PAGES.includes(a) ? a : null };
}

export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [page, setPage] = useState(() => { const p = parseHash().page; return p && !PRIVATE_PAGES.includes(p) ? p : 'home'; });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useStored('tb-cart', []); // {id, size, color, qty}
  const [wishIds, setWishIds] = useStored('tb-wish', []);
  const wish = useMemo(() => new Set(wishIds), [wishIds]);
  const [recentIds, setRecentIds] = useStored('tb-recent', []);
  const [promo, setPromo] = useStored('tb-promo', null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [doneOrder, setDoneOrder] = useState(null);
  const checkoutAfterLogin = useRef(false);
  const [toast, setToast] = useState({ show: false, msg: '' });
  const [query, setQuery] = useState('');
  const [filterCats, setFilterCats] = useState(new Set());
  const [filterSizes, setFilterSizes] = useState(new Set());
  const [filterColors, setFilterColors] = useState(new Set());
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [sort, setSort] = useState('popular');
  const [pageNum, setPageNum] = useState(1);
  const [theme, setTheme] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('tb-theme')) || 'dark');
  const [lang, setLang] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('tb-lang')) || 'uz');

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(() => parseHash().product || null);

  const refetchProducts = useCallback(() => {
    setProductsLoading(true);
    return listProducts()
      .then(({ products }) => setProducts(products))
      .catch(() => showToast("Mahsulotlarni yuklab bo'lmadi. Backend ishlayaptimi?"))
      .finally(() => setProductsLoading(false));
  }, []);

  // On first load, if a session token is stored, ask the backend whether it's
  // still valid and fetch the current user — this is the real session check,
  // not just "did localStorage have something in it".
  useEffect(() => {
    const token = localStorage.getItem('tb-token');
    if (!token) {
      setAuthChecking(false);
      return;
    }
    fetchMe(token)
      .then(({ user }) => {
        setAuthUser(user);
        const { page: p, product } = parseHash();
        if (p) setPage(p === 'admin' && user.role !== 'admin' ? 'home' : p);
        else if (!product && user.role === 'admin') setPage('admin');
      })
      .catch((err) => {
        if (err.status === 401) localStorage.removeItem('tb-token');
      })
      .finally(() => setAuthChecking(false));
  }, []);

  // The product catalog is public — load it once regardless of auth state
  // (the site is gated behind sign-in for viewing, but there's no harm in
  // having it ready as soon as the app boots).
  useEffect(() => {
    refetchProducts();
    getSettings().then((r) => setSettings({ ...DEFAULT_SETTINGS, ...r.settings })).catch(() => {});
  }, [refetchProducts]);

  // Brauzerning orqaga/oldinga tugmalari
  useEffect(() => {
    function onPop() {
      const { page: p, product } = parseHash();
      setSelectedProductId(product || null);
      if (product) return;
      const next = p || 'home';
      setPage(PRIVATE_PAGES.includes(next) && (!authUser || (next === 'admin' && authUser.role !== 'admin')) ? (authUser ? 'home' : 'signin') : next);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [authUser]);

  // "Kelganda xabar bering": kutilgan mahsulot yana sotuvda bo'lsa, bir marta aytamiz.
  useEffect(() => {
    const back = products.find((p) => p.stock > 0 && (authUser?.notify || []).includes(p.id));
    if (!back) return;
    showToast(tx(lang, 'notify_back', { p: productName(back, lang) }));
    setNotify(localStorage.getItem('tb-token'), back.id, false).then(({ user }) => setAuthUser(user)).catch(() => {});
  }, [products, authUser]);

  useEffect(() => {
    localStorage.setItem('tb-theme', theme);
  }, [theme]);
  useEffect(() => {
    localStorage.setItem('tb-lang', lang);
  }, [lang]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function showToast(msg) {
    setToast({ show: true, msg });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast((t) => ({ ...t, show: false })), 2200);
  }

  function navigate(p, opts = {}) {
    if (p === 'admin') {
      if (!authUser) {
        p = 'signin';
      } else if (authUser.role !== 'admin') {
        p = 'home';
        showToast("Sizda admin panelga kirish huquqi yo'q.");
      }
    } else if (!authUser && PRIVATE_PAGES.includes(p)) {
      p = 'signin';
    }

    setPage(p);
    setSelectedProductId(null);
    window.history.pushState(null, '', `#/${p}`);
    setMobileNavOpen(false);
    if (opts.cat) setFilterCats(new Set([opts.cat]));
    if (p === 'products') setPageNum(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Called by SignIn/SignUp after they've already talked to the backend
  // themselves and gotten back { token, user }.
  function handleAuthenticated({ token, user }, welcomeMsg) {
    localStorage.setItem('tb-token', token);
    setAuthUser(user);
    const next = user.role === 'admin' ? 'admin' : 'home';
    setPage(next);
    window.history.replaceState(null, '', `#/${next}`);
    if (checkoutAfterLogin.current && next === 'home' && cart.length) setCheckoutOpen(true);
    checkoutAfterLogin.current = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(welcomeMsg);
  }

  function handleLogout() {
    const token = localStorage.getItem('tb-token');
    if (token) apiLogout(token);
    localStorage.removeItem('tb-token');
    setAuthUser(null);
    setPage('home');
    window.history.replaceState(null, '', '#/home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function findProduct(id) {
    return products.find((p) => p.id === id);
  }

  function openProductDetail(product) {
    setSelectedProductId(product.id);
    window.history.pushState(null, '', `#/p/${product.id}`);
    setRecentIds((prev) => [product.id, ...prev.filter((x) => x !== product.id)].slice(0, 8));
  }
  function closeProductDetail() {
    setSelectedProductId(null);
    window.history.replaceState(null, '', `#/${page}`);
  }

  // <main> paydo bo'lganda (kirish tekshirilgach yoki admin paneldan qaytgach) kuzatuvni yoqadi.
  const stopReveal = useRef(null);
  const mainRef = useCallback((el) => { stopReveal.current?.(); stopReveal.current = el ? watchReveal(el) : null; }, []);

  // true — savatga tushdi. O'lcham/rang kerak bo'lsa, tanlash uchun mahsulot oynasini ochadi.
  function addToCart(id, { size = null, color = null, qty = 1 } = {}) {
    const p = findProduct(id);
    if (!p) return false;
    if ((p.sizes?.length && !size) || (p.colors?.length && !color)) { openProductDetail(p); return false; }
    const room = p.stock - cart.filter((c) => c.id === id).reduce((s, c) => s + c.qty, 0);
    if (room < qty) { showToast(tx(lang, room > 0 || p.stock > 0 ? 'only_left' : 'sold_out', { n: p.stock })); return false; }
    const line = { id, size, color, qty };
    setCart((prev) => prev.some((c) => lineKey(c) === lineKey(line))
      ? prev.map((c) => (lineKey(c) === lineKey(line) ? { ...c, qty: c.qty + qty } : c))
      : [...prev, line]);
    showToast(tx(lang, 'added'));
    return true;
  }
  function changeQty(key, delta) {
    const line = cart.find((c) => lineKey(c) === key);
    const p = line && findProduct(line.id);
    if (!p) return;
    if (delta > 0 && cart.filter((c) => c.id === p.id).reduce((s, c) => s + c.qty, 0) >= p.stock) return showToast(tx(lang, 'only_left', { n: p.stock }));
    setCart((prev) => prev.map((c) => (lineKey(c) === key ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
  }
  function removeFromCart(key) {
    setCart((prev) => prev.filter((c) => lineKey(c) !== key));
  }
  function toggleWish(id) {
    const has = wish.has(id);
    setWishIds((prev) => (has ? prev.filter((x) => x !== id) : [...prev, id]));
    showToast(has ? 'Sevimlilardan olib tashlandi' : "Sevimlilarga qo'shildi");
  }
  function openCheckout() {
    setCartOpen(false);
    if (authUser) return setCheckoutOpen(true);
    checkoutAfterLogin.current = true;
    showToast(tx(lang, 'login_to_order'));
    navigate('signin');
  }
  function buyNow(id, opts) {
    if (!addToCart(id, opts)) return;
    closeProductDetail();
    openCheckout();
  }
  async function handleNotify(productId, on) {
    if (!authUser) { showToast(tx(lang, 'notify_login')); return navigate('signin'); }
    try { setAuthUser((await setNotify(localStorage.getItem('tb-token'), productId, on)).user); } catch (err) { showToast(err.message); }
  }
  function reorder(order) {
    const add = order.items
      .map((i) => ({ i, p: findProduct(i.productId) }))
      .filter(({ i, p }) => p && p.stock > 0 && (!p.sizes?.length || p.sizes.includes(i.size)) && (!p.colors?.length || p.colors.includes(i.color)))
      .map(({ i, p }) => ({ id: p.id, size: i.size ?? null, color: i.color ?? null, qty: Math.min(i.qty, p.stock) }));
    if (!add.length) return showToast(tx(lang, 'sold_out'));
    setCart((prev) => [...prev.filter((c) => !add.some((a) => lineKey(a) === lineKey(c))), ...add]);
    showToast(tx(lang, 'reordered'));
    setCartOpen(true);
  }
  function toggleCat(cat) {
    setFilterCats((prev) => {
      const n = new Set(prev);
      n.has(cat) ? n.delete(cat) : n.add(cat);
      return n;
    });
    setPageNum(1);
  }
  function toggleSize(s) {
    setFilterSizes((prev) => {
      const n = new Set(prev);
      n.has(s) ? n.delete(s) : n.add(s);
      return n;
    });
    setPageNum(1);
  }
  function toggleColor(c) {
    setFilterColors((prev) => {
      const n = new Set(prev);
      n.has(c) ? n.delete(c) : n.add(c);
      return n;
    });
    setPageNum(1);
  }
  function clearFilters() {
    setFilterCats(new Set());
    setFilterSizes(new Set());
    setFilterColors(new Set());
    setMaxPrice(MAX_PRICE);
    setQuery('');
    setPageNum(1);
  }

  async function handleCheckout(details, onError) {
    if (!authUser || !lines.length) return;
    setCheckingOut(true);
    const token = localStorage.getItem('tb-token');
    try {
      const items = lines.map((l) => ({ productId: l.p.id, qty: l.qty, size: l.size, color: l.color }));
      const { order } = await createOrder(token, items, { ...details, promoCode: promo?.code });
      setCart([]); setPromo(null); setCheckoutOpen(false); setDoneOrder(order);
      refetchProducts();
      fetchMe(token).then(({ user }) => setAuthUser(user)).catch(() => {});
    } catch (err) { onError(err.message); } finally { setCheckingOut(false); }
  }

  const lines = useMemo(() => cart.map((c) => ({ ...c, key: lineKey(c), p: findProduct(c.id) })).filter((l) => l.p), [cart, products]);
  const cartCount = lines.reduce((s, l) => s + l.qty, 0);
  const cartTotals = computeTotals({ lines: lines.map((l) => ({ price: l.p.price, qty: l.qty })), promoPercent: promo?.percent, settings });
  const recent = recentIds.map(findProduct).filter(Boolean).slice(0, 4);
  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((c) => [c.id, products.filter((p) => (c.id === 'aksiya' ? isOnSale(p) : p.category === c.id)).length])), [products]);

  const filtered = useMemo(() => {
    let list = searchProducts(products, query, lang).slice();
    if (filterCats.size) list = list.filter((p) => filterCats.has(p.category) || (filterCats.has('aksiya') && isOnSale(p)));
    if (filterSizes.size) list = list.filter((p) => (p.sizes || []).some((s) => filterSizes.has(s)));
    if (filterColors.size) list = list.filter((p) => (p.colors || []).some((c) => filterColors.has(c)));
    if (maxPrice < MAX_PRICE) list = list.filter((p) => p.price <= maxPrice);
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, query, lang, filterCats, filterSizes, filterColors, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const curPage = Math.min(pageNum, totalPages);
  const pageItems = filtered.slice((curPage - 1) * PER_PAGE, (curPage - 1) * PER_PAGE + PER_PAGE);
  const popularPicks = useMemo(
    () => [...products].sort((a, b) => (b.reviews || 0) - (a.reviews || 0)).slice(0, 4),
    [products]
  );

  if (authChecking) {
    return (
      <div className="tb-root" data-theme={theme}>
        <div className="auth-loading">
          <div className="brand-mark"><img src="/logo.jpg" alt="TopObuv" /></div>
          <p>Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  if (page === 'admin') {
    return (
      <div className="tb-root" data-theme={theme}>
        <Admin navigate={navigate} authUser={authUser} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} />
      </div>
    );
  }

  return (
    <div className="tb-root" data-theme={theme}>
      {settings.announce && <div className="announce">{settings.announce}</div>}
      <Header
        page={page}
        navigate={navigate}
        mobileNavOpen={mobileNavOpen}
        setMobileNavOpen={setMobileNavOpen}
        searchOpen={searchOpen}
        setSearchOpen={setSearchOpen}
        query={query}
        setQuery={(v) => { setQuery(v); setPageNum(1); }}
        wishCount={wish.size}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishHint={() => navigate('wishlist')}
        onOpenAccount={() => navigate('profile')}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        authUser={authUser}
        products={products}
        settings={settings}
        onOpenDetail={openProductDetail}
        onAddToCart={addToCart}
      />

      <main ref={mainRef}>
        {page === 'home' && (
          <Home navigate={navigate} popularPicks={popularPicks} wish={wish} onToggleWish={toggleWish} onAddToCart={addToCart} onOpenDetail={openProductDetail} lang={lang} products={products} settings={settings} recent={recent} onClearRecent={() => setRecentIds([])} />
        )}
        {page === 'quiz' && <Quiz products={products} wish={wish} onToggleWish={toggleWish} onAddToCart={addToCart} onOpenDetail={openProductDetail} navigate={navigate} lang={lang} />}
        {page === 'track' && <Track lang={lang} />}
        {page === 'faq' && <Faq navigate={navigate} lang={lang} />}
        {page === 'videos' && <Videos settings={settings} lang={lang} />}
        {page === 'products' && (
          <Products
            navigate={navigate}
            filterCats={filterCats}
            toggleCat={toggleCat}
            filterSizes={filterSizes}
            toggleSize={toggleSize}
            filterColors={filterColors}
            toggleColor={toggleColor}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
            setPageNum={setPageNum}
            clearFilters={clearFilters}
            sort={sort}
            setSort={setSort}
            filtered={filtered}
            pageItems={pageItems}
            totalPages={totalPages}
            curPage={curPage}
            wish={wish}
            onToggleWish={toggleWish}
            onAddToCart={addToCart}
            onOpenDetail={openProductDetail}
            lang={lang}
            loading={productsLoading}
            counts={counts}
          />
        )}
        {page === 'about' && <About lang={lang} />}
        {page === 'news' && <News navigate={navigate} lang={lang} />}
        {page === 'contact' && <Contact navigate={navigate} lang={lang} settings={settings} />}
        {page === 'wishlist' && <Wishlist products={products} wish={wish} onToggleWish={toggleWish} onAddToCart={addToCart} onOpenDetail={openProductDetail} navigate={navigate} lang={lang} />}
        {page === 'profile' && authUser && <Profile user={authUser} token={localStorage.getItem('tb-token')} onUser={setAuthUser} navigate={navigate} lang={lang} onLogout={handleLogout} settings={settings} onReorder={reorder} />}
        {page === 'signin' && <SignIn navigate={navigate} lang={lang} onAuthenticated={handleAuthenticated} />}
        {page === 'signup' && <SignUp navigate={navigate} lang={lang} onAuthenticated={handleAuthenticated} />}
      </main>

      <Footer navigate={navigate} lang={lang} settings={settings} />
      <FloatingActions settings={settings} lang={lang} />
      {settings.ai && <AiChat products={products} onOpenDetail={openProductDetail} lang={lang} />}

      <CartPanel
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        lines={lines}
        totals={cartTotals}
        settings={settings}
        changeQty={changeQty}
        removeFromCart={removeFromCart}
        navigate={navigate}
        lang={lang}
        onCheckout={openCheckout}
        promo={promo}
        onApplyPromo={async (code) => setPromo(await checkPromo(code))}
        onRemovePromo={() => setPromo(null)}
      />

      <Toast show={toast.show} msg={toast.msg} />
      {checkoutOpen && authUser && lines.length > 0 && (
        <CheckoutModal user={authUser} lines={lines} settings={settings} promo={promo} onClose={() => setCheckoutOpen(false)} onSubmit={handleCheckout} loading={checkingOut} lang={lang} />
      )}
      {doneOrder && <OrderSuccess order={doneOrder} lang={lang} onClose={() => setDoneOrder(null)} onTrack={() => { setDoneOrder(null); navigate('track'); }} />}

      {selectedProductId && (
        <ProductDetailModal
          product={findProduct(selectedProductId)}
          products={products}
          wish={wish}
          onBuyNow={buyNow}
          onOpenDetail={openProductDetail}
          onNotify={handleNotify}
          onReviewed={refetchProducts}
          user={authUser}
          settings={settings}
          navigate={navigate}
          showToast={showToast}
          onToggleWish={toggleWish}
          onAddToCart={addToCart}
          onClose={closeProductDetail}
          lang={lang}
        />
      )}
    </div>
  );
}
