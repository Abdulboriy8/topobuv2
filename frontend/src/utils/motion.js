// Animatsiyalar (Web Animations API). Element hech qachon CSS bilan yashirilmaydi:
// animatsiya ishlamay qolsa ham, sahifa to'liq ko'rinadi.
const REVEAL = '.product-card,.section-head,.feature-item,.cat-item,.home-promo,.home-service-row>div,.home-newsletter,.news-card,.value-card,.video-grid>*,.faq-list>*';
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// <main> ichidagi kartalar ekranga birinchi marta kirganda birin-ketin suzib chiqadi.
export function watchReveal(root) {
  if (!root || calm() || !('IntersectionObserver' in window) || !root.animate) return () => {};
  const seen = new WeakSet();
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      e.target.animate(
        [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }],
        { duration: 520, delay: Math.min(i, 7) * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
      );
    });
  });
  const scan = () => root.querySelectorAll(REVEAL).forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
  scan();
  const mo = new MutationObserver(scan);
  mo.observe(root, { childList: true, subtree: true });
  return () => { mo.disconnect(); io.disconnect(); };
}

// Mahsulot rasmi savat belgisiga uchib boradi.
export function flyToCart(box) {
  const src = box?.querySelector(':scope > img') || box?.querySelector(':scope > svg');
  const target = document.querySelector('.header-cart-btn');
  if (!src || !target || calm() || !src.animate) return;
  const a = src.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const size = Math.min(180, a.width, a.height);
  const x = a.left + (a.width - size) / 2;
  const y = a.top + (a.height - size) / 2;
  const el = src.cloneNode(true);
  el.removeAttribute('class');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;object-fit:contain;padding:0;margin:0;z-index:600;pointer-events:none`;
  (document.querySelector('.tb-root') || document.body).appendChild(el); // ranglar .tb-root dagi o'zgaruvchilardan olinadi
  const dx = b.left + b.width / 2 - (x + size / 2);
  const dy = b.top + b.height / 2 - (y + size / 2);
  const done = () => el.remove();
  el.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 70}px) scale(.6) rotate(-12deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(8deg)`, opacity: 0.3 },
    ],
    { duration: 750, easing: 'cubic-bezier(.45,.05,.35,1)' }
  ).finished.then(done, done);
}
