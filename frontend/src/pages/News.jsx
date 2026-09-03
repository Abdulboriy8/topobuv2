import { Icon } from '../icons.jsx';
import { NEWS } from '../data/products.js';
import { t } from '../i18n/translations.js';

const NEWS_ICONS = { '🆕': 'award', '🏷️': 'refresh', '🚚': 'truck' };

export default function News({ navigate, lang }) {
  return (
    <section>
      <div className="news-wrap">
        <div className="breadcrumb">
          <a onClick={() => navigate('home')}>{t(lang, 'nav.home')}</a> / <span className="cur">{t(lang, 'nav.news')}</span>
        </div>
        <div className="section-head"><h2>{t(lang, 'news.title')}</h2></div>
        <div className="news-grid">
          {NEWS.map((n, i) => (
            <div className="news-card" key={i}>
              <div className="news-media">{Icon[NEWS_ICONS[n.emoji] || 'award']({ width: 46, height: 46 })}</div>
              <div className="news-body">
                <div className="news-date">{n.date}</div>
                <h3>{n.title}</h3>
                <p>{n.body}</p>
                <a className="news-link">{t(lang, 'news.readMore')} {Icon.arrow({ width: 13, height: 13 })}</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
