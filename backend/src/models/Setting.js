import mongoose from 'mongoose';

// Do'kon sozlamalari — bitta hujjat (_id: 'shop'), admin panelda tahrirlanadi.
const settingSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'shop' },
    phone: { type: String, default: '+998 98 363 80 04' },
    phone2: { type: String, default: '+998 93 388 50 98' },
    email: { type: String, default: 'topobuv_uzbekistan@mail.uz' },
    address: { type: String, default: "Toshkent, Uch Qahramon bozori, E blok 3-do'kon" },
    instagram: { type: String, default: 'https://www.instagram.com/topobuv_uzbekistan/' },
    telegram: { type: String, default: 'https://t.me/Topobuv_uzbekistan' },
    deliveryPrice: { type: Number, default: 25000 },
    freeFrom: { type: Number, default: 500000 },
    announce: { type: String, default: "🚚 500 000 so'mdan yuqori buyurtmalarga yetkazib berish bepul!" },
    giftWrapPrice: { type: Number, default: 25000 },
    cashbackPercent: { type: Number, default: 3 },
    maxPointsPercent: { type: Number, default: 50 },
    transferCard: { type: String, default: '' }, // balans to'ldiriladigan karta; bo'sh bo'lsa to'ldirish o'chiq
    transferHolder: { type: String, default: '' },
    videos: { type: [{ title: String, url: String }], default: [] },
  },
  { versionKey: false }
);

const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);

export const PUBLIC_FIELDS = ['phone', 'phone2', 'email', 'address', 'instagram', 'telegram', 'deliveryPrice', 'freeFrom', 'announce', 'giftWrapPrice', 'cashbackPercent', 'maxPointsPercent', 'transferCard', 'transferHolder', 'videos'];

export async function getSettings() {
  let doc = await Setting.findById('shop');
  if (!doc) doc = await Setting.create({ _id: 'shop' });
  const o = doc.toObject();
  const out = {};
  for (const k of PUBLIC_FIELDS) out[k] = o[k];
  out.videos = (o.videos || []).map((v) => ({ title: v.title || '', url: v.url || '' }));
  return out;
}

export async function updateSettings(patch) {
  const clean = {};
  for (const k of PUBLIC_FIELDS) if (patch[k] !== undefined) clean[k] = patch[k];
  if (clean.deliveryPrice !== undefined) clean.deliveryPrice = Math.max(0, Number(clean.deliveryPrice) || 0);
  if (clean.freeFrom !== undefined) clean.freeFrom = Math.max(0, Number(clean.freeFrom) || 0);
  if (clean.giftWrapPrice !== undefined) clean.giftWrapPrice = Math.max(0, Number(clean.giftWrapPrice) || 0);
  for (const k of ['cashbackPercent', 'maxPointsPercent']) {
    if (clean[k] !== undefined) clean[k] = Math.min(100, Math.max(0, Number(clean[k]) || 0));
  }
  if (clean.videos !== undefined) {
    clean.videos = (Array.isArray(clean.videos) ? clean.videos : [])
      .filter((v) => v && /^https?:\/\//i.test(String(v.url || '').trim()))
      .slice(0, 24)
      .map((v) => ({ title: String(v.title || '').slice(0, 120), url: String(v.url).trim().slice(0, 500) }));
  }
  for (const k of ['phone', 'phone2', 'email', 'address', 'instagram', 'telegram', 'announce', 'transferCard', 'transferHolder']) {
    if (clean[k] !== undefined) clean[k] = String(clean[k]).slice(0, 300);
  }
  await Setting.findByIdAndUpdate('shop', { $set: clean }, { upsert: true });
  return getSettings();
}

export default Setting;
