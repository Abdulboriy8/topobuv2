import { useState } from 'react';
import { Icon } from '../../icons.jsx';

export const NAV_ITEMS = [
  { id: 'dashboard', icon: 'gridHome', label: 'Boshqaruv paneli' },
  { id: 'orders', icon: 'cart', label: 'Buyurtmalar' },
  { id: 'products', icon: 'box', label: 'Mahsulotlar' },
  { id: 'categories', icon: 'listCheck', label: 'Kategoriyalar' },
  { id: 'users', icon: 'usersGroup', label: 'Foydalanuvchilar' },
  { id: 'sale', icon: 'tag', label: 'Aksiya va chegirmalar' },
  { id: 'balance', icon: 'coin', label: 'Balans' },
  { id: 'promos', icon: 'tag', label: 'Promokodlar' },
  { id: 'news', icon: 'megaphone', label: 'Yangiliklar' },
  { id: 'brands', icon: 'star', label: 'Brendlar' },
  { id: 'reviews', icon: 'chat', label: 'Sharhlar' },
  { id: 'delivery', icon: 'truck', label: 'Yetkazib berish' },
  { id: 'settings', icon: 'gear', label: 'Sozlamalar' },
];

const isMobile = () => typeof window !== 'undefined' && window.innerWidth <= 900;

export default function AdminShell({ active, onNavigate, authUser, onLogout, onSiteExit, onRefresh, children }) {
  // Desktop: sidebar starts open (a "collapse" toggle for extra screen space).
  // Mobile: sidebar starts closed (an off-canvas drawer you open on demand).
  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobile());

  function handleNavClick(id) {
    onNavigate(id);
    if (isMobile()) setSidebarOpen(false);
  }

  return (
    <div className={`admin-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
      {sidebarOpen && <div className="admin-mobile-backdrop" onClick={() => setSidebarOpen(false)} />}

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="brand-mark"><img src="/logo.jpg" alt="TopObuv" /></div>
          <div className="name">TOP OBUV<br />UZBEKISTAN</div>
        </div>

        <div className="admin-profile">
          <div className="ap-avatar">{Icon.user({ width: 18, height: 18 })}</div>
          <div className="ap-info">
            <div className="nm">{authUser ? `${authUser.firstName} ${authUser.lastName}`.trim() : 'Admin'}</div>
            <div className="rl">Super Admin · Onlayn</div>
          </div>
        </div>

        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} className={active === item.id ? 'active' : ''} onClick={() => handleNavClick(item.id)}>
              {Icon[item.icon]({})}
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="admin-nav-bottom">
          <a onClick={onSiteExit}>
            {Icon.externalLink({ width: 18, height: 18 })}
            <span>Saytga o'tish</span>
          </a>
          <div className="admin-logout" onClick={onLogout}>
            {Icon.logout({ width: 18, height: 18 })}
            <span>Chiqish</span>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-hamburger"
            aria-label={sidebarOpen ? 'Panelni yopish' : 'Panelni ochish'}
            onClick={() => setSidebarOpen((v) => !v)}
          >
            {Icon.menu({ width: 18, height: 18 })}
          </button>
          <div className="admin-topbar-right">
            {onRefresh && (
              <button className="admin-refresh-btn" onClick={onRefresh}>
                {Icon.refreshCw({ width: 14, height: 14 })} Yangilash
              </button>
            )}
            <div className="admin-date">{Icon.calendar({ width: 16, height: 16 })} {new Date().toLocaleDateString('uz-UZ')}</div>
            <div className="admin-user">
              <div className="au-avatar">{Icon.user({ width: 17, height: 17 })}</div>
              <span>{authUser ? authUser.firstName : 'Admin'}</span>
            </div>
          </div>
        </header>

        <div className="admin-content">{children}</div>

        <div className="admin-footer">
          <p>© 2026 TopObuv Uzbekistan. Barcha huquqlar himoyalangan.</p>
          <p>Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}
