import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { findUserByEmail, createUser, toPublicUser, setUserRole, listUsers, updateUser, updateUserPassword, addUserCard, removeUserCard, setNotify } from '../db.js';
import { signToken } from '../utils/token.js';
import crypto from 'node:crypto';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isDesignatedAdmin(email) {
  const adminEmail = process.env.ADMIN_EMAIL;
  return !!adminEmail && email.toLowerCase() === adminEmail.toLowerCase();
}

router.post('/signup', async (req, res) => {
  const { firstName, lastName, email, phone, password } = req.body || {};

  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: 'Ism, familiya, email va parol majburiy.' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Email manzili noto'g'ri formatda." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Parol kamida 6 belgidan iborat bo'lishi kerak." });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: "Bu email bilan hisob allaqachon ro'yxatdan o'tgan." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const role = isDesignatedAdmin(email) ? 'admin' : 'user';
  const user = await createUser({ firstName, lastName, email, phone, passwordHash, role });

  const token = signToken(user);
  res.status(201).json({ token, user: toPublicUser(user) });
});

router.post('/google', async (req, res) => {
  const { credential, accessToken } = req.body || {};
  if (!credential && !accessToken) return res.status(400).json({ error: 'Google credential yoki accessToken yuborilmadi.' });
  const clientId = process.env.GOOGLE_CLIENT_ID || '613289519277-secfc72t8ds0fm9cgs2q3tmd7296sinb.apps.googleusercontent.com';
  if (!clientId) return res.status(503).json({ error: 'Google kirish hali sozlanmagan. GOOGLE_CLIENT_ID ni backend .env fayliga kiriting.' });
  try {
    let info;
    if (accessToken) {
      // The userinfo endpoint has no aud/azp claim, so it alone can't prove
      // this access token was issued to OUR OAuth client — any Google access
      // token with email/profile scope, from any app, would otherwise pass.
      // tokeninfo?access_token= does carry aud/azp, so use it as the gate.
      const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`);
      const tokenInfo = await r.json();
      if (!r.ok || (tokenInfo.aud !== clientId && tokenInfo.azp !== clientId) || !tokenInfo.email || String(tokenInfo.email_verified) !== 'true') {
        return res.status(401).json({ error: 'Google akkauntini tasdiqlab bo‘lmadi.' });
      }
      info = tokenInfo;
      // Best-effort profile enrichment (name/picture aren't on the tokeninfo
      // response) — never lets a mismatched email override the verified one.
      try {
        const pr = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } });
        if (pr.ok) {
          const profile = await pr.json();
          if (profile.email && String(profile.email).toLowerCase() === String(tokenInfo.email).toLowerCase()) {
            info = { ...tokenInfo, ...profile };
          }
        }
      } catch {
        // profile enrichment is optional — tokenInfo alone is enough to proceed
      }
    } else {
      const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
      info = await r.json();
      if (!r.ok || info.aud !== clientId || String(info.email_verified) !== 'true') return res.status(401).json({ error: 'Google akkauntini tasdiqlab bo‘lmadi.' });
    }
    const email = String(info.email || '').toLowerCase();
    if (!EMAIL_RE.test(email)) return res.status(401).json({ error: 'Google email manzili noto‘g‘ri.' });
    let user = await findUserByEmail(email);
    if (!user) {
      const display = String(info.name || info.given_name || 'Google User').trim().split(/\s+/);
      const firstName = info.given_name || display[0] || 'Foydalanuvchi';
      const lastName = info.family_name || display.slice(1).join(' ');
      const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      user = await createUser({ firstName, lastName, email, phone: '', passwordHash, role: isDesignatedAdmin(email) ? 'admin' : 'user' });
    } else if (info.picture && !user.avatarUrl) {
      user = await updateUser(user.id, { avatarUrl: info.picture }) || user;
    }
    const token = signToken(user);
    res.json({ token, user: toPublicUser(user) });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(401).json({ error: 'Google orqali kirishda xatolik yuz berdi.' });
  }
});

router.post('/signin', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email va parolni kiriting.' });
  }

  let user = await findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: "Email yoki parol noto'g'ri." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Email yoki parol noto'g'ri." });
  }

  // Self-heals the designated admin's role — covers the case where
  // ADMIN_EMAIL was set (or changed) after this account already existed.
  if (isDesignatedAdmin(user.email) && user.role !== 'admin') {
    user = (await setUserRole(user.id, 'admin')) || user;
  }

  const token = signToken(user);
  res.json({ token, user: toPublicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.put('/profile', requireAuth, async (req, res) => {
  const { firstName, lastName, email, phone, avatarUrl } = req.body || {};
  if (!firstName || !email || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'Ism va to‘g‘ri email majburiy.' });
  const existing = await findUserByEmail(email);
  if (existing && existing.id !== req.user.id) return res.status(409).json({ error: 'Bu email boshqa hisobga tegishli.' });
  const user = await updateUser(req.user.id, { firstName, lastName, email, phone, avatarUrl });
  res.json({ user: toPublicUser(user) });
});

// Admin-only — used by the admin dashboard's "Foydalanuvchilar" stat card.
router.put('/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Joriy va yangi parolni kiriting.' });
  if (String(newPassword).length < 6) return res.status(400).json({ error: 'Yangi parol kamida 6 belgidan iborat bo‘lishi kerak.' });
  const user = await findUserByEmail(req.user.email);
  if (!user || !user.passwordHash || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return res.status(401).json({ error: 'Joriy parol noto‘g‘ri.' });
  }
  await updateUserPassword(req.user.id, await bcrypt.hash(newPassword, 10));
  res.json({ ok: true });
});

router.post('/cards', requireAuth, async (req, res) => {
  const { number, expiry } = req.body || {};
  const digits = String(number || '').replace(/\D/g, '');
  const exp = String(expiry || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return res.status(400).json({ error: 'Karta raqami noto‘g‘ri.' });
  if (exp.length !== 4) return res.status(400).json({ error: 'Muddati MM/YY ko‘rinishida bo‘lishi kerak.' });
  const month = Number(exp.slice(0,2)); const yy = Number(exp.slice(2));
  if (month < 1 || month > 12) return res.status(400).json({ error: 'Karta muddati noto‘g‘ri.' });
  const now = new Date(); const currentYY = now.getFullYear() % 100;
  if (yy < currentYY || (yy === currentYY && month < now.getMonth()+1)) return res.status(400).json({ error: 'Karta muddati o‘tgan.' });
  const brand = digits.startsWith('8600') || digits.startsWith('5614') ? 'UZCARD' : digits.startsWith('9860') ? 'HUMO' : digits.startsWith('4') ? 'VISA' : /^5[1-5]/.test(digits) ? 'Mastercard' : 'BANK KARTA';
  const card = { id: crypto.randomUUID(), last4: digits.slice(-4), brand, expiryMonth: month, expiryYear: 2000 + yy };
  const user = await addUserCard(req.user.id, card);
  res.status(201).json({ card, user: toPublicUser(user) });
});

router.delete('/cards/:cardId', requireAuth, async (req, res) => {
  const user = await removeUserCard(req.user.id, req.params.cardId);
  res.json({ user: toPublicUser(user) });
});

// "Omborga kelganda xabar bering" — mijoz saytga keyingi kirganida ko'radi.
router.put('/notify/:productId', requireAuth, async (req, res) => {
  const user = await setNotify(req.user.id, String(req.params.productId), !!req.body?.on);
  res.json({ user: toPublicUser(user) });
});

router.get('/users', requireAuth, requireAdmin, async (req, res) => {
  const users = await listUsers();
  res.json({ users: users.map(toPublicUser) });
});

// JWTs are stateless, so there is nothing to invalidate server-side here —
// the frontend simply discards its token. This endpoint exists so the
// client has a consistent API to call and so a future version of this
// backend can add a token blacklist / refresh-token table without the
// frontend needing to change.
router.post('/logout', requireAuth, (req, res) => {
  res.json({ ok: true });
});

export default router;
