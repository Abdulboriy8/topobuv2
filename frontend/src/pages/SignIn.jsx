import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { t } from '../i18n/translations.js';
import { signIn, googleSignIn } from '../api.js';

export default function SignIn({ navigate, lang, onAuthenticated }) {
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !password) {
      setError('Iltimos, email va parolni kiriting.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { token, user } = await signIn({ email, password });
      onAuthenticated({ token, user }, `Xush kelibsiz, ${user.firstName}!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(''); setGoogleLoading(true);
    try {
      const clientId=(import.meta.env.VITE_GOOGLE_CLIENT_ID || '613289519277-secfc72t8ds0fm9cgs2q3tmd7296sinb.apps.googleusercontent.com'); if(!clientId) throw new Error('Google kirish uchun VITE_GOOGLE_CLIENT_ID sozlanishi kerak.');
      if(!window.google?.accounts?.oauth2){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://accounts.google.com/gsi/client';sc.onload=resolve;sc.onerror=()=>reject(new Error('Google xizmatini yuklab bo‘lmadi.'));document.head.appendChild(sc);});}
      const accessToken=await new Promise((resolve,reject)=>{let done=false;const finish=(v,e)=>{if(done)return;done=true;e?reject(e):resolve(v)};const client=window.google.accounts.oauth2.initTokenClient({client_id:clientId,scope:'openid email profile',callback:r=>r.error?finish(null,new Error('Google kirish bekor qilindi.')):finish(r.access_token),error_callback:()=>finish(null,new Error('Google oynasi ochilmadi. Brauzer popup blokerini tekshiring.'))});client.requestAccessToken();});
      const {token,user}=await googleSignIn({accessToken}); onAuthenticated({token,user},`Google orqali xush kelibsiz, ${user.firstName}!`);
    }catch(err){setError(err.message||'Google orqali kirishda xatolik.')}finally{setGoogleLoading(false)}
  }

  return (
    <section className="auth-wrap">
      <div className="auth-grid">
        <div className="auth-card-col">
          <div className="breadcrumb">
            <span className="cur">{t(lang, 'auth.signinTitle')}</span>
          </div>
          <h1>{t(lang, 'auth.signinTitle')}</h1>
          <p className="auth-sub">{t(lang, 'auth.signinSub')}</p>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>{t(lang, 'auth.email')}</label>
              <div className="field-icon">
                {Icon.mail({})}
                <input type="email" required placeholder={t(lang, 'auth.emailPh')} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>{t(lang, 'auth.password')}</label>
              <div className="field-icon">
                {Icon.lock({})}
                <input type={showPass ? 'text' : 'password'} required placeholder={t(lang, 'auth.passwordPh')} value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="eye-toggle" onClick={() => setShowPass((v) => !v)} aria-label="toggle">
                  {showPass ? Icon.eyeOff({}) : Icon.eye({})}
                </button>
              </div>
            </div>

            {error && <div style={{ color: 'var(--danger)', fontSize: 12.5, marginBottom: 14 }}>{error}</div>}

            <div className="remember-row">
              <label className="rem-check">
                <input type="checkbox" defaultChecked /> {t(lang, 'auth.remember')}
              </label>
              <a>{t(lang, 'auth.forgot')}</a>
            </div>

            <button type="button" className="google-btn" onClick={handleGoogle} disabled={googleLoading}>{Icon.google({ width: 18, height: 18 })} {googleLoading ? 'Google orqali kirilmoqda...' : 'Google orqali kirish'}</button>
            <div className="auth-divider"><span>yoki</span></div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? '...' : t(lang, 'auth.signinBtn')} {!loading && Icon.arrow({ width: 16, height: 16 })}
            </button>

            <div className="auth-switch">
              {t(lang, 'auth.noAccount')} <a onClick={() => navigate('signup')}>{t(lang, 'auth.signupLink')}</a>
            </div>
          </form>

          <p style={{ fontSize: 11.5, color: 'var(--text-mute)', marginTop: 18, lineHeight: 1.6 }}>
            Bu forma haqiqiy backend serveriga ({import.meta.env.VITE_API_URL || 'http://localhost:4000'}) ulanadi.
            Server ishlamayotgan bo'lsa, xatolik xabari shu yerda ko'rinadi.
          </p>
        </div>

        <div className="auth-visual">
          <img src="/logo.jpg" alt="TopObuv" className="auth-visual-logo" />
        </div>
      </div>

      <div className="features-bar">
        <div className="features-row">
          <div className="feature-item"><div className="fi-icon">{Icon.truck({ width: 20, height: 20 })}</div><div><h4>{t(lang, 'features.deliveryT')}</h4><p>{t(lang, 'features.deliveryD')}</p></div></div>
          <div className="feature-item"><div className="fi-icon">{Icon.refresh({ width: 20, height: 20 })}</div><div><h4>{t(lang, 'features.returnsT')}</h4><p>{t(lang, 'features.returnsD')}</p></div></div>
          <div className="feature-item"><div className="fi-icon">{Icon.headset({ width: 20, height: 20 })}</div><div><h4>{t(lang, 'features.supportT')}</h4><p>{t(lang, 'features.supportD')}</p></div></div>
        </div>
      </div>
    </section>
  );
}
