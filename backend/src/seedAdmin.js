import bcrypt from 'bcryptjs';
import { findUserByEmail, createUser, setUserRole } from './db.js';

/**
 * On startup, if ADMIN_EMAIL (and optionally ADMIN_PASSWORD) are set in the
 * environment, make sure that account exists and has the 'admin' role.
 *  - If the account doesn't exist yet, it is created (ADMIN_PASSWORD is
 *    required in that case).
 *  - If it already exists (e.g. the person signed up normally first), it is
 *    simply promoted to 'admin' — its existing password is left untouched.
 */
export async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  if (!email) return;

  const existing = await findUserByEmail(email);

  if (existing) {
    if (existing.role !== 'admin') {
      await setUserRole(existing.id, 'admin');
      console.log(`[seedAdmin] ${email} admin darajasiga ko'tarildi.`);
    }
    return;
  }

  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    console.warn(
      `[seedAdmin] ADMIN_EMAIL (${email}) berilgan, lekin bu email bilan hisob topilmadi va ` +
        'ADMIN_PASSWORD ko\u2018rsatilmagan — avtomatik hisob yaratilmadi. ' +
        'Yo ADMIN_PASSWORD qo\u2018shing, yo shu email bilan oddiy Sign up qiling (keyin avtomatik admin qilinadi).'
    );
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await createUser({
    firstName: process.env.ADMIN_FIRST_NAME || 'Admin',
    lastName: process.env.ADMIN_LAST_NAME || '',
    email,
    phone: null,
    passwordHash,
    role: 'admin',
  });
  console.log(`[seedAdmin] Admin hisobi yaratildi: ${email}`);
}
