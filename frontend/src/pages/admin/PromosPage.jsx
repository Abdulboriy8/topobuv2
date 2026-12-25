import { useEffect, useState } from 'react';
import { listPromos, createPromo, updatePromo, deletePromo } from '../../api.js';

export default function PromosPage({ token, showToast }) {
  const [promos, setPromos] = useState(null);
  const [code, setCode] = useState('');
  const [percent, setPercent] = useState(10);
  const [busy, setBusy] = useState(false);

  const load = () => listPromos(token).then((r) => setPromos(r.promos)).catch((e) => { setPromos([]); showToast(e.message); });
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await createPromo(token, { code, percent: Number(percent) });
      setCode(''); showToast('Promokod yaratildi.'); load();
    } catch (err) { showToast(err.message); } finally { setBusy(false); }
  }
  async function toggle(p) {
    try { await updatePromo(token, p.id, { active: !p.active }); load(); } catch (err) { showToast(err.message); }
  }
  async function remove(p) {
    if (!window.confirm(`"${p.code}" promokodini o'chirasizmi?`)) return;
    try { await deletePromo(token, p.id); load(); } catch (err) { showToast(err.message); }
  }

  return (
    <>
      <div className="admin-page-head"><h1>Promokodlar</h1></div>
      <div className="admin-panel" style={{ marginBottom: 18, maxWidth: 640 }}>
        <div className="admin-panel-head"><h3>Yangi promokod</h3></div>
        <form onSubmit={add} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="admin-form-field" style={{ flex: 2, minWidth: 160, marginBottom: 0 }}>
            <label>Kod</label>
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="YANGI2026" maxLength={20} required />
          </div>
          <div className="admin-form-field" style={{ flex: 1, minWidth: 110, marginBottom: 0 }}>
            <label>Chegirma %</label>
            <input type="number" min="1" max="90" value={percent} onChange={(e) => setPercent(e.target.value)} required />
          </div>
          <button className="btn btn-primary btn-sm" disabled={busy}>{busy ? '...' : 'Yaratish'}</button>
        </form>
      </div>
      <div className="admin-panel">
        <table className="admin-table">
          <thead><tr><th>Kod</th><th>Chegirma</th><th>Ishlatilgan</th><th>Holati</th><th>Yaratilgan</th><th>Amal</th></tr></thead>
          <tbody>
            {promos === null ? (
              <tr className="admin-empty-row"><td colSpan={6}>Yuklanmoqda...</td></tr>
            ) : promos.length === 0 ? (
              <tr className="admin-empty-row"><td colSpan={6}>Hali promokodlar yo'q.</td></tr>
            ) : promos.map((p) => (
              <tr key={p.id}>
                <td><b>{p.code}</b></td>
                <td>−{p.percent}%</td>
                <td>{p.usedCount} marta</td>
                <td><span className={`status-pill ${p.active ? 'status-yetkazilgan' : 'status-bekor'}`}>{p.active ? 'Faol' : "O'chirilgan"}</span></td>
                <td>{new Date(p.createdAt).toLocaleDateString('uz-UZ')}</td>
                <td style={{ display: 'flex', gap: 6 }}>
                  <button className="mini-edit-btn" onClick={() => toggle(p)}>{p.active ? "O'chirish" : 'Yoqish'}</button>
                  <button className="mini-edit-btn" onClick={() => remove(p)}>Olib tashlash</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
