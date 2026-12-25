import mongoose from 'mongoose';

// Bitta mijoz bitta mahsulotga bitta sharh qoldiradi (qayta yuborsa — yangilanadi).
const reviewSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    userName: { type: String, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, default: '', maxlength: 1000 },
    verified: { type: Boolean, default: false }, // shu mahsulotni haqiqatan sotib olgan
  },
  { timestamps: true }
);
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

reviewSchema.set('toJSON', {
  versionKey: false,
  transform: (doc, ret) => { ret.id = ret._id.toString(); delete ret._id; },
});

export default mongoose.models.Review || mongoose.model('Review', reviewSchema);
