import { Router } from 'express';
import { listOrders, listOrdersByUser, createOrder, updateOrderStatus } from '../dbOrders.js';
import { findProductById, reserveStock } from '../dbProducts.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// A signed-in customer places an order from their cart. The server looks up
// real prices/stock itself rather than trusting whatever the client sends,
// so a tampered request can't check out at a fake price or oversell stock.
router.post('/', requireAuth, async (req, res) => {
  const { items, paymentMethod='naqd', fulfillment='delivery', address='', location=null, cardLast4=null } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Savat bo'sh." });
  }

  if (!['naqd','karta'].includes(paymentMethod) || !['delivery','pickup'].includes(fulfillment)) return res.status(400).json({ error: 'To‘lov yoki olish usuli noto‘g‘ri.' });
  if (fulfillment === 'delivery' && !String(address).trim() && !location) return res.status(400).json({ error: 'Yetkazib berish manzili yoki lokatsiya kerak.' });
  const lineItems = [];
  for (const line of items) {
    const product = await findProductById(line.productId);
    if (!product) {
      return res.status(400).json({ error: `Mahsulot topilmadi (id: ${line.productId}).` });
    }
    const qty = Number(line.qty) || 0;
    if (qty <= 0) {
      return res.status(400).json({ error: `${product.name} uchun miqdor noto'g'ri.` });
    }
    if (product.stock < qty) {
      return res.status(409).json({ error: `"${product.name}" uchun yetarli zaxira yo'q (qolgan: ${product.stock}).` });
    }
    lineItems.push({ productId: product.id, name: product.name, price: product.price, qty });
  }

  const total = lineItems.reduce((sum, l) => sum + l.price * l.qty, 0);

  try {
    await reserveStock(lineItems.map((l) => ({ productId: l.productId, qty: l.qty })));
  } catch (err) {
    return res.status(409).json({ error: err.message });
  }

  const order = await createOrder({
    userId: req.user.id,
    customerName: `${req.user.firstName} ${req.user.lastName}`.trim(),
    customerEmail: req.user.email,
    items: lineItems,
    total, paymentMethod, cardLast4, fulfillment, address, location,
  });

  res.status(201).json({ order });
});

// The signed-in customer's own order history.
router.get('/mine', requireAuth, async (req, res) => {
  const orders = await listOrdersByUser(req.user.id);
  res.json({ orders });
});

// Admin — every order placed on the site, newest first. This is the "orders
// come in here" screen for the admin panel.
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const orders = await listOrders();
  res.json({ orders });
});

router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  const { status } = req.body || {};
  const allowed = ['yangi', 'jarayonda', 'yetkazilgan', 'bekor'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `Holat quyidagilardan biri bo'lishi kerak: ${allowed.join(', ')}` });
  }
  const order = await updateOrderStatus(req.params.id, status);
  if (!order) return res.status(404).json({ error: 'Buyurtma topilmadi.' });
  res.json({ order });
});

export default router;
