# TopObuv Backend

Haqiqiy autentifikatsiya va ma'lumotlar backend'i — Node.js + Express +
**MongoDB**. Parollar `bcrypt` bilan xeshlanadi, sessiya `JWT` token orqali
boshqariladi. Foydalanuvchilar, mahsulotlar va buyurtmalar **MongoDB'da**
saqlanadi — server qayta ishga tushirilsa ham (masalan Render'da yangi kod
joylanganda) ma'lumotlar yo'qolmaydi.

> Bu paket `topobuv` loyihasining bir qismi. Ikkala paketni (frontend +
> backend) birga ishga tushirish uchun repo ildizidagi
> [`../README.md`](../README.md) ga qarang — `npm run dev` bitta buyruq
> bilan ikkalasini ham ishga tushiradi.

## 1. MongoDB Atlas'da bepul cluster oching

1. [mongodb.com/atlas](https://www.mongodb.com/atlas) da bepul hisob oching
2. **Create a deployment** → **M0 (Free)** tarifini tanlang → **Create**
3. **Database Access** bo'limida foydalanuvchi yarating (login+parol) —
   shu login/parolni saqlab qo'ying
4. **Network Access** bo'limida **Add IP Address** → **Allow Access from
   Anywhere** (`0.0.0.0/0`) — bepul/kichik loyihalar uchun eng oson yo'l
5. **Database** bo'limiga qaytib, **Connect** → **Drivers** ni tanlang,
   sizga shunga o'xshash ulanish satri (connection string) beriladi:
   ```
   mongodb+srv://LOGIN:PAROL@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. `PAROL` o'rniga haqiqiy parolingizni qo'ying, oxiriga ma'lumotlar bazasi
   nomini qo'shing (masalan `/topobuv`):
   ```
   mongodb+srv://LOGIN:PAROL@cluster0.xxxxx.mongodb.net/topobuv?retryWrites=true&w=majority
   ```

## 2. Backend'ni ishga tushirish

```bash
cd backend
npm install
cp .env.example .env
```

`.env` faylini oching va ikkita narsani to'ldiring:
- `MONGODB_URI` — yuqorida tayyorlagan ulanish satringiz
- `JWT_SECRET` — quyidagi buyruq bilan yarating:
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```

```bash
npm run dev
```

Terminalda `[mongo] MongoDB'ga ulanish muvaffaqiyatli o'rnatildi.` degan
qatorni ko'rsangiz — tayyor. Server `http://localhost:4000` manzilida
ishga tushadi.

## API

Barcha javoblar JSON. Xatoliklar `{ "error": "..." }` shaklida qaytadi.

### `POST /api/auth/signup`
```json
{ "firstName": "Ali", "lastName": "Valiyev", "email": "ali@mail.com", "phone": "+998901234567", "password": "kamida6belgi" }
```
→ `201` `{ "token": "...", "user": { "id", "firstName", "lastName", "email", "phone", "role", "createdAt" } }`

### `POST /api/auth/signin`
```json
{ "email": "ali@mail.com", "password": "kamida6belgi" }
```
→ `200` `{ "token": "...", "user": {...} }`

### `GET /api/auth/me`
Header: `Authorization: Bearer <token>` → `200` `{ "user": {...} }`

### `GET /api/auth/users` (admin)
→ `200` `{ "users": [...] }`

### `GET /api/products` — ochiq, mahsulotlar ro'yxati
### `POST /api/products` (admin) — yangi mahsulot qo'shish
### `PUT /api/products/:id` (admin) — tahrirlash
### `DELETE /api/products/:id` (admin) — o'chirish

### `POST /api/orders` — buyurtma yaratish (kirgan foydalanuvchi)
### `GET /api/orders/mine` — o'z buyurtmalarim
### `GET /api/orders` (admin) — barcha buyurtmalar
### `PATCH /api/orders/:id/status` (admin) — holatini o'zgartirish

### `POST /api/uploads` (admin) — mahsulot rasmini yuklash (multipart, `image` maydoni)

## Ma'lumotlar tuzilishi (MongoDB kolleksiyalari)

- `users` — foydalanuvchilar (ism, familiya, email, telefon, parol xeshi, rol)
- `products` — mahsulotlar (nom, kategoriya, narx, zaxira, o'lcham/rang, rasm)
- `orders` — buyurtmalar (tartib raqami, mijoz, mahsulotlar, summa, holati)
- `counters` — buyurtma raqamlarini ketma-ket berish uchun ichki hisoblagich

## Production uchun qo'shimcha tavsiyalar

- HTTPS orqali serving qiling (token oddiy HTTP orqali uzatilmasin)
- Rate limiting qo'shing (masalan `express-rate-limit`) — brute-force himoyasi uchun
- Email tasdiqlash (email verification) va parolni tiklash oqimini qo'shing
- `.env` faylini hech qachon git'ga qo'shmang (`.gitignore`da allaqachon bor)
- MongoDB Atlas'da **Network Access**ni "Allow from anywhere" o'rniga
  faqat backend serveringiz (masalan Render)ning IP-manzillariga
  cheklashni ko'rib chiqing
