import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true },
    size: { type: Number, default: null },
    color: { type: String, default: null },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: String, required: true },
    userId: { type: String, required: true },
    customerName: { type: String, default: '' },
    customerEmail: { type: String, default: '' },
    items: { type: [orderItemSchema], default: [] },
    total: { type: Number, required: true },
    subtotal: { type: Number, default: 0 },
    bundleDiscount: { type: Number, default: 0 }, // eski buyurtmalar uchun (2+1 aksiyasi olib tashlangan)
    promoDiscount: { type: Number, default: 0 },
    promoCode: { type: String, default: null },
    delivery: { type: Number, default: 0 },
    giftWrap: { type: Boolean, default: false },
    giftPrice: { type: Number, default: 0 },
    giftNote: { type: String, default: '' },
    pointsUsed: { type: Number, default: 0 },
    pointsEarned: { type: Number, default: 0 }, // yetkazilganda hisobga tushadi
    phone: { type: String, default: '' },
    region: { type: String, default: '' },
    note: { type: String, default: '' },
    history: { type: [{ _id: false, status: String, at: Date }], default: [] },
    paymentMethod: { type: String, enum: ['naqd', 'karta', 'balans'], default: 'naqd' },
    paid: { type: Boolean, default: false },
    cardLast4: { type: String, default: null },
    fulfillment: { type: String, enum: ['delivery','pickup'], default: 'delivery' },
    address: { type: String, default: '' },
    location: { lat: Number, lng: Number },
    estimatedDelivery: { type: Date, default: null },
    status: { type: String, enum: ['yangi', 'jarayonda', 'yetkazilgan', 'bekor'], default: 'yangi' },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

orderSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
