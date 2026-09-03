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

export async function createOrder({ userId, customerName, customerEmail, items, total, paymentMethod='naqd', cardLast4=null, fulfillment='delivery', address='', location=null }) {
  const seq = await nextSequence('orderNumber');
  const doc = await Order.create({
    number: `#${16830 + seq}`,
    userId,
    customerName,
    customerEmail,
    items,
    total, paymentMethod, cardLast4, fulfillment, address, location: location || undefined,
    estimatedDelivery: fulfillment === 'delivery' ? new Date(Date.now() + 2*24*60*60*1000) : null,
    status: 'yangi',
  });
  return doc.toJSON();
}

export async function updateOrderStatus(id, status) {
  try {
    const doc = await Order.findByIdAndUpdate(id, { status }, { new: true });
    return doc ? doc.toJSON() : null;
  } catch {
    return null;
  }
}
