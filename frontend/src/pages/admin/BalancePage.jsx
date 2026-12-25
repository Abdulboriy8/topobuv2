import { useEffect, useState } from 'react';
import { listTopups, getReceipt, decideTopup } from '../../api.js';
import { fmt } from '../../data/products.js';

const LABEL = { pending: 'Kutilmoqda', approved: 'Tasdiqlangan', rejected: 'Rad etilgan' };
const CLS = { pending: 'status-yangi', approved: 'status-yetkazilgan', rejected: 'status-bekor' };

export default function BalancePage({ token, showToast, onChanged }) {
  const [list, setList] = useState(null);
  const [view, setView] = useState(null); // { topup, image }
  const [busy, setBusy] = useState(false);
  const load = () => listTopups(token).then((r) => setList(r.topups)).catch((e) => { setList([]); showToast(e.message); });
  useEffect(() => { load(); }, []);

  async function open(topup) {
    try { setView({ topup, image: (await getReceipt(token, topup.id)).image }); } catch (e) { showToast(e.message); }
  }
  async function decide(status) {
    const { topup } = view;
    setBusy(true);
    try {
      await decideTopup(token, topup.id, status);
      showToast(status === 'approved' ? `${fmt(topup.amount)} balansga qo'shildi.` : "So'rov rad etildi.");
      onChanged();
    } catch (e) { showToast(e.message); } finally { setBusy(false); setView(null); load(); }
  }

  return (
    <>
      <div className="admin-page-head"><h1>Balans so'rovlari ({list ? list.filter((x) => x.status === 'pending').length : '—'} ta yangi)</h1></div>
      <p style={{ color: 'var(--text-mute)', fontSize: 13, marginBottom: 18 }}>
        Tasdiqlashdan oldin pul kartangizga haqiqatan tushganini bank ilovasida tekshiring: chek rasmini soxtalashtirish oson.
      </p>
      <div className="admin-panel">
        <table className="admin-table">
          <thead><tr><th>Raqami</th><th>Mijoz</th><th>Summa</th><th>Holati</th><th>Sana</th><th>Amal</th></tr></thead>
          <tbody>
            {!list ? <tr className="admin-empty-row"><td colSpan={6}>Yuklanmoqda...</td></tr>
              : !list.length ? <tr className="admin-empty-row"><td colSpan={6}>Hali so'rov yo'q.</td></tr>
              : list.map((x) => (
                <tr key={x.id}>
                  <td>#{x.number}</td>
                  <td>{x.userName}<div style={{ fontSize: 11.5, color: 'var(--text-mute)' }}>{x.userEmail}</div></td>
                  <td><b>{fmt(x.amount)}</b></td>
                  <td><span className={`status-pill ${CLS[x.status]}`}>{LABEL[x.status]}</span></td>
                  <td>{new Date(x.createdAt).toLocaleString('uz-UZ')}</td>
                  <td><button className="mini-edit-btn" onClick={() => open(x)}>{x.status === 'pending' ? 'Tekshirish' : 'Chek'}</button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {view && (
        <div className="admin-modal-overlay" onClick={() => setView(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head"><h3>#{view.topup.number} · {fmt(view.topup.amount)}</h3><button className="admin-modal-close" onClick={() => setView(null)}>×</button></div>
            <img src={view.image} alt="To'lov cheki" style={{ display: 'block', maxWidth: '100%', maxHeight: '60vh', margin: '0 auto 16px', borderRadius: 10 }} />
            {view.topup.status === 'pending' && (
              <div className="admin-modal-actions">
                <button className="btn btn-outline" style={{ flex: 1 }} disabled={busy} onClick={() => decide('rejected')}>Rad etish</button>
                <button className="btn btn-primary" style={{ flex: 1 }} disabled={busy} onClick={() => decide('approved')}>Pul tushdi, tasdiqlash</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
