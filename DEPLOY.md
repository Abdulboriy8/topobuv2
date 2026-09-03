# TopObuv saytini internetga chiqarish (bepul)

Bu loyiha ikki qismdan iborat — **frontend** (React sayt) va **backend**
(login/mahsulot/buyurtma API'si). Ularni **ikki xil bepul xizmatga**
joylaymiz:

- Frontend → **Vercel** (statik saytlar uchun eng oson va tez)
- Backend → **Render** (Node.js serverlarni bepul joylashtirish uchun)

> Muhim: bu men uchun avtomatik bajarib bo'lmaydigan jarayon — Vercel va
> Render'ga GitHub orqali ulanish, hisob ochish kabi qadamlarni
> o'zingiz bajarishingiz kerak. Quyida har bir qadam aniq yozilgan.

---

## 0-qadam — Kodni GitHub'ga yuklash

Vercel va Render kodni **GitHub repozitoriyasidan** oladi (ZIP fayldan
emas). Shuning uchun avval:

1. [github.com](https://github.com) da bepul hisob oching (bo'lmasa)
2. Yangi **repository** yarating (masalan `topobuv`)
3. Shu `topobuv` papkasini o'sha repoga yuklang:

```bash
cd topobuv
git init
git add .
git commit -m "TopObuv Uzbekistan"
git branch -M main
git remote add origin https://github.com/FOYDALANUVCHI_NOMI/topobuv.git
git push -u origin main
```

(`FOYDALANUVCHI_NOMI` o'rniga GitHub username'ingizni yozing)

---

## 1-qadam — Backend'ni Render'ga joylash

1. [render.com](https://render.com) da hisob oching (GitHub bilan kirish qulay)
2. **New +** → **Web Service** → GitHub repongizni tanlang
3. Sozlamalar:
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
4. **Environment** bo'limida quyidagilarni qo'shing:

   | Kalit | Qiymat |
   |---|---|
   | `MONGODB_URI` | MongoDB Atlas'dan olgan ulanish satringiz (`backend/README.md`dagi 1-qadamga qarang) |
   | `JWT_SECRET` | uzun tasodifiy satr (pastda ko'rsatilgan buyruq bilan yarating) |
   | `JWT_EXPIRES_IN` | `7d` |
   | `ADMIN_EMAIL` | `abdulboriymirzaaxmadov@gmail.com` |
   | `ADMIN_PASSWORD` | o'zingiz xohlagan parol |
   | `FRONTEND_ORIGIN` | 2-qadamda Vercel bergan manzil (hozircha bo'sh qoldiring, keyin qaytib to'ldirasiz) |

   `JWT_SECRET` yaratish uchun terminalda:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

5. **Create Web Service** tugmasini bosing. Bir necha daqiqadan so'ng
   sizga shunga o'xshash manzil beriladi:
   `https://topobuv-backend.onrender.com`

   Shu manzilni saqlab qo'ying — 2-qadamda kerak bo'ladi.

> **Eslatma:** Ma'lumotlar (foydalanuvchilar, mahsulotlar, buyurtmalar)
> endi **MongoDB Atlas'da** saqlanadi — Render bepul tarifida server
> qayta ishga tushsa ham (masalan yangi kod joylaganingizda) ular
> **yo'qolmaydi**. Faqat MongoDB Atlas'ning o'zi bepul M0 tarifda ozgina
> tezlik cheklovi bo'lishi mumkin, lekin bu kichik/o'rta loyihalar uchun
> yetarli.

---

## 2-qadam — Frontendni Vercel'ga joylash

1. [vercel.com](https://vercel.com) da hisob oching (GitHub bilan kirish qulay)
2. **Add New** → **Project** → GitHub repongizni tanlang
3. Sozlamalar:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite (avtomatik aniqlanadi)
   - **Build Command**: `npm run build` (standart)
   - **Output Directory**: `dist` (standart)
4. **Environment Variables** bo'limiga qo'shing:

   | Kalit | Qiymat |
   |---|---|
   | `VITE_API_URL` | 1-qadamda olingan Render manzili (masalan `https://topobuv-backend.onrender.com`) |

5. **Deploy** tugmasini bosing. Bir necha daqiqadan so'ng sizga
   manzil beriladi: `https://topobuv-sizning-nom.vercel.app`

---

## 3-qadam — Ikkalasini bir-biriga bog'lash

Render'dagi backend loyihangizga qayting → **Environment** →
`FRONTEND_ORIGIN` qiymatini Vercel bergan haqiqiy manzilga o'zgartiring
(masalan `https://topobuv-sizning-nom.vercel.app`), so'ng **Save**
qiling — Render avtomatik qayta ishga tushadi.

Shu qadamdan keyin saytingiz to'liq ishlaydi: `https://topobuv-sizning-nom.vercel.app`

---

## "Google'da chiqishi" haqida

Havolani istalgan kishiga yuborsangiz, brauzerda ochiladi — bu saytni
**internetga chiqarish**. Lekin uni Google qidiruvida chiqishi uchun
alohida vaqt kerak (Google saytni "kashf qilishi" uchun odatda bir necha
kundan bir necha haftagacha). Buni tezlashtirish uchun:

1. Saytni [Google Search Console](https://search.google.com/search-console)ga qo'shing (bepul)
2. Sitemap yoki asosiy sahifa URL'ini "so'rov yuborish" (Request Indexing) orqali yuboring

---

## Doimiy ma'lumotlar bazasi

Backend endi **MongoDB**ga ulangan (`backend/README.md`dagi 1-qadamga
qarang) — foydalanuvchilar, mahsulotlar va buyurtmalar hech qachon
o'chib ketmaydi, server qayta ishga tushirilsa ham.
