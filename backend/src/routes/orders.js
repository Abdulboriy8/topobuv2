import { Router } from 'express';
import { listOrders, listOrdersByUser, createOrder, updateOrderStatus, findOrderByNumber, nextOrderNumber } from '../dbOrders.js';
import { findProductById, reserveStock, releaseStock } from '../dbProducts.js';
import { findUserById, addPoints, spendPoints } from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { getSettings } from '../models/Setting.js';
import { changeBalance } from '../models/Balance.js';
import Promo from '../models/Promo.js';
import { findActivePromo } from './promo.js';
import { computeTotals } from '../utils/pricing.js';
import { rateLimit } from '../utils/rateLimit.js';

const router = Router();
const last9 = (p) => String(p || '').replace(/\D/g, '').slice(-9);
const str = (v, n) => String(v ?? '').trim().slice(0, n);

// A signed-in customer places an order from their cart. The server looks up
// real prices/stock itself rather than trusting whatever the client sends,
// so a tampered request can't check out at a fake price or oversell stock.
router.post('/', requireAuth, async (req, res) => {
  const body = req.body || {};
  const { items, paymentMethod = 'naqd', fulfillment = 'delivery', location = null } = body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "Savat bo'sh." });
  if (items.length > 50) return res.status(400).json({ error: "Savatda juda ko'p mahsulot." });
  if (!['naqd', 'karta', 'balans'].includes(paymentMethod) || !['delivery', 'pickup'].includes(fulfillment)) {
    return res.status(400).json({ error: 'To‘lov yoki olish usuli noto‘g‘ri.' });
  }
  const address = str(body.address, 300);
  const loc = location && Number.isFinite(Number(location.lat)) && Number.isFinite(Number(location.lng))
    ? { lat: Number(location.lat), lng: Number(location.lng) } : null;
  if (fulfillment === 'delivery' && !address && !loc) return res.status(400).json({ error: 'Yetkazib berish manzili yoki lokatsiya kerak.' });
  if (last9(body.phone).length !== 9) return res.status(400).json({ error: 'Telefon raqamini to‘liq kiriting.' });

  const lineItems = [];
  const need = new Map(); // bitta model turli o'lchamda bo'lsa ham zaxira umumiy
  for (const line of items) {
    const product = await findProductById(String(line?.productId));
    if (!product) return res.status(400).json({ error: `Mahsulot topilmadi (id: ${line?.productId}).` });
    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty <= 0) return res.status(400).json({ error: `${product.name} uchun miqdor noto'g'ri.` });
    const size = line.size == null ? null : Number(line.size);
    const color = line.color == null ? null : String(line.color);
    if (product.sizes?.length && !product.sizes.includes(size)) return res.status(400).json({ error: `"${product.name}" uchun o'lcham tanlang.` });
    if (product.colors?.length && !product.colors.includes(color)) return res.status(400).json({ error: `"${product.name}" uchun rang tanlang.` });
    const sum = (need.get(product.id) || 0) + qty;
    if (product.stock < sum) return res.status(409).json({ error: `"${product.name}" uchun yetarli zaxira yo'q (qolgan: ${product.stock}).` });
    need.set(product.id, sum);
    lineItems.push({ productId: product.id, name: product.name, price: product.price, qty, size, color });
  }

  const settings = await getSettings();
  let promo = null;
  if (body.promoCode) {
    promo = await findActivePromo(body.promoCode);
    if (!promo) return res.status(400).json({ error: 'Promokod topilmadi yoki faol emas.' });
  }
  const T = computeTotals({
    lines: lineItems, promoPercent: promo?.percent || 0, settings, fulfillment,
    giftWrap: !!body.giftWrap, points: body.usePoints ? req.user.points || 0 : 0,
  });

  const byBalance = paymentMethod === 'balans';
  if (byBalance && (req.user.balance || 0) < T.total) return res.status(409).json({ error: "Balansda mablag' yetarli emas." });

  const stockLines = [...need].map(([productId, qty]) => ({ productId, qty }));
  try {
    await reserveStock(stockLines);
  } catch (err) {
    return res.status(409).json({ error: err.message });
  }
  if (T.pointsUsed && !(await spendPoints(req.user.id, T.pointsUsed))) {
    await releaseStock(stockLines);
    return res.status(409).json({ error: 'Ballar yetarli emas. Sahifani yangilang.' });
  }

  const orderNumber = await nextOrderNumber();
  if (byBalance && T.total > 0 && !(await changeBalance(req.user.id, -T.total, 'order', orderNumber))) {
    await releaseStock(stockLines);
    if (T.pointsUsed) await addPoints(req.user.id, T.pointsUsed);
    return res.status(409).json({ error: "Balansda mablag' yetarli emas." });
  }

  let order;
  try {
    order = await createOrder({
      number: orderNumber, paid: byBalance,
      userId: req.user.id,
      customerName: str(body.customerName, 120) || `${req.user.firstName} ${req.user.lastName}`.trim(),
      customerEmail: req.user.email,
      phone: str(body.phone, 30), region: fulfillment === 'delivery' ? str(body.region, 60) : '', note: str(body.note, 500),
      items: lineItems, ...T, promoCode: promo?.code || null,
      giftWrap: !!body.giftWrap, giftNote: body.giftWrap ? str(body.giftNote, 200) : '',
      pointsEarned: Math.floor(((T.goods - T.pointsUsed) * settings.cashbackPercent) / 100),
      paymentMethod, cardLast4: body.cardLast4 ? str(body.cardLast4, 4) : null, fulfillment, address, location: loc,
    });
  } catch (err) {
    console.error('[orders]', err);
    await releaseStock(stockLines);
    if (T.pointsUsed) await addPoints(req.user.id, T.pointsUsed);
    if (byBalance && T.total > 0) await changeBalance(req.user.id, T.total, 'refund', orderNumber);
    return res.status(500).json({ error: 'Buyurtmani saqlab bo‘lmadi. Qayta urinib ko‘ring.' });
  }
  if (promo) await Promo.updateOne({ code: promo.code }, { $inc: { usedCount: 1 } });
  res.status(201).json({ order });
});

