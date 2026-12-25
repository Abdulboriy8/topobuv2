import { Router } from 'express';
import Promo from '../models/Promo.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

export async function findActivePromo(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return null;
  const doc = await Promo.findOne({ code: c, active: true });
  return doc ? doc.toJSON() : null;
}

// Ochiq — savatda promokodni tekshirish.
router.post('/check', async (req, res) => {
  const promo = await findActivePromo(req.body?.code);
  if (!promo) return res.status(404).json({ error: 'Promokod topilmadi yoki faol emas.' });
  res.json({ code: promo.code, percent: promo.percent });
});

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const docs = await Promo.find().sort({ _id: -1 });
  res.json({ promos: docs.map((d) => d.toJSON()) });
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const percent = Number(req.body?.percent);
  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return res.status(400).json({ error: "Kod 3–20 belgi: lotin harf, raqam, - yoki _." });
  if (!(percent >= 1 && percent <= 90)) return res.status(400).json({ error: 'Chegirma 1–90% oralig‘ida bo‘lsin.' });
  if (await Promo.findOne({ code })) return res.status(409).json({ error: 'Bu kod allaqachon mavjud.' });
  const doc = await Promo.create({ code, percent });
  res.status(201).json({ promo: doc.toJSON() });
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const patch = {};
  if (req.body?.active !== undefined) patch.active = !!req.body.active;
  if (req.body?.percent !== undefined) {
    const p = Number(req.body.percent);
    if (!(p >= 1 && p <= 90)) return res.status(400).json({ error: 'Chegirma 1–90% oralig‘ida bo‘lsin.' });
    patch.percent = p;
  }
  try {
    const doc = await Promo.findByIdAndUpdate(req.params.id, patch, { new: true });
    if (!doc) return res.status(404).json({ error: 'Promokod topilmadi.' });
    res.json({ promo: doc.toJSON() });
  } catch { res.status(404).json({ error: 'Promokod topilmadi.' }); }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try { await Promo.findByIdAndDelete(req.params.id); } catch {}
  res.json({ ok: true });
});

export default router;
