import Order from './models/Order.js';
import { nextSequence } from './models/Counter.js';

export async function listOrders() {
  const docs = await Order.find().sort({ _id: -1 });
  return docs.map((d) => d.toJSON());
}

export async function listOrdersByUser(userId) {
  const docs = await Order.find({ userId }).sort({ _id: -1 });
  return docs.map((d) => d.toJSON());
}

export async function findOrderById(id) {
  try {
    const doc = await Order.findById(id);
    return doc ? doc.toJSON() : null;
  } catch {
    return null;
  }
}

export async function findOrderByNumber(number) {
  const doc = await Order.findOne({ number });
  return doc ? doc.toJSON() : null;
}

export async function nextOrderNumber() {
  return `#${16830 + (await nextSequence('orderNumber'))}`;
}

export async function createOrder({ location = null, fulfillment = 'delivery', ...rest }) {
  const doc = await Order.create({
    ...rest,
    fulfillment,
    location: location || undefined,
    estimatedDelivery: fulfillment === 'delivery' ? new Date(Date.now() + 2*24*60*60*1000) : null,
    status: 'yangi',
    history: [{ status: 'yangi', at: new Date() }],
  });
  return doc.toJSON();
}

export async function updateOrderStatus(id, status) {
  const cur = await findOrderById(id);
  if (!cur) return { order: null };
  if (cur.status === status) return { order: cur, before: status };
  // Bekor qilinganda zaxira omborga qaytgan — buyurtmani "tiriltirib" bo'lmaydi.
  if (cur.status === 'bekor') return { error: "Bekor qilingan buyurtma holatini o'zgartirib bo'lmaydi." };
  // Eski holat shartga kiradi: ikki marta bosilsa ham zaxira/ball bir marta qaytadi.
  const doc = await Order.findOneAndUpdate(
    { _id: id, status: cur.status },
    { status, $push: { history: { status, at: new Date() } } },
    { new: true }
  );
  if (!doc) return { error: "Holat hozirgina o'zgargan. Sahifani yangilang." };
  return { order: doc.toJSON(), before: cur.status };
}
