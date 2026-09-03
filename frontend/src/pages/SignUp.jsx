import { useState } from 'react';
import { Icon } from '../icons.jsx';
import { t } from '../i18n/translations.js';
import { signUp, googleSignIn } from '../api.js';

export default function SignUp({ navigate, lang, onAuthenticated }) {
  const [showPass, setShowPass] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogle() {
    setError(''); setGoogleLoading(true);
    try {
      const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '613289519277-secfc72t8ds0fm9cgs2q3tmd7296sinb.apps.googleusercontent.com');
      if (!clientId) throw new Error('Google kirish uchun VITE_GOOGLE_CLIENT_ID sozlanishi kerak.');
      if (!window.google?.accounts?.oauth2) { await new Promise((resolve,reject)=>{ const sc=document.createElement('script'); sc.src='https://accounts.google.com/gsi/client'; sc.onload=resolve; sc.onerror=()=>reject(new Error('Google xizmatini yuklab bo‘lmadi.')); document.head.appendChild(sc); }); }
      const accessToken = await new Promise((resolve,reject)=>{ let done=false; const finish=(v,e)=>{if(done)return;done=true;e?reject(e):resolve(v)}; const client=window.google.accounts.oauth2.initTokenClient({client_id:clientId,scope:'openid email profile',callback:r=>r.error?finish(null,new Error('Google kirish bekor qilindi.')):finish(r.access_token),error_callback:()=>finish(null,new Error('Google oynasi ochilmadi. Brauzer popup blokerini tekshiring.'))}); client.requestAccessToken(); });
      const {token,user}=await googleSignIn({accessToken}); onAuthenticated({token,user},`Google orqali xush kelibsiz, ${user.firstName}!`);
    } catch(err){setError(err.message||'Google orqali kirishda xatolik.')} finally{setGoogleLoading(false)}
  }

  function handlePhoneChange(e){
    let d=e.target.value.replace(/\D/g,''); if(d.startsWith('998')) d=d.slice(3); d=d.slice(0,9); let v='+998'; if(d)v+=' '+d.slice(0,2); if(d.length>2)v+=' '+d.slice(2,5); if(d.length>5)v+=' '+d.slice(5,7); if(d.length>7)v+=' '+d.slice(7,9); setPhone(v);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!firstName || !lastName || !email || !phone || !password) {
      setError("Iltimos, barcha maydonlarni to'ldiring.");
      return;
    }
    if (password !== password2) {
      setError('Parollar mos kelmadi.');
      return;
    }
    if (password.length < 6) {
      setError("Parol kamida 6 belgidan iborat bo'lishi kerak.");
      return;
    }
    if (!agree) {
      setError('Davom etish uchun shartlarga rozilik bildiring.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { token, user } = await signUp({ firstName, lastName, email, phone, password });
      onAuthenticated({ token, user }, `Hisobingiz yaratildi. Xush kelibsiz, ${user.firstName}!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-grid">
        <div className="auth-card-col">
          <div className="breadcrumb">
            <span className="cur">{t(lang, 'auth.signupTitle')}</span>
          </div>
          <h1>{t(lang, 'auth.signupTitle')}</h1>
          <p className="auth-sub">{t(lang, 'auth.signupSub')}</p>

          <form onSubmit={handleSubmit}>
            <div className="auth-row-2">
              <div className="field">
                <label>{t(lang, 'auth.firstName')}</label>
                <div className="field-icon">
                  {Icon.user({})}
                  <input type="text" required placeholder={t(lang, 'auth.firstNamePh')} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>{t(lang, 'auth.lastName')}</label>
                <div className="field-icon">
                  {Icon.user({})}
                  <input type="text" required placeholder={t(lang, 'auth.lastNamePh')} value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>
            </div>

            <div className="field">
              <label>{t(lang, 'auth.email')}</label>
              <div className="field-icon">
                {Icon.mail({})}
                <input type="email" required placeholder={t(lang, 'auth.emailPh')} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label>{t(lang, 'auth.phone')}</label>
              <div className="field-icon">
                {Icon.phone({})}
                <div className="phone-input"><span>+998</span><input type="tel" required placeholder="90 123 45 67" value={phone.replace(/^\+998\s?/,'')} onChange={handlePhoneChange} inputMode="tel" /></div>
              </div>
            </div>

            <div className="field">
              <label>{t(lang, 'auth.password')}</label>
              <div className="field-icon">
                {Icon.lock({})}
                <input type={showPass ? 'text' : 'password'} required placeholder={t(lang, 'auth.passwordPh1')} value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="eye-toggle" onClick={() => setShowPass((v) => !v)} aria-label="toggle">
                  {showPass ? Icon.eyeOff({}) : Icon.eye({})}
                </button>
              </div>
            </div>

            <div className="field">
              <label>{t(lang, 'auth.password2')}</label>
              <div className="field-icon">
                {Icon.lock({})}
                <input type={showPass2 ? 'text' : 'password'} required placeholder={t(lang, 'auth.passwordPh2')} value={password2} onChange={(e) => setPassword2(e.target.value)} />
                <button type="button" className="eye-toggle" onClick={() => setShowPass2((v) => !v)} aria-label="toggle">
                  {showPass2 ? Icon.eyeOff({}) : Icon.eye({})}
                </button>
              </div>
            </div>

            <label className="auth-check">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                {t(lang, 'auth.agreePre')} <a>{t(lang, 'auth.agreeTerms')}</a> {t(lang, 'auth.agreeAnd')} <a>{t(lang, 'auth.agreePrivacy')}</a> {t(lang, 'auth.agreePost')}
              </span>
            </label>

            {error && <div style={{ color: 'var(--danger)', fontSize: 12.5, margin: '-8px 0 16px' }}>{error}</div>}

            <button type="button" className="google-btn" onClick={handleGoogle} disabled={googleLoading}>{Icon.google({ width: 18, height: 18 })} {googleLoading ? 'Google orqali kirilmoqda...' : 'Google orqali ro‘yxatdan o‘tish'}</button>
            <div className="auth-divider"><span>yoki</span></div>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? '...' : t(lang, 'auth.signupBtn')} {!loading && Icon.arrow({ width: 16, height: 16 })}
            </button>

            <div className="auth-switch">
              {t(lang, 'auth.hasAccount')} <a onClick={() => navigate('signin')}>{t(lang, 'auth.signinLink')}</a>
            </div>
          </form>

          <p style={{ fontSize: 11.5, color: 'var(--text-mute)', marginTop: 18, lineHeight: 1.6 }}>
            Bu forma haqiqiy backend serveriga ({import.meta.env.VITE_API_URL || 'http://localhost:4000'}) ulanadi va
            parolingiz shifrlangan holda saqlanadi.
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
