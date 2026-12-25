import { Router } from 'express';
import { Topup, BalanceLog, changeBalance } from '../models/Balance.js';
import { nextSequence } from '../models/Counter.js';
import { getSettings } from '../models/Setting.js';
import { findUserById } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const MIN = 10_000;
const MAX = 50_000_000;
const validId = (id) => /^[a-f0-9]{24}$/i.test(String(id));

router.get('/', requireAuth, async (req, res) => {
  const [topups, log] = await Promise.all([
    Topup.find({ userId: req.user.id }).sort({ _id: -1 }).limit(50),
    BalanceLog.find({ userId: req.user.id }).sort({ _id: -1 }).limit(100),
  ]);
  res.json({ balance: req.user.balance || 0, topups: topups.map((d) => d.toJSON()), log: log.map((d) => d.toJSON()) });
});

router.post('/topups', requireAuth, async (req, res) => {
  const amount = Number(req.body?.amount);
  const image = String(req.body?.image || '');
  if (!(await getSettings()).transferCard) return res.status(503).json({ error: "Balansni to'ldirish hozircha yoqilmagan." });
  if (!Number.isInteger(amount) || amount < MIN || amount > MAX) return res.status(400).json({ error: "Summa 10 000 dan 50 000 000 so'mgacha bo'lsin." });
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) return res.status(400).json({ error: "To'lov cheki rasmini yuklang." });
  if ((await Topup.countDocuments({ userId: req.user.id, status: 'pending' })) >= 3) {
    return res.status(429).json({ error: "3 ta so'rovingiz tekshirilmoqda. Avval ular tasdiqlanishini kuting." });
  }
  const doc = await Topup.create({
    number: 1000 + (await nextSequence('topupNumber')), userId: req.user.id,
    userName: `${req.user.firstName} ${req.user.lastName}`.trim(), userEmail: req.user.email, amount, receipt: image,
  });
  const { receipt, ...topup } = doc.toJSON();
  res.status(201).json({ topup });
});

// ---------- Admin ----------
router.get('/topups', requireAuth, requireAdmin, async (req, res) => {
  const docs = await Topup.find().sort({ _id: -1 }).limit(300);
  res.json({ topups: docs.map((d) => d.toJSON()) });
});

router.get('/topups/:id/receipt', requireAuth, requireAdmin, async (req, res) => {
  const doc = validId(req.params.id) ? await Topup.findById(req.params.id).select('+receipt') : null;
  if (!doc) return res.status(404).json({ error: "So'rov topilmadi." });
  res.json({ image: doc.receipt });
});

router.patch('/topups/:id', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: "Holat noto'g'ri." });
  if (!validId(req.params.id)) return res.status(404).json({ error: "So'rov topilmadi." });
  // "pending" sharti tufayli ikki marta bosilsa ham pul bir marta tushadi.
  const doc = await Topup.findOneAndUpdate({ _id: req.params.id, status: 'pending' }, { status, decidedAt: new Date() }, { new: true });
  if (!doc) return res.status(409).json({ error: "Bu so'rov allaqachon ko'rib chiqilgan." });
  if (status === 'approved' && !(await changeBalance(doc.userId, doc.amount, 'topup', `#${doc.number}`))) {
    await Topup.updateOne({ _id: doc._id }, { status: 'pending', decidedAt: null });
    return res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
  }
  res.json({ topup: doc.toJSON() });
});

// Qo'lda tuzatish (do'konda naqd to'ldirish yoki xatoni to'g'rilash).
router.post('/adjust', requireAuth, requireAdmin, async (req, res) => {
  const { userId } = req.body || {};
  const delta = Number(req.body?.delta);
  if (!Number.isInteger(delta) || !delta || Math.abs(delta) > MAX) return res.status(400).json({ error: "Summa noto'g'ri." });
  if (!validId(userId) || !(await findUserById(userId))) return res.status(404).json({ error: 'Foydalanuvchi topilmadi.' });
  if (!(await changeBalance(userId, delta, 'admin'))) return res.status(409).json({ error: "Balansda buncha pul yo'q." });
  res.json({ balance: (await findUserById(userId)).balance });
});

export default router;
