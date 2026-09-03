import mongoose from 'mongoose';

let connected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI .env faylida topilmadi. MongoDB Atlas'da bepul cluster yarating va ulanish satrini " +
        "MONGODB_URI=... qilib backend/.env fayliga qo'shing (backend/.env.example'da namuna bor)."
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  connected = true;
  console.log('[mongo] MongoDB\'ga ulanish muvaffaqiyatli o\'rnatildi.');

  mongoose.connection.on('error', (err) => {
    console.error('[mongo] Ulanishda xatolik:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    connected = false;
    console.warn('[mongo] MongoDB bilan aloqa uzildi.');
  });
}

export function isDBConnected() {
  return connected;
}
