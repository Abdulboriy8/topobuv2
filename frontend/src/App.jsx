import { useState, useMemo, useEffect, useCallback } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartPanel from './components/CartPanel.jsx';
import Toast from './components/Toast.jsx';
import ProductDetailModal from './components/ProductDetailModal.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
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
import { t } from './i18n/translations.js';
import { fetchMe, logout as apiLogout, listProducts, createOrder } from './api.js';
import { Icon } from './icons.jsx';

const PER_PAGE = 8;

export default function App() {
  const [authUser, setAuthUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [page, setPage] = useState('signin');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState([]); // {id, qty}
  const [wish, setWish] = useState(new Set());
  const [toast, setToast] = useState({ show: false, msg: '' });
  const [query, setQuery] = useState('');
  const [filterCats, setFilterCats] = useState(new Set());
  const [filterSizes, setFilterSizes] = useState(new Set());
  const [filterColors, setFilterColors] = useState(new Set());
  const [maxPrice, setMaxPrice] = useState(850000);
  const [sort, setSort] = useState('popular');
  const [pageNum, setPageNum] = useState(1);
  const [theme, setTheme] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('tb-theme')) || 'dark');
  const [lang, setLang] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('tb-lang')) || 'uz');

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);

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
        setPage(user.role === 'admin' ? 'admin' : 'home');
      })
      .catch(() => {
        localStorage.removeItem('tb-token');
      })
      .finally(() => setAuthChecking(false));
  }, []);

  // The product catalog is public — load it once regardless of auth state
  // (the site is gated behind sign-in for viewing, but there's no harm in
  // having it ready as soon as the app boots).
  useEffect(() => {
    refetchProducts();
  }, [refetchProducts]);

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
    const publicPages = ['signin', 'signup'];

    if (p === 'admin') {
      if (!authUser) {
        p = 'signin';
      } else if (authUser.role !== 'admin') {
        p = 'home';
        showToast("Sizda admin panelga kirish huquqi yo'q.");
      }
    } else if (!authUser && !publicPages.includes(p)) {
      p = 'signin';
    }

    setPage(p);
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
    setPage(user.role === 'admin' ? 'admin' : 'home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(welcomeMsg);
  }

  function handleLogout() {
    const token = localStorage.getItem('tb-token');
    if (token) apiLogout(token);
    localStorage.removeItem('tb-token');
    setAuthUser(null);
    setPage('signin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function findProduct(id) {
    return products.find((p) => p.id === id);
  }

  function openProductDetail(product) {
    setSelectedProductId(product.id);
  }
  function closeProductDetail() {
    setSelectedProductId(null);
  }

  function addToCart(id) {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === id);
      if (existing) return prev.map((c) => (c.id === id ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { id, qty: 1 }];
    });
    showToast(t(lang, 'products.addToCart'));
  }
  function changeQty(id, delta) {
    setCart((prev) => prev.map((c) => (c.id === id ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
  }
  function removeFromCart(id) {
    setCart((prev) => prev.filter((c) => c.id !== id));
  }
  function toggleWish(id) {
    setWish((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast('Sevimlilardan olib tashlandi');
      } else {
        next.add(id);
        showToast("Sevimlilarga qo'shildi");
      }
      return next;
    });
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
    setMaxPrice(850000);
    setQuery('');
    setPageNum(1);
  }

  async function handleCheckout(details) {
    if (!authUser || cart.length === 0) return;
    setCheckingOut(true);
    try {
      const items = cart.map((c) => ({ productId: c.id, qty: c.qty }));
      const { order } = await createOrder(localStorage.getItem('tb-token'), items, details);
      setCart([]); setCartOpen(false); setCheckoutOpen(false);
      showToast(`Buyurtmangiz qabul qilindi! (${order.number})`);
      refetchProducts();
    } catch (err) { showToast(err.message); } finally { setCheckingOut(false); }
  }

  const cartCount = useMemo(() => cart.reduce((s, c) => s + c.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, c) => { const p = findProduct(c.id); return s + (p ? p.price * c.qty : 0); }, 0), [cart, products]);

  const filtered = useMemo(() => {
    let list = products.slice();
    if (query) list = list.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
    if (filterCats.size) list = list.filter((p) => filterCats.has(p.category));
    if (filterSizes.size) list = list.filter((p) => (p.sizes || []).some((s) => filterSizes.has(s)));
    if (filterColors.size) list = list.filter((p) => (p.colors || []).some((c) => filterColors.has(c)));
    list = list.filter((p) => p.price <= maxPrice);
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, query, filterCats, filterSizes, filterColors, maxPrice, sort]);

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
        onLogout={handleLogout}
      />

      <main>
        {page === 'home' && (
          <Home navigate={navigate} popularPicks={popularPicks} wish={wish} onToggleWish={toggleWish} onAddToCart={addToCart} onOpenDetail={openProductDetail} lang={lang} />
        )}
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
          />
        )}
        {page === 'about' && <About lang={lang} />}
        {page === 'news' && <News navigate={navigate} lang={lang} />}
        {page === 'contact' && <Contact navigate={navigate} lang={lang} />}
        {page === 'wishlist' && <Wishlist products={products} wish={wish} onToggleWish={toggleWish} onAddToCart={addToCart} onOpenDetail={openProductDetail} navigate={navigate} lang={lang} />}
        {page === 'profile' && authUser && <Profile user={authUser} token={localStorage.getItem('tb-token')} onUser={setAuthUser} navigate={navigate} lang={lang} onLogout={handleLogout} />}
        {page === 'signin' && <SignIn navigate={navigate} lang={lang} onAuthenticated={handleAuthenticated} />}
        {page === 'signup' && <SignUp navigate={navigate} lang={lang} onAuthenticated={handleAuthenticated} />}
      </main>

      <Footer navigate={navigate} lang={lang} />

      <CartPanel
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        cart={cart}
        products={products}
        changeQty={changeQty}
        removeFromCart={removeFromCart}
        cartTotal={cartTotal}
        navigate={navigate}
        lang={lang}
        checkingOut={checkingOut}
        onCheckout={() => setCheckoutOpen(true)}
      />

      <Toast show={toast.show} msg={toast.msg} />
      {checkoutOpen && (
        <CheckoutModal savedCards={authUser?.savedCards || []} cart={cart} products={products} total={cartTotal + (cartTotal > 500000 ? 0 : 25000)} onClose={() => setCheckoutOpen(false)} onSubmit={handleCheckout} loading={checkingOut} />
      )}

      {selectedProductId && (
        <ProductDetailModal
          product={findProduct(selectedProductId)}
          wished={wish.has(selectedProductId)}
          onToggleWish={toggleWish}
          onAddToCart={addToCart}
          onClose={closeProductDetail}
          lang={lang}
        />
      )}
    </div>
  );
}
