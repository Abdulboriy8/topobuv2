import { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { SIZES } from '../data/products.js';
import { tx } from '../i18n/extra.js';

const USE_CAT = { sport: 'sport', daily: 'kundalik', work: 'ishchi', office: 'klassik', summer: 'sandal' };
const STYLE_CATS = { sport: ['sport'], casual: ['kundalik', 'sandal'], classic: ['klassik'], any: [] };
const BUDGET = { b1: [0, 300000], b2: [300000, 600000], b3: [600000, Infinity], any: [0, Infinity] };

export default function Quiz({ products, wish, onToggleWish, onAddToCart, onOpenDetail, navigate, lang }) {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState({});

  const QUESTIONS = [
    { key: 'use', title: tx(lang, 'q_use'), options: Object.keys(USE_CAT).map((k) => ({ v: k, l: tx(lang, `q_use_${k}`) })) },
    { key: 'style', title: tx(lang, 'q_style'), options: Object.keys(STYLE_CATS).map((k) => ({ v: k, l: tx(lang, `q_style_${k}`) })) },
    { key: 'size', title: tx(lang, 'q_size'), options: [...SIZES.map((s) => ({ v: s, l: String(s) })), { v: 'any', l: tx(lang, 'q_size_any') }], compact: true },
    { key: 'budget', title: tx(lang, 'q_budget'), options: ['b1', 'b2', 'b3', 'any'].map((k) => ({ v: k, l: tx(lang, k === 'any' ? 'q_b_any' : `q_${k}`) })) },
  ];
  const done = step >= QUESTIONS.length;

  const results = useMemo(() => {
    if (!done) return [];
    const [lo, hi] = BUDGET[ans.budget] || BUDGET.any;
    const scored = products
      .filter((p) => p.stock > 0)
      .map((p) => {
        let s = 0;
        if (p.category === USE_CAT[ans.use]) s += 5;
        if ((STYLE_CATS[ans.style] || []).includes(p.category)) s += 3;
        if (ans.size !== 'any' && (p.sizes || []).includes(ans.size)) s += 2;
        else if (ans.size !== 'any' && (p.sizes || []).length) s -= 4;
        if (p.price >= lo && p.price < hi) s += 3; else s -= 3;
        s += (p.rating || 0) / 5;
        return { p, s };
      })
      .filter((x) => x.s >= 6)
      .sort((a, b) => b.s - a.s)
      .slice(0, 8)
      .map((x) => x.p);
    return scored;
  }, [done, ans, products]);

  const fallback = useMemo(() => [...products].filter((p) => p.stock > 0).sort((a, b) => (b.reviews || 0) - (a.reviews || 0)).slice(0, 4), [products]);

  function pick(v) {
    setAns((a) => ({ ...a, [QUESTIONS[step].key]: v }));
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="page-wrap">
      <div className="page-head-x">
        <div className="eyebrow">{tx(lang, 'nav_quiz')}</div>
        <h1>{tx(lang, 'quiz_title')}</h1>
        <p>{tx(lang, 'quiz_sub')}</p>
      </div>

      {!done ? (
        <div className="quiz-box reveal">
          <div className="quiz-progress"><span style={{ width: `${(step / QUESTIONS.length) * 100}%` }} /></div>
          <div className="quiz-step">{tx(lang, 'quiz_step', { a: step + 1, b: QUESTIONS.length })}</div>
          <h2>{QUESTIONS[step].title}</h2>
          <div className={`quiz-options ${QUESTIONS[step].compact ? 'compact' : ''}`}>
            {QUESTIONS[step].options.map((o) => (
              <button key={o.v} className="quiz-opt" onClick={() => pick(o.v)}>{o.l}</button>
            ))}
          </div>
          {step > 0 && <button className="btn btn-outline btn-sm" onClick={() => setStep((s) => s - 1)}>← {tx(lang, 'quiz_back')}</button>}
        </div>
      ) : (
        <>
          <div className="section-head" style={{ marginTop: 10 }}>
            <div><h2>{results.length ? tx(lang, 'quiz_result') : tx(lang, 'quiz_none')}</h2></div>
            <button className="btn btn-outline btn-sm" onClick={() => { setAns({}); setStep(0); }}>{tx(lang, 'quiz_restart')}</button>
          </div>
          <div className="grid-products">
            {(results.length ? results : fallback).map((p) => (
              <ProductCard key={p.id} p={p} wished={wish.has(p.id)} onToggleWish={onToggleWish} onAddToCart={onAddToCart} onOpenDetail={onOpenDetail} lang={lang} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
