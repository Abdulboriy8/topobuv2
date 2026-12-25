import { Icon } from '../icons.jsx';
import { CATEGORIES } from '../data/products.js';
import ProductCard from '../components/ProductCard.jsx';
import { ShoeArt, CAT_SHOE_TYPE } from '../shoeArt.jsx';
import { t } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';
import { fmt } from '../data/products.js';
import VideoCard from '../components/VideoCard.jsx';
import { useEffect, useState } from 'react';

const FOOTPRINTS = [
  { x: '6%', y: '70%', r: -18 },
  { x: '14%', y: '55%', r: 8 },
  { x: '21%', y: '42%', r: -14 },
  { x: '29%', y: '30%', r: 10 },
  { x: '36%', y: '20%', r: -16 },
];

const SEASON_CATS = { winter: ['ishchi'], spring: ['kundalik', 'sport'], summer: ['sandal'], autumn: ['ishchi', 'klassik'] };

export default function Home({ navigate, popularPicks, wish, onToggleWish, onAddToCart, onOpenDetail, lang, products, settings, recent, onClearRecent }) {
  const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];
  const seasonPicks = products.filter((p) => SEASON_CATS[season].includes(p.category) && p.stock > 0).sort((a, b) => (b.reviews || 0) - (a.reviews || 0)).slice(0, 4);
  const cards = (list) => <div className="grid-products">{list.map((p) => <ProductCard key={p.id} p={p} wished={wish.has(p.id)} onToggleWish={onToggleWish} onAddToCart={onAddToCart} onOpenDetail={onOpenDetail} lang={lang} />)}</div>;
  const [slide, setSlide] = useState(0);
  const slides = [
    { eyebrow: 'TOP OBUV • PREMIUM', title: 'Qadamlaringizga', accent: 'uslub qo‘shing', desc: 'Zamonaviy, qulay va sifatli oyoq kiyimlar — har bir qadam uchun.', image: '/images/hero-shoe.png', cta: 'Katalogni ko‘rish' },
    { eyebrow: 'YANGI KOLLEKSIYA', title: 'Har fasl uchun', accent: 'mukammal tanlov', desc: 'Sport, klassik va kundalik modellarning saralangan kolleksiyasi.', type: 'sandal', cta: 'Kolleksiyani ko‘rish' },
    { eyebrow: 'KLASSIK USLUB', title: 'Minimalizm va', accent: 'yuqori sifat', desc: 'Ofis va maxsus kunlar uchun nafis klassik modellar.', type: 'klassik', cta: 'Klassiklarni ko‘rish' },
  ];
  useEffect(() => { const id = setInterval(() => setSlide(v => (v + 1) % slides.length), 5000); return () => clearInterval(id); }, []);
  const active = slides[slide];
  return (
    <section>
      <div className="hero hero-modern">
        <div className="hero-glow"></div><div className="hero-noise"></div>
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">{active.eyebrow}</div>
            <h1>{active.title}<br /><span className="accent">{active.accent}</span></h1>
            <p>{active.desc}</p>
            <div className="hero-actions"><button className="btn btn-primary" onClick={() => navigate('products')}>{active.cta}</button><button className="btn btn-outline" onClick={() => navigate('quiz')}>{tx(lang, 'quiz_cta')}</button></div>
            <div className="hero-stats"><span><b>10K+</b> xaridor</span><span><b>4.9</b> reyting</span><span><b>24/7</b> yordam</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-orbit"></div><div className="hero-product-number">0{slide + 1}</div>
            {active.image ? <img src={active.image} alt="TopObuv" className="hero-shoe-art" /> : <ShoeArt type={active.type} style={{ width: '82%', height: 'auto' }} />}
            <div className="hero-badge"><div className="stars">★★★★★</div><div className="lbl">4.9 / 5 • mijozlar tanlovi</div></div>
          </div>
        </div>
        <div className="hero-controls"><button onClick={() => setSlide((slide - 1 + slides.length) % slides.length)}>‹</button>{slides.map((_, i) => <button key={i} className={i === slide ? 'active' : ''} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`}></button>)}<button onClick={() => setSlide((slide + 1) % slides.length)}>›</button></div>
      </div>

      <div className="features-bar home-features-top">
        <div className="features-row">
          <div className="feature-item"><div className="fi-icon">{Icon.award({ width: 22, height: 22 })}</div><div><h4>{t(lang, 'features.qualityT')}</h4><p>{t(lang, 'features.qualityD')}</p></div></div>
          <div className="feature-item"><div className="fi-icon">{Icon.truck({ width: 22, height: 22 })}</div><div><h4>{t(lang, 'features.deliveryT')}</h4><p>{t(lang, 'features.deliveryD')}</p></div></div>
          <div className="feature-item"><div className="fi-icon">{Icon.refresh({ width: 22, height: 22 })}</div><div><h4>{t(lang, 'features.returnsT')}</h4><p>{t(lang, 'features.returnsD')}</p></div></div>
          <div className="feature-item"><div className="fi-icon">{Icon.headset({ width: 22, height: 22 })}</div><div><h4>{t(lang, 'features.supportT')}</h4><p>{t(lang, 'features.supportD')}</p></div></div>
        </div>
      </div>

      <div className="cat-strip home-categories">
        <div className="cat-row">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="cat-item" onClick={() => navigate('products', { cat: c.id })}>
              <div className="cat-icon">{c.id === 'aksiya' ? Icon.award({ width: 24, height: 24 }) : <ShoeArt type={CAT_SHOE_TYPE[c.id]} style={{ width: '80%' }} />}</div>
              <span>{t(lang, `categories.${c.id}`)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="products-section home-popular">
        <div className="container">
          <div className="section-head">
            <div><div className="eyebrow">TOP TANLOV</div><h2>{t(lang, 'home.popularTitle')}</h2></div>
            <a className="view-all" onClick={() => navigate('products')}>{t(lang, 'home.viewAll')} {Icon.arrow({ width: 15, height: 15 })}</a>
          </div>
          <div className="grid-products">{popularPicks.map(p => <ProductCard key={p.id} p={p} wished={wish.has(p.id)} onToggleWish={onToggleWish} onAddToCart={onAddToCart} onOpenDetail={onOpenDetail} lang={lang} />)}</div>
        </div>
      </div>

      {seasonPicks.length > 1 && (
        <div className="products-section home-popular"><div className="container">
          <div className="section-head"><div><div className="eyebrow">{tx(lang, 'season_kicker')}</div><h2>{tx(lang, `season_${season}`)}</h2><p className="muted">{tx(lang, 'season_sub')}</p></div></div>
          {cards(seasonPicks)}
        </div></div>
      )}

      {settings.bundleEnabled && (
        <div className="container"><div className="b21">
          <span className="b21-big">2+1</span>
          <div><h2>{tx(lang, 'b21_title')}</h2><p>{tx(lang, 'b21_sub')}</p>
            <ol>{['b21_s1', 'b21_s2', 'b21_s3'].map((k) => <li key={k}>{tx(lang, k)}</li>)}</ol></div>
          <button className="btn btn-primary" onClick={() => navigate('products')}>{tx(lang, 'b21_cta')}</button>
        </div></div>
      )}

      {settings.videos?.length > 0 && (
        <div className="products-section home-popular"><div className="container">
          <div className="section-head"><div><h2>{tx(lang, 'vid_title')}</h2><p className="muted">{tx(lang, 'vid_sub')}</p></div><a className="view-all" onClick={() => navigate('videos')}>{tx(lang, 'all')} {Icon.arrow({ width: 15, height: 15 })}</a></div>
          <div className="video-grid">{settings.videos.slice(0, 4).map((v, i) => <VideoCard key={i} v={v} />)}</div>
        </div></div>
      )}

      {recent.length > 0 && (
        <div className="products-section home-popular"><div className="container">
          <div className="section-head"><div><h2>{tx(lang, 'recent_title')}</h2><p className="muted">{tx(lang, 'recent_sub')}</p></div><button className="btn btn-outline btn-sm" onClick={onClearRecent}>{tx(lang, 'recent_clear')}</button></div>
          {cards(recent)}
        </div></div>
      )}

      <div className="home-promo-wrap">
        <div className="home-promo promo-collection">
          <div className="promo-copy">
            <span className="promo-kicker">YANGI MAVSUM</span>
            <h3>2026 KOLLEKSIYASI</h3>
            <p>Eng so‘nggi modellar endi siz uchun!</p>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('products')}>KO‘RISH</button>
          </div>
          <div className="promo-shoe"><img src="/images/hero-shoe.png" alt="Yangi kolleksiya" /></div>
        </div>
        <div className="home-promo promo-sale">
          <div className="promo-copy">
            <span className="promo-kicker">CHEGIRMALAR</span>
            <h3>BARCHA MAHSULOTLARGA <strong>−20%</strong></h3>
            <p>Tanlangan mahsulotlarga maxsus chegirma.</p>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('products', { cat: 'aksiya' })}>AKSIYADAN FOYDALANISH</button>
          </div>
          <div className="promo-gift"><div className="gift-box"><span>TOP<br />OBUV</span></div></div>
        </div>
      </div>

      <div className="home-service-strip">
        <div className="home-service-row">
          <div><span className="service-icon">{Icon.truck({ width: 25, height: 25 })}</span><div><b>Bepul yetkazib berish</b><small>{fmt(settings.freeFrom)}dan yuqori buyurtmalar uchun</small></div></div>
          <div><span className="service-icon">{Icon.box({ width: 25, height: 25 })}</span><div><b>30 kunlik qaytarish</b><small>Mahsulotni 30 kun ichida qaytarishingiz mumkin</small></div></div>
          <div><span className="service-icon">{Icon.award({ width: 25, height: 25 })}</span><div><b>Xavfsiz to‘lov</b><small>Ma’lumotlaringiz to‘liq himoyalangan</small></div></div>
          <div><span className="service-icon">{Icon.headset({ width: 25, height: 25 })}</span><div><b>24/7 qo‘llab-quvvatlash</b><small>Savollaringizga tezkor javob beramiz</small></div></div>
        </div>
      </div>

      <div className="home-newsletter">
        <div className="newsletter-mark"><img src="/logo.jpg" alt="TopObuv" /></div>
        <div className="newsletter-copy"><h3>Yangiliklar va chegirmalardan xabardor bo‘ling!</h3><p>Maxsus takliflar, yangi mahsulotlar va aksiyalar faqat siz uchun.</p></div>
        <div className="newsletter-form"><input placeholder="Email manzilingizni kiriting" type="email" /><button className="btn btn-primary">OBUNA BO‘LISH</button></div>
      </div>
    </section>
  );
}
