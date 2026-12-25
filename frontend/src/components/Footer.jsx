import { Icon } from '../icons.jsx';
import { CATEGORIES } from '../data/products.js';
import { t } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';

export default function Footer({ navigate, lang, settings }) {
  return (
    <footer className="site">
      <div className="footer-grid">
        <div className="footer-brand">
          <a className="brand" onClick={() => navigate('home')}>
            <div className="brand-mark"><img src="/logo.jpg" alt="TopObuv" /></div>
            <div className="brand-text">
              <div className="name">TOPOBUV UZBEKISTAN</div>
            </div>
          </a>
          <p>{t(lang, 'footer.tagline')}</p>
          <div className="footer-social">
            <a href={settings.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">{Icon.instagram({ width: 17, height: 17 })}</a>
            <a href={settings.telegram} target="_blank" rel="noopener noreferrer" aria-label="Telegram">{Icon.telegram({ width: 17, height: 17 })}</a>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">{Icon.facebook({ width: 17, height: 17 })}</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label="TikTok">{Icon.tiktok({ width: 17, height: 17 })}</a>
          </div>
        </div>
        <div className="footer-col">
          <h4>{t(lang, 'footer.productsTitle')}</h4>
          <ul>
            {CATEGORIES.filter((c) => c.id !== 'aksiya').map((c) => (
              <li key={c.id}>
                <a onClick={() => navigate('products', { cat: c.id })}>{t(lang, `categories.${c.id}`)}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="footer-col">
          <h4>{t(lang, 'footer.customerTitle')}</h4>
          <ul>
            <li><a onClick={() => navigate('quiz')}>{tx(lang, 'nav_quiz')}</a></li>
            <li><a onClick={() => navigate('track')}>{tx(lang, 'nav_track')}</a></li>
            <li><a onClick={() => navigate('videos')}>{tx(lang, 'nav_videos')}</a></li>
            <li><a onClick={() => navigate('news')}>{t(lang, 'nav.news')}</a></li>
            <li><a onClick={() => navigate('about')}>{t(lang, 'nav.about')}</a></li>
            <li><a onClick={() => navigate('faq')}>{t(lang, 'footer.delivery')}</a></li>
            <li><a onClick={() => navigate('faq')}>{t(lang, 'footer.payment')}</a></li>
            <li><a onClick={() => navigate('faq')}>{t(lang, 'footer.returns')}</a></li>
            <li><a onClick={() => navigate('faq')}>{t(lang, 'footer.faq')}</a></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>{t(lang, 'footer.contactTitle')}</h4>
          <div className="fc-item">{Icon.phone({ width: 15, height: 15 })}<span>{settings.phone}</span></div>{settings.phone2 && <div className="fc-item">{Icon.phone({ width: 15, height: 15 })}<span>{settings.phone2}</span></div>}
          <div className="fc-item">{Icon.pin({ width: 15, height: 15 })}<span>{settings.address}</span></div>
          <div className="fc-item">{Icon.mail({ width: 15, height: 15 })}<span>{settings.email}</span></div>
        </div>
      </div>
      <div className="footer-bottom">
        <p>{t(lang, 'footer.rights')}</p>
        <div className="footer-legal">
          <a>{t(lang, 'footer.terms')}</a>
          <a>{t(lang, 'footer.privacy')}</a>
        </div>
      </div>
    </footer>
  );
}
