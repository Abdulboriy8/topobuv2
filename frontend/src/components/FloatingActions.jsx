import { useEffect, useState } from 'react';
import { Icon } from '../icons.jsx';
import { tx } from '../i18n/extra.js';

// Sahifa tepasidagi scroll chizig'i + o'ng pastdagi Telegram / qo'ng'iroq / yuqoriga tugmalari.
export default function FloatingActions({ settings, lang }) {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? (h.scrollTop / max) * 100 : 0);
      setShowTop(h.scrollTop > 600);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const tel = String(settings?.phone || '').replace(/[^\d+]/g, '');
  return (
    <>
      <div className="scroll-progress" style={{ width: `${progress}%` }} />
      <div className="float-actions">
        {settings?.telegram && (
          <a className="float-btn tg" href={settings.telegram} target="_blank" rel="noopener noreferrer" aria-label={tx(lang, 'write_tg')} title={tx(lang, 'write_tg')}>
            {Icon.telegram({ width: 20, height: 20 })}
          </a>
        )}
        {tel && (
          <a className="float-btn call" href={`tel:${tel}`} aria-label={tx(lang, 'call')} title={tx(lang, 'call')}>
            {Icon.phone({ width: 19, height: 19 })}
          </a>
        )}
        <button className={`float-btn top ${showTop ? 'show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={tx(lang, 'back_top')} title={tx(lang, 'back_top')}>↑</button>
      </div>
    </>
  );
}
