import { Router } from 'express';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { findProductById } from '../dbProducts.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Mahsulot kartasidagi reyting haqiqiy sharhlardan hisoblanadi.
async function recalc(productId) {
  const [r] = await Review.aggregate([
    { $match: { productId } },
    { $group: { _id: null, avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, { rating: r ? Math.round(r.avg * 10) / 10 : 0, reviews: r ? r.n : 0 });
}

// Admin — barcha sharhlar.
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const docs = await Review.find().sort({ _id: -1 }).limit(500);
  res.json({ reviews: docs.map((d) => d.toJSON()) });
});

// Ochiq — bitta mahsulot sharhlari (userId tashqariga chiqmaydi).
router.get('/product/:productId', async (req, res) => {
  const docs = await Review.find({ productId: String(req.params.productId) }).sort({ _id: -1 }).limit(100);
  res.json({ reviews: docs.map((d) => { const { userId, ...pub } = d.toJSON(); return pub; }) });
});

router.post('/product/:productId', requireAuth, async (req, res) => {
  const product = await findProductById(req.params.productId);
  if (!product) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ error: "Baho 1 dan 5 gacha bo'lsin." });
  const text = String(req.body?.text || '').trim().slice(0, 1000);
  const verified = !!(await Order.exists({ userId: req.user.id, status: 'yetkazilgan', 'items.productId': product.id }));
  const last = req.user.lastName ? ` ${req.user.lastName[0]}.` : '';
  await Review.findOneAndUpdate(
    { productId: product.id, userId: req.user.id },
    { rating, text, verified, userName: `${req.user.firstName}${last}` },
    { upsert: true, new: true }
  );
  await recalc(product.id);
  res.status(201).json({ ok: true });
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  let doc = null;
  try { doc = await Review.findByIdAndDelete(req.params.id); } catch {}
  if (!doc) return res.status(404).json({ error: 'Sharh topilmadi.' });
  await recalc(doc.productId);
  res.json({ ok: true });
});

export default router;
