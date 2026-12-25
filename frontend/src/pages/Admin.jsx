import { useState, useEffect, useCallback } from 'react';
import AdminShell from './admin/AdminShell.jsx';
import Dashboard from './admin/Dashboard.jsx';
import OrdersPage from './admin/OrdersPage.jsx';
import ProductsPage from './admin/ProductsPage.jsx';
import CategoriesPage from './admin/CategoriesPage.jsx';
import UsersPage from './admin/UsersPage.jsx';
import SalePage from './admin/SalePage.jsx';
import DeliveryPage from './admin/DeliveryPage.jsx';
import ReviewsPage from './admin/ReviewsPage.jsx';
import NewsPage from './admin/NewsPage.jsx';
import BrandsPage from './admin/BrandsPage.jsx';
import SettingsPage from './admin/SettingsPage.jsx';
import BalancePage from './admin/BalancePage.jsx';
import PromosPage from './admin/PromosPage.jsx';
import ShopSettings from './admin/ShopSettings.jsx';
import ProductModal from './admin/ProductModal.jsx';
import Toast from '../components/Toast.jsx';
import { listProducts, deleteProduct, listOrders, listUsers, updateOrderStatus } from '../api.js';

export default function Admin({ navigate, authUser, onLogout, theme, toggleTheme }) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('tb-token') : null;

  const [adminPage, setAdminPage] = useState('dashboard');
  const [productCategoryFilter, setProductCategoryFilter] = useState(null);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, msg: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  function showToast(msg) {
    setToast({ show: true, msg });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast((t) => ({ ...t, show: false })), 2500);
  }

  const refetchAll = useCallback(() => {
    setLoading(true);
    return Promise.all([
      listProducts(),
      listOrders(token).catch(() => ({ orders: [] })),
      listUsers(token).catch(() => ({ users: null })),
    ])
      .then(([p, o, u]) => {
        setProducts(p.products);
        setOrders(o.orders);
        setUsers(u.users);
      })
      .catch(() => showToast("Ma'lumotlarni yuklab bo'lmadi. Backend ishlayaptimi?"))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    refetchAll();
  }, [refetchAll]);

  function goTo(page, catFilter) {
    setAdminPage(page);
    setProductCategoryFilter(catFilter || null);
  }

  function openAddModal() {
    setEditingProduct(null);
    setModalOpen(true);
  }
  function openEditModal(p) {
    setEditingProduct(p);
    setModalOpen(true);
  }
  function handleSaved(product, msg) {
    showToast(msg);
    setModalOpen(false);
    refetchAll();
  }

  async function handleDeleteProduct(id, name) {
    if (!window.confirm(`"${name}" mahsulotini o'chirishga ishonchingiz komilmi?`)) return;
    try {
      await deleteProduct(token, id);
      showToast("Mahsulot o'chirildi.");
      refetchAll();
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleStatusChange(orderId, status) {
    try {
      await updateOrderStatus(token, orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } catch (err) {
      showToast(err.message);
    }
  }

  let content;
  switch (adminPage) {
    case 'orders':
      content = <OrdersPage orders={orders} loading={loading} onChangeStatus={handleStatusChange} />;
      break;
    case 'products':
      content = (
        <ProductsPage
          products={products}
          loading={loading}
          onAdd={openAddModal}
          onEdit={openEditModal}
          onDelete={handleDeleteProduct}
          defaultCategoryFilter={productCategoryFilter}
        />
      );
      break;
    case 'categories':
      content = <CategoriesPage products={products} loading={loading} onGoToProducts={(cat) => goTo('products', cat)} />;
      break;
    case 'users':
      content = <UsersPage users={users} loading={loading} token={token} showToast={showToast} onChanged={refetchAll} />;
      break;
    case 'sale':
      content = <SalePage products={products} loading={loading} onEdit={openEditModal} />;
      break;
    case 'delivery':
      content = <DeliveryPage orders={orders} loading={loading} onChangeStatus={handleStatusChange} />;
      break;
    case 'reviews':
      content = <ReviewsPage products={products} loading={loading} token={token} showToast={showToast} onChanged={refetchAll} />;
      break;
    case 'balance':
      content = <BalancePage token={token} showToast={showToast} onChanged={refetchAll} />;
      break;
    case 'promos':
      content = <PromosPage token={token} showToast={showToast} />;
      break;
    case 'news':
      content = <NewsPage />;
      break;
    case 'brands':
      content = <BrandsPage />;
      break;
    case 'settings':
      content = <><SettingsPage authUser={authUser} theme={theme} toggleTheme={toggleTheme} /><div style={{ height: 18 }} /><ShopSettings token={token} showToast={showToast} /></>;
      break;
    default:
      content = (
        <Dashboard
          products={products}
          orders={orders}
          userCount={users ? users.length : null}
          loading={loading}
          onAddProduct={openAddModal}
          onEditProduct={openEditModal}
          onRefresh={refetchAll}
          onGoTo={goTo}
        />
      );
  }

  return (
    <AdminShell
      active={adminPage}
      onNavigate={(id) => goTo(id)}
      authUser={authUser}
      onLogout={onLogout}
      onSiteExit={() => navigate('home')}
      onRefresh={refetchAll}
    >
      {content}

      {modalOpen && (
        <ProductModal token={token} editingProduct={editingProduct} onClose={() => setModalOpen(false)} onSaved={handleSaved} />
      )}

      <Toast show={toast.show} msg={toast.msg} />
    </AdminShell>
  );
}
