export default function UsersPage({ users, loading }) {
  return (
    <>
      <div className="admin-page-head">
        <h1>Foydalanuvchilar ({users ? users.length : '—'})</h1>
      </div>

      <div className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr><th>Ism</th><th>Email</th><th>Telefon</th><th>Rol</th><th>Ro'yxatdan o'tgan sana</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr className="admin-empty-row"><td colSpan={5}>Yuklanmoqda...</td></tr>
            ) : !users || users.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={5}>Hali foydalanuvchi yo'q.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td>{u.firstName} {u.lastName}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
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
