import { verifyToken } from '../utils/token.js';
import { findUserById, toPublicUser } from '../db.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Kirish talab qilinadi (token topilmadi).' });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return res.status(401).json({ error: 'Sessiya muddati tugagan yoki token noto\u2018g\u2018ri. Qayta kiring.' });
  }

  let user;
  try {
    user = await findUserById(payload.sub);
  } catch {
    return res.status(500).json({ error: 'Ma\u2018lumotlar bazasiga ulanishda xatolik.' });
  }
  if (!user) {
    return res.status(401).json({ error: 'Foydalanuvchi topilmadi.' });
  }

  req.user = toPublicUser(user);
  next();
}

// Use after requireAuth — checks the already-attached req.user has the
// 'admin' role. Always re-checks against the freshly loaded user record
// (via requireAuth) rather than trusting anything the client sent, so a
// non-admin can't just claim to be one.
export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Bu amal uchun admin huquqi kerak.' });
  }
  next();
}
