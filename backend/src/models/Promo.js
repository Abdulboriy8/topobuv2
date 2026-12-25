import mongoose from 'mongoose';

const promoSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    percent: { type: Number, required: true, min: 1, max: 90 },
    active: { type: Boolean, default: true },
    usedCount: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

promoSchema.set('toJSON', {
  versionKey: false,
  transform: (doc, ret) => { ret.id = ret._id.toString(); delete ret._id; },
});

export default mongoose.models.Promo || mongoose.model('Promo', promoSchema);
