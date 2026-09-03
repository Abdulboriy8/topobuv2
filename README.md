# TopObuv Uzbekistan

Erkaklar oyoq kiyimlari do'koni — to'liq sayt (React frontend) + haqiqiy
autentifikatsiya va ma'lumotlar backend'i (Node.js/Express + **MongoDB**)
bitta loyihada.

```
topobuv/
├── frontend/     — React + Vite sayt (mahsulotlar, savat, admin panel...)
├── backend/      — Express API + MongoDB (ro'yxatdan o'tish, mahsulotlar, buyurtmalar)
└── scripts/      — yordamchi skriptlar (.env fayllarni avtomatik yaratish)
```

## Tezkor boshlash

```bash
npm run setup     # ikkala paket uchun ham node_modules va .env yaratadi
```

`backend/.env` faylini oching va ikkitasini to'ldiring:

1. **`MONGODB_URI`** — bepul MongoDB Atlas cluster'ingizning ulanish satri.
   Qanday olishni bilmasangiz, [`backend/README.md`](./backend/README.md)dagi
   1-qadamni bosqichma-bosqich bajaring (5 daqiqa vaqt oladi).
2. **`JWT_SECRET`** — quyidagi buyruq bilan yarating:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

`backend/.env`da `ADMIN_EMAIL` va `ADMIN_PASSWORD` ham bor — server birinchi
marta ishga tushganda shu email/parol bilan **admin** hisobi avtomatik
yaratiladi (yoki, agar bu email bilan hisob allaqachon ro'yxatdan o'tgan
bo'lsa, u shunchaki admin darajasiga ko'tariladi). Saytda shu email/parol
bilan Sign in qilsangiz, avtomatik ravishda to'g'ridan-to'g'ri admin
panelga tushasiz. Birinchi kirishdan so'ng xavfsizlik uchun
`ADMIN_PASSWORD`ni `.env`dan olib tashlashingiz tavsiya etiladi.

So'ngra ikkalasini birga ishga tushiring:

```bash
npm run dev
```

Bu bitta buyruq bilan:
- backend'ni `http://localhost:4000` da,
- frontend'ni `http://localhost:5173` da

parallel ishga tushiradi (`concurrently` yordamida). Brauzerda
`http://localhost:5173` ni oching.

Backend terminalida `[mongo] MongoDB'ga ulanish muvaffaqiyatli o'rnatildi.`
qatorini ko'rmasangiz, server ishga tushmaydi — `MONGODB_URI` to'g'ri
ekanini tekshiring.

## Admin panelga kira olmayapsizmi?

Backend terminalida (`npm run dev` ishga tushgandan keyin) quyidagi
qatorlardan birini ko'rishingiz kerak:

```
[seedAdmin] Admin hisobi yaratildi: sizning@emailingiz
```
yoki
```
[seedAdmin] sizning@emailingiz admin darajasiga ko'tarildi.
```

Agar bu qatorlarni ko'rmasangiz yoki Sign in qilganda "Email yoki parol
noto'g'ri" chiqsa, quyidagilarni tekshiring:

1. **`backend/.env` fayli eski bo'lishi mumkin.** Agar bu loyihani ilgari
   yuklab olib `npm run setup`ni bajargan bo'lsangiz, o'sha `.env`da
   `MONGODB_URI`/`ADMIN_EMAIL`/`ADMIN_PASSWORD` bo'lmasligi mumkin.
   `npm run setup`ni qayta ishga tushiring — u endi mavjud `.env`ga
   yetishmayotgan qatorlarni avtomatik qo'shadi. Keyin backend'ni
   **qayta ishga tushiring** (`.env` faqat server yoqilganda o'qiladi).
2. **Bu email bilan avval oddiy Sign up qilgan bo'lsangiz**, u hisob
   allaqachon boshqa parol bilan yaratilgan bo'ladi — shunda `.env`dagi
   `ADMIN_PASSWORD` e'tiborga olinmaydi (faqat yangi hisob yaratilganda
   ishlatiladi), rol esa avtomatik admin qilib qo'yiladi. Shu holatda
   **o'sha paytda o'zingiz kiritgan parol** bilan kiring.
3. **Tozadan boshlamoqchi bo'lsangiz**, MongoDB Atlas'da **Browse
   Collections** orqali `users` kolleksiyasidagi hujjatni o'chiring va
   backend'ni qayta ishga tushiring — u `.env`dagi
   `ADMIN_EMAIL`/`ADMIN_PASSWORD` bilan admin hisobini noldan yaratadi.
4. Brauzer konsolida (F12 → Console/Network) xatolik bormi, tekshiring —
   masalan "Failed to fetch" chiqsa, backend ishlamayapti yoki
   `frontend/.env`dagi `VITE_API_URL` noto'g'ri degani.

## Bitta serverga yig'ish (production)

```bash
npm run build   # frontend/dist papkasini yaratadi
npm start       # backend shu build'ni o'zi xizmat qiladi — bitta port, bitta jarayon
```

`npm start`dan keyin butun sayt (frontend + API) `http://localhost:4000`
manzilida ishlaydi — alohida frontend serveri kerak emas.

## Ichki hujjatlar

- Backend API, MongoDB ulanishi va autentifikatsiya haqida: [`backend/README.md`](./backend/README.md)
- Frontend tuzilishi haqida: [`frontend/README.md`](./frontend/README.md)

## Muhim eslatma

Foydalanuvchilar, mahsulotlar va buyurtmalar **MongoDB'da** saqlanadi —
server qayta ishga tushirilsa ham ma'lumotlar yo'qolmaydi. Production'ga
chiqarishdan oldin `backend/README.md`dagi "Production uchun qo'shimcha
tavsiyalar" bo'limini o'qing (HTTPS, rate limiting va h.k.).


## Google orqali kirish

Google Sign In/Sign Up ishlashi uchun Google Cloud Console'da OAuth 2.0 Web Client yarating va quyidagilarni sozlang:

- Frontend `frontend/.env`: `VITE_GOOGLE_CLIENT_ID=...`
- Backend `backend/.env`: `GOOGLE_CLIENT_ID=...`
- Authorized JavaScript origin: saytingiz domeni (lokalda `http://localhost:5173`)

Google credential backendda tekshiriladi; foydalanuvchi mavjud bo‘lsa shu hisobga kiradi, bo‘lmasa yangi hisob yaratiladi.
