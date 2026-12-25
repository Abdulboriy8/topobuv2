import { useEffect, useRef, useState } from 'react';
import { aiChat, resolveImageUrl } from '../api.js';
import { fmt } from '../data/products.js';
import { productName } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';
import { Icon } from '../icons.jsx';

const KEY = 'tb-ai-chat';

export default function AiChat({ products, onOpenDetail, lang }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState(() => { try { return JSON.parse(sessionStorage.getItem(KEY)) || []; } catch { return []; } });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch {} }, [msgs]);
  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs, busy, open]);

  async function send(text) {
    const q = String(text || '').trim();
    if (!q || busy) return;
    const next = [...msgs, { role: 'user', content: q }];
    setMsgs(next); setInput(''); setBusy(true);
    try {
      const r = await aiChat(next.filter((m) => !m.error).map(({ role, content }) => ({ role, content })), lang);
      setMsgs((m) => [...m, { role: 'assistant', content: r.refused ? tx(lang, 'ai_refused') : r.reply, ids: r.productIds || [] }]);
    } catch (e) {
      const key = e.status === 429 ? 'ai_many' : e.status === 503 ? 'ai_off' : 'ai_err';
      setMsgs((m) => [...m, { role: 'assistant', content: tx(lang, key), error: true }]);
    } finally { setBusy(false); }
  }

  const find = (id) => products.find((p) => p.id === id);

  return (
    <>
      <button className={`ai-fab ${open ? 'hide' : ''}`} onClick={() => setOpen(true)} aria-label={tx(lang, 'ai_btn')}>
        <span className="ai-spark">✦</span><span className="ai-fab-label">{tx(lang, 'ai_btn')}</span>
      </button>
      {open && (
        <div className="ai-panel" role="dialog" aria-label={tx(lang, 'ai_title')}>
          <div className="ai-head">
            <div><b>✦ {tx(lang, 'ai_title')}</b><small>{tx(lang, 'ai_sub')}</small></div>
            <div style={{ display: 'flex', gap: 6 }}>
              {msgs.length > 0 && <button className="ai-mini" onClick={() => setMsgs([])}>{tx(lang, 'ai_clear')}</button>}
              <button className="ai-mini" onClick={() => setOpen(false)} aria-label="Yopish">{Icon.close({ width: 16, height: 16 })}</button>
            </div>
          </div>
          <div className="ai-body" ref={bodyRef}>
            <div className="ai-msg bot">{tx(lang, 'ai_hello')}</div>
            {msgs.length === 0 && (
              <div className="ai-suggest">
                {['ai_s1', 'ai_s2', 'ai_s3'].map((k) => <button key={k} onClick={() => send(tx(lang, k))}>{tx(lang, k)}</button>)}
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i}>
                <div className={`ai-msg ${m.role === 'user' ? 'me' : 'bot'} ${m.error ? 'err' : ''}`}>{m.content}</div>
                {m.ids?.length > 0 && (
                  <div className="ai-products">
                    {m.ids.map(find).filter(Boolean).map((p) => (
                      <button key={p.id} className="ai-prod" onClick={() => onOpenDetail(p)}>
                        {p.imageUrl ? <img src={resolveImageUrl(p.imageUrl)} alt="" /> : <span className="ai-prod-ph">👟</span>}
                        <span><b>{productName(p, lang)}</b><small>{fmt(p.price)}</small></span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <div className="ai-msg bot typing"><i /><i /><i /></div>}
          </div>
          <form className="ai-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={tx(lang, 'ai_ph')} maxLength={600} />
            <button className="btn btn-primary btn-sm" disabled={busy || !input.trim()}>{tx(lang, 'ai_send')}</button>
          </form>
          <div className="ai-note">{tx(lang, 'ai_note')}</div>
        </div>
      )}
    </>
  );
}
