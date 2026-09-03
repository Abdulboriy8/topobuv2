import { Icon } from '../../icons.jsx';
import { NEWS } from '../../data/products.js';

const NEWS_ICONS = { '🆕': 'award', '🏷️': 'refresh', '🚚': 'truck' };

export default function NewsPage() {
  return (
    <>
      <div className="admin-page-head">
        <h1>Yangiliklar ({NEWS.length})</h1>
      </div>
      <p style={{ color: 'var(--text-mute)', fontSize: 13, marginBottom: 18 }}>
        Bu yangiliklar hozircha saytda statik ko'rsatiladi. Yangi maqola qo'shish/tahrirlash imkoniyati
        keyingi bosqichda backend'ga ulanadi.
      </p>

      <div className="news-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {NEWS.map((n, i) => (
          <div className="admin-panel" key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--gold-bright)' }}>
              {Icon[NEWS_ICONS[n.emoji] || 'award']({ width: 22, height: 22 })}
              <span style={{ fontSize: 11.5, fontWeight: 600, textTransform: 'uppercase' }}>{n.date}</span>
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 8 }}>{n.title}</div>
            <p style={{ fontSize: 12.5, color: 'var(--text-mute)', lineHeight: 1.6 }}>{n.body}</p>
          </div>
        ))}
      </div>
    </>
  );
}
