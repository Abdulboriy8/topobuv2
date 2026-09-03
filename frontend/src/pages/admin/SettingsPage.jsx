import { Icon } from '../../icons.jsx';

export default function SettingsPage({ authUser, theme, toggleTheme }) {
  return (
    <>
      <div className="admin-page-head">
        <h1>Sozlamalar</h1>
      </div>

      <div className="admin-panel" style={{ marginBottom: 18, maxWidth: 520 }}>
        <div className="admin-panel-head"><h3>Admin hisobi</h3></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <div className="ap-avatar" style={{ width: 52, height: 52 }}>{Icon.user({ width: 22, height: 22 })}</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{authUser ? `${authUser.firstName} ${authUser.lastName}`.trim() : 'Admin'}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-mute)' }}>{authUser?.email}</div>
          </div>
        </div>
        <div className="admin-form-field">
          <label>Rol</label>
          <input type="text" value="Super Admin" disabled />
        </div>
        <div className="admin-form-field">
          <label>Ro'yxatdan o'tgan sana</label>
          <input type="text" value={authUser?.createdAt ? new Date(authUser.createdAt).toLocaleDateString('uz-UZ') : '—'} disabled />
        </div>
      </div>

      <div className="admin-panel" style={{ maxWidth: 520 }}>
        <div className="admin-panel-head"><h3>Ko'rinish</h3></div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{theme === 'dark' ? 'Tungi rejim' : "Yorug' rejim"}</div>
            <div style={{ fontSize: 12, color: 'var(--text-mute)' }}>Admin panel va sayt ko'rinishi</div>
          </div>
          <button className="btn btn-outline btn-sm" onClick={toggleTheme}>
            {theme === 'dark' ? Icon.sun({ width: 16, height: 16 }) : Icon.moon({ width: 16, height: 16 })}
          </button>
        </div>
      </div>
    </>
  );
}