// The signed-in customer's own order history.
router.get('/mine', requireAuth, async (req, res) => {
  res.json({ orders: await listOrdersByUser(req.user.id) });
});

// Ochiq — raqam + telefon bo'yicha kuzatish. Ism va manzil qaytarilmaydi.
router.get('/track', rateLimit(15), async (req, res) => {
  const nf = () => res.status(404).json({ error: 'Buyurtma topilmadi.' });
  const num = String(req.query.number || '').replace(/\D/g, '');
  const phone = last9(req.query.phone);
  if (!num || phone.length !== 9) return nf();
  const o = await findOrderByNumber(`#${num}`);
  if (!o) return nf();
  // Eski buyurtmalarda telefon saqlanmagan — hisobdagi raqam bilan solishtiramiz.
  const owner = o.phone || (await findUserById(o.userId))?.phone;
  if (last9(owner) !== phone) return nf();
  res.json({ order: {
    number: o.number, status: o.status, history: o.history || [], createdAt: o.createdAt,
    estimatedDelivery: o.estimatedDelivery, total: o.total, items: o.items.map(({ name, qty }) => ({ name, qty })),
  } });
});

// Admin — every order placed on the site, newest first. This is the "orders
// come in here" screen for the admin panel.
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  res.json({ orders: await listOrders() });
});

router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  const allowed = ['yangi', 'jarayonda', 'yetkazilgan', 'bekor'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Holat quyidagilardan biri bo'lishi kerak: ${allowed.join(', ')}` });
  }
  const { order, before, error } = await updateOrderStatus(req.params.id, status);
  if (error) return res.status(409).json({ error });
  if (!order) return res.status(404).json({ error: 'Buyurtma topilmadi.' });

  if (before !== status) {
    const earned = order.pointsEarned || 0;
    if (status === 'yetkazilgan' && earned) await addPoints(order.userId, earned);
    if (before === 'yetkazilgan' && earned) await addPoints(order.userId, -earned);
    if (status === 'bekor') { // mahsulot omborga, sarflangan ball va balans mijozga qaytadi
      await releaseStock(order.items);
      if (order.pointsUsed) await addPoints(order.userId, order.pointsUsed);
      if (order.paymentMethod === 'balans' && order.total > 0) await changeBalance(order.userId, order.total, 'refund', order.number);
    }
  }
  res.json({ order });
});

export default router;
