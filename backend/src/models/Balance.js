import mongoose from 'mongoose';
import User from './User.js';

const toJSON = { versionKey: false, transform: (doc, ret) => { ret.id = ret._id.toString(); delete ret._id; } };

// Balansni to'ldirish so'rovi: mijoz kartaga o'tkazadi, chekni yuklaydi, admin tasdiqlaydi.
const topupSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, default: '' },
    userEmail: { type: String, default: '' },
    amount: { type: Number, required: true },
    // Chek shaxsiy ma'lumot — ochiq /uploads papkasida emas, bazada turadi va faqat adminga ko'rinadi.
    receipt: { type: String, required: true, select: false },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    decidedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);
topupSchema.set('toJSON', toJSON);

const logSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    delta: { type: Number, required: true },
    reason: { type: String, enum: ['topup', 'order', 'refund', 'admin'], required: true },
    ref: { type: String, default: '' },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);
logSchema.set('toJSON', toJSON);

export const Topup = mongoose.models.Topup || mongoose.model('Topup', topupSchema);
export const BalanceLog = mongoose.models.BalanceLog || mongoose.model('BalanceLog', logSchema);

// Balansni o'zgartiradigan yagona joy. Yechishda pul yetmasa — false, balans minusga tushmaydi.
export async function changeBalance(userId, delta, reason, ref = '') {
  const r = await User.updateOne({ _id: userId, ...(delta < 0 ? { balance: { $gte: -delta } } : {}) }, { $inc: { balance: delta } });
  if (r.modifiedCount !== 1) return false;
  await BalanceLog.create({ userId, delta, reason, ref });
  return true;
}
