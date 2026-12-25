import { useEffect, useState } from 'react';
import { listReviews, addReview } from '../api.js';
import { tx } from '../i18n/extra.js';

export default function Reviews({ productId, user, navigate, onChanged, lang }) {
  const [list, setList] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    setList(null); setRating(0); setText(''); setMsg('');
    listReviews(productId).then((r) => live && setList(r.reviews)).catch(() => live && setList([]));
    return () => { live = false; };
  }, [productId]);

  async function submit(e) {
    e.preventDefault();
    if (!rating) return setMsg(tx(lang, 'rv_pick'));
    setBusy(true);
    try {
      await addReview(localStorage.getItem('tb-token'), productId, { rating, text });
      setList((await listReviews(productId)).reviews);
      setText(''); setMsg(tx(lang, 'rv_thanks'));
      onChanged();
    } catch (err) { setMsg(err.message); } finally { setBusy(false); }
  }

  return (
    <div className="reviews">
      <h3>{tx(lang, 'rv_title')}{list?.length > 0 && ` (${list.length})`}</h3>
      {user ? (
        <form onSubmit={submit}>
          <div className="rv-stars">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} className={n <= rating ? 'on' : ''} onClick={() => { setRating(n); setMsg(''); }} aria-label={`${n} / 5`}>★</button>)}</div>
          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder={tx(lang, 'rv_ph')} />
          <button className="btn btn-outline btn-sm" disabled={busy}>{tx(lang, 'rv_send')}</button>
          {msg && <span className="rv-msg">{msg}</span>}
        </form>
      ) : (
        <button className="btn btn-outline btn-sm" onClick={() => navigate('signin')}>{tx(lang, 'rv_login')}</button>
      )}
      {list?.length === 0 && <p className="muted">{tx(lang, 'rv_none')}</p>}
      {list?.map((r) => (
        <div className="rv" key={r.id}>
          <div><b>{r.userName}</b>{r.verified && <em>✓ {tx(lang, 'rv_verified')}</em>}<span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span><small>{new Date(r.createdAt).toLocaleDateString('ru-RU')}</small></div>
          {r.text && <p>{r.text}</p>}
        </div>
      ))}
    </div>
  );
}
