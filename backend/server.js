import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import authRouter from './src/routes/auth.js';
import productsRouter from './src/routes/products.js';
import ordersRouter from './src/routes/orders.js';
import uploadsRouter from './src/routes/uploads.js';
import settingsRouter from './src/routes/settings.js';
import promoRouter from './src/routes/promo.js';
import reviewsRouter from './src/routes/reviews.js';
import balanceRouter from './src/routes/balance.js';
import aiRouter from './src/routes/ai.js';
import { connectDB } from './src/mongo.js';
import { seedAdmin } from './src/seedAdmin.js';
import { seedProducts } from './src/seedProducts.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.set('trust proxy', 1); // Render proksi ortida haqiqiy IP (so'rov cheklovi uchun)

// Rasm yuboriladigan manzillarga kattaroq limit, qolganiga standart 100kb.
app.use('/api/ai/photo', express.json({ limit: '6mb' }));
app.use('/api/balance/topups', express.json({ limit: '4mb' }));
app.use('/api/auth/profile', express.json({ limit: '4mb' }));
app.use(express.json());

// Uploaded product photos — publicly readable (they're product images, meant
// to be shown on the storefront), but only an admin can add new ones (see
// routes/uploads.js).
app.use('/uploads', express.static(join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'topobuv-backend', time: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/promo', promoRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/balance', balanceRouter);
app.use('/api/ai', aiRouter);

// Fallback 404 for anything else under /api
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Bunday endpoint topilmadi.' });
});

// In dev, the frontend runs on its own Vite server (npm run dev at the
// repo root starts both). After `npm run build`, this same backend process
// can also serve the compiled frontend/dist folder directly, so the whole
// site runs as a single process/port with `npm start` — handy for
// deploying to a single host.
const FRONTEND_DIST = join(__dirname, '..', 'frontend', 'dist');
if (existsSync(FRONTEND_DIST)) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(join(FRONTEND_DIST, 'index.html'));
  });
  console.log('frontend/dist topildi — frontend shu server orqali ham xizmat qiladi.');
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Serverda kutilmagan xatolik yuz berdi.' });
});

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error(`\n[FATAL] MongoDB'ga ulanib bo'lmadi: ${err.message}\n`);
    console.error('Server MongoDB\'siz ishga tushmaydi. backend/.env faylida MONGODB_URI to\u2018g\u2018ri ekanini tekshiring.\n');
    process.exit(1);
  }

  await seedAdmin();
  await seedProducts();

  app.listen(PORT, () => {
    console.log(`TopObuv backend ${PORT}-portda ishga tushdi (http://localhost:${PORT})`);
    console.log(`CORS ruxsat berilgan manzil: ${FRONTEND_ORIGIN}`);
  });
}

start();
