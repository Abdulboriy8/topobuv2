import { adjustBalance } from '../../api.js';
import { fmt } from '../../data/products.js';

export default function UsersPage({ users, loading, token, showToast, onChanged }) {
  async function adjust(u) {
    const raw = window.prompt(`${u.firstName} ${u.lastName} — balans: ${fmt(u.balance)}\nQo'shish uchun 50000, ayirish uchun -50000 deb yozing:`);
    if (!raw) return;
    const delta = Number(raw.replace(/\s/g, ''));
    if (!Number.isInteger(delta) || !delta) return showToast("Summa noto'g'ri.");
    try { const r = await adjustBalance(token, u.id, delta); showToast(`Yangi balans: ${fmt(r.balance)}`); onChanged(); } catch (e) { showToast(e.message); }
  }
  return (
    <>
      <div className="admin-page-head">
        <h1>Foydalanuvchilar ({users ? users.length : '—'})</h1>
      </div>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr><th>Ism</th><th>Email</th><th>Telefon</th><th>Balans</th><th>Rol</th><th>Ro'yxatdan o'tgan sana</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={6}>Yuklanmoqda...</td></tr>
            ) : !users || users.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={6}>Hali foydalanuvchi yo'q.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td>{u.firstName} {u.lastName}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>{fmt(u.balance)} <button className="mini-edit-btn" onClick={() => adjust(u)}>±</button></td>
                  <td>
                    <span className={`status-pill ${u.role === 'admin' ? 'status-yangi' : 'status-yetkazilgan'}`}>
                      {u.role === 'admin' ? 'Admin' : 'Mijoz'}
                    </span>
                  </td>
                  <td>{new Date(u.createdAt).toLocaleDateString('uz-UZ')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
