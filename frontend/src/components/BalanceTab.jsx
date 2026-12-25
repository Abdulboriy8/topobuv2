import { useEffect, useState } from 'react';
import { getBalance, createTopup } from '../api.js';
import { fmt } from '../data/products.js';
import { tx } from '../i18n/extra.js';

// Chekni brauzerda 1400px gacha kichraytiradi — tez yuklanadi va server limitiga sig'adi.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
    img.src = url;
  });
}

export default function BalanceTab({ token, settings, onBalance, lang }) {
  const T = (k, v) => tx(lang, k, v);
  const [data, setData] = useState(null);
  const [amount, setAmount] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = () => getBalance(token).then((d) => { setData(d); onBalance(d.balance); }).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  const pending = data?.topups.some((x) => x.status === 'pending');
  useEffect(() => { // admin tasdiqlashini kuzatib turamiz
    if (!pending) return;
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, [pending]);

  async function submit(e) {
    e.preventDefault(); setError(''); setMsg('');
    const sum = Number(amount.replace(/\D/g, ''));
    if (sum < 10000) return setError(T('bal_e_sum'));
    if (!file) return setError(T('bal_e_file'));
    setBusy(true);
    try {
      const image = await shrink(file).catch(() => { throw new Error(T('ps_bad')); });
      await createTopup(token, { amount: sum, image });
      setAmount(''); setFile(null); setMsg(T('bal_sent'));
      await load();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  if (!data) return <div className="profile-empty">{error || '...'}</div>;
  const rows = [
    ...data.topups.filter((x) => x.status !== 'approved').map((x) => ({ id: x.id, at: x.createdAt, label: `${T('bal_topup')} #${x.number} · ${T(`bal_${x.status}`)}`, sum: fmt(x.amount), cls: 'wait' })),
    ...data.log.map((x) => ({ id: x.id, at: x.createdAt, label: `${T(`bal_r_${x.reason}`)} ${x.ref}`, sum: `${x.delta > 0 ? '+' : '−'}${fmt(Math.abs(x.delta))}`, cls: x.delta > 0 ? 'plus' : '' })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at));

  return (
    <div className="balance-tab">
      <div className="balance-card"><span>{T('bal_title')}</span><b>{fmt(data.balance)}</b><small>{T('bal_hint')}</small></div>
      {settings.transferCard ? (
        <form className="profile-card-box" onSubmit={submit}>
          <h3>{T('bal_topup')}</h3>
          <p className="muted">1. {T('bal_step1')}</p>
          <div className="transfer-card">
            <b>{settings.transferCard}</b><span>{settings.transferHolder}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => navigator.clipboard?.writeText(settings.transferCard.replace(/\s/g, '')).then(() => setMsg(T('bal_copied'))).catch(() => {})}>{T('bal_copy')}</button>
          </div>
          <p className="muted">2. {T('bal_step2')}</p>
          <div className="co-grid">
            <label>{T('bal_sum')}<input inputMode="numeric" value={amount} placeholder="100 000" onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 8).replace(/\B(?=(\d{3})+(?!\d))/g, ' '))} /></label>
            <label>{T('bal_receipt')}<input key={file ? 'f' : 'e'} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />{file && <small>✓ {file.name}</small>}</label>
          </div>
          {error && <div className="checkout-error" role="alert">{error}</div>}
          {msg && <div className="cart-note ok">{msg}</div>}
          <button className="btn btn-primary" disabled={busy}>{busy ? T('co_sending') : T('bal_send')}</button>
        </form>
      ) : <p className="muted">{T('bal_off')}</p>}
      <div className="profile-card-box">
        <h3>{T('bal_history')}</h3>
        {rows.length ? rows.map((r) => <div className={`balance-row ${r.cls}`} key={r.id}><small>{new Date(r.at).toLocaleString('ru-RU')}</small><span>{r.label}</span><b>{r.sum}</b></div>) : <p className="muted">{T('bal_empty')}</p>}
      </div>
    </div>
  );
}
