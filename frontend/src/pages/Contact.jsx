import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { t } from '../i18n/translations.js';
import { tx } from '../i18n/extra.js';

export default function Contact({ navigate, lang, settings }) {
  const [formSent, setFormSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setFormSent(true);
    e.target.reset();
    setTimeout(() => setFormSent(false), 4000);
  }

  return (
    <section>
      <div className="contact-wrap">
        <div className="breadcrumb">
          <a onClick={() => navigate('home')}>{t(lang, 'nav.home')}</a> / <span className="cur">{t(lang, 'nav.contact')}</span>
        </div>
        <div className="contact-grid">
          <div className="contact-info">
            <h1>{t(lang, 'contact.title')}</h1>
            <p>{t(lang, 'contact.desc')}</p>
            <div className="contact-item">
              <div className="ci">{Icon.phone({ width: 18, height: 18 })}</div>
              <div><h4>{t(lang, 'contact.phone')}</h4><p>{[settings.phone, settings.phone2].filter(Boolean).map((p) => <a key={p} href={`tel:${p.replace(/[^\d+]/g, '')}`} style={{ display: 'block' }}>{p}</a>)}</p></div>
            </div>
            <div className="contact-item">
              <div className="ci">{Icon.mail({ width: 18, height: 18 })}</div>
              <div><h4>{t(lang, 'contact.email')}</h4><p>{settings.email}</p></div>
            </div>
            <div className="contact-item">
              <div className="ci">{Icon.pin({ width: 18, height: 18 })}</div>
              <div><h4>{t(lang, 'contact.address')}</h4><p>{settings.address}</p></div>
            </div>
            {settings.address && <iframe className="contact-map" src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`} title={settings.address} loading="lazy" />}
            <a className="view-all" onClick={() => navigate('faq')}>{tx(lang, 'faq_link')}</a>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="field"><label>{t(lang, 'contact.name')}</label><input type="text" required placeholder={t(lang, 'contact.namePh')} /></div>
              <div className="field"><label>{t(lang, 'contact.phoneField')}</label><input type="tel" required placeholder={t(lang, 'contact.phonePh')} /></div>
            </div>
            <div className="field"><label>{t(lang, 'contact.emailField')}</label><input type="email" required placeholder={t(lang, 'contact.emailPh')} /></div>
            <div className="field"><label>{t(lang, 'contact.message')}</label><textarea required placeholder={t(lang, 'contact.messagePh')}></textarea></div>
            <button type="submit" className="btn btn-primary btn-block">{t(lang, 'contact.submit')}</button>
            <div className={`form-status ${formSent ? 'show' : ''}`}>{t(lang, 'contact.success')}</div>
          </form>
        </div>
      </div>
    </section>
  );
}
