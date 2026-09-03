import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    qty: { type: Number, required: true },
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
    paymentMethod: { type: String, enum: ['naqd','karta'], default: 'naqd' },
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
