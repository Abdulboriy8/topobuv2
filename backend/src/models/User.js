import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, default: '', trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: null },
    avatarUrl: { type: String, default: '' },
    savedCards: {
      type: [{ id: String, last4: String, brand: String, expiryMonth: Number, expiryYear: Number }],
      default: [],
    },
    balance: { type: Number, default: 0 }, // faqat changeBalance() orqali o'zgaradi
    points: { type: Number, default: 0 },
    notify: { type: [String], default: [] }, // omborga kelishini kutayotgan mahsulotlar
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

userSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
  },
});

export default mongoose.models.User || mongoose.model('User', userSchema);
