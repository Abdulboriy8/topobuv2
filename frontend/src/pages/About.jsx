import { Icon } from '../icons.jsx';
import { t } from '../i18n/translations.js';

export default function About({ lang }) {
  return (
    <section>
      <div className="about-hero">
        <div className="about-grid">
          <div>
            <div className="eyebrow">{t(lang, 'about.eyebrow')}</div>
            <h1>{t(lang, 'about.title')}</h1>
            <p>{t(lang, 'about.desc')}</p>
            <div className="about-pillars">
              <div className="pillar">
                <div className="pi">{Icon.award({ width: 20, height: 20 })}</div>
                <h4>{t(lang, 'about.p1T')}</h4>
                <p>{t(lang, 'about.p1D')}</p>
              </div>
              <div className="pillar">
                <div className="pi">{Icon.user({ width: 20, height: 20 })}</div>
                <h4>{t(lang, 'about.p2T')}</h4>
                <p>{t(lang, 'about.p2D')}</p>
              </div>
              <div className="pillar">
                <div className="pi">{Icon.shield({ width: 20, height: 20 })}</div>
                <h4>{t(lang, 'about.p3T')}</h4>
                <p>{t(lang, 'about.p3D')}</p>
              </div>
            </div>
          </div>
          <div className="about-media">
            <svg viewBox="0 0 200 160" className="store-art" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="storeBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3a2c1c" /><stop offset="100%" stopColor="#181209" />
                </linearGradient>
              </defs>
              <rect x="20" y="60" width="160" height="90" rx="4" fill="url(#storeBody)" stroke="#4a3a24" strokeWidth="1.5" />
              <path d="M14 60l16-34h140l16 34z" fill="#0e0b08" stroke="#cf9f4c" strokeWidth="2" />
              <rect x="40" y="80" width="34" height="70" fill="#0e0b08" stroke="#8a6f38" strokeWidth="1.2" />
              <rect x="126" y="80" width="34" height="70" fill="#0e0b08" stroke="#8a6f38" strokeWidth="1.2" />
              <rect x="86" y="100" width="28" height="50" fill="#1c140c" stroke="#e6b95c" strokeWidth="1.5" />
              <circle cx="100" cy="125" r="2.4" fill="#e6b95c" />
              <path d="M20 60h160" stroke="#cf9f4c" strokeWidth="2" />
              <text x="100" y="50" textAnchor="middle" fill="#e6b95c" fontSize="13" fontFamily="Oswald, sans-serif" fontWeight="700" letterSpacing="1">TOP OBUV</text>
            </svg>
          </div>
        </div>
      </div>

      <div className="stats-bar">
        <div className="stats-row">
          <div className="stat-item"><div className="num">500+</div><div className="lbl">{t(lang, 'about.statsProducts')}</div></div>
          <div className="stat-item"><div className="num">1000+</div><div className="lbl">{t(lang, 'about.statsCustomers')}</div></div>
          <div className="stat-item"><div className="num">50 000+</div><div className="lbl">{t(lang, 'about.statsSold')}</div></div>
          <div className="stat-item"><div className="num">2+</div><div className="lbl">{t(lang, 'about.statsYears')}</div></div>
        </div>
      </div>

      <div className="values-section">
        <div className="section-head"><h2>{t(lang, 'about.valuesTitle')}</h2></div>
        <div className="values-grid">
          <div className="value-card">
            <div className="vi">{Icon.shield({ width: 19, height: 19 })}</div>
            <h4>{t(lang, 'about.v1T')}</h4>
            <p>{t(lang, 'about.v1D')}</p>
          </div>
          <div className="value-card">
            <div className="vi">{Icon.user({ width: 19, height: 19 })}</div>
            <h4>{t(lang, 'about.v2T')}</h4>
            <p>{t(lang, 'about.v2D')}</p>
          </div>
          <div className="value-card">
            <div className="vi">{Icon.truck({ width: 19, height: 19 })}</div>
            <h4>{t(lang, 'about.v3T')}</h4>
            <p>{t(lang, 'about.v3D')}</p>
          </div>
          <div className="value-card">
            <div className="vi">{Icon.headset({ width: 19, height: 19 })}</div>
            <h4>{t(lang, 'about.v4T')}</h4>
            <p>{t(lang, 'about.v4D')}</p>
          </div>
        </div>
      </div>

      <div className="team-section">
        <div className="section-head"><h2>{t(lang, 'about.teamTitle')}</h2></div>
        <div className="team-grid">
          <div className="team-card"><div className="team-photo">{Icon.user({ width: 44, height: 44 })}</div><div className="team-info"><h4>Bahrom T.</h4><span>Founder & CEO</span></div></div>
          <div className="team-card"><div className="team-photo">{Icon.user({ width: 44, height: 44 })}</div><div className="team-info"><h4>Oybek R.</h4><span>Sales Lead</span></div></div>
          <div className="team-card"><div className="team-photo">{Icon.user({ width: 44, height: 44 })}</div><div className="team-info"><h4>Javohir M.</h4><span>Marketing</span></div></div>
          <div className="team-card"><div className="team-photo">{Icon.user({ width: 44, height: 44 })}</div><div className="team-info"><h4>Islom K.</h4><span>Logistics</span></div></div>
        </div>
      </div>
    </section>
  );
}
