import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    oldPrice: { type: Number, default: null },
    stock: { type: Number, default: 20 },
    badge: { type: String, default: null }, // 'new' | 'top' | 'sale' | null
    sizes: { type: [Number], default: [] },
    colors: { type: [String], default: [] },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Number, default: 0 },
    imageUrl: { type: String, default: null },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export default mongoose.models.Product || mongoose.model('Product', productSchema);
