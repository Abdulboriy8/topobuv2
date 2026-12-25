import { useState } from 'react';
import { tx } from '../i18n/extra.js';

export default function Faq({ navigate, lang }) {
  const [open, setOpen] = useState(0);
  const items = tx(lang, 'faqs');
  return (
    <div className="page-wrap">
      <div className="page-head-x">
        <div className="eyebrow">FAQ</div>
        <h1>{tx(lang, 'faq_title')}</h1>
        <p>{tx(lang, 'faq_sub')}</p>
      </div>
      <div className="faq-list">
        {items.map(([q, a], i) => (
          <div key={i} className={`faq-item reveal ${open === i ? 'open' : ''}`}>
            <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <span>{q}</span><b>{open === i ? '−' : '+'}</b>
            </button>
            <div className="faq-a"><div><p>{a}</p></div></div>
          </div>
        ))}
      </div>
      <div className="faq-cta reveal">
        <div><h3>{tx(lang, 'faq_more')}</h3><p>{tx(lang, 'faq_more_t')}</p></div>
        <button className="btn btn-primary" onClick={() => navigate('contact')}>{tx(lang, 'contact_title')}</button>
      </div>
    </div>
  );
}
