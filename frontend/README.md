# TopObuv Uzbekistan — Frontend

React + Vite bilan qurilgan to'liq ishlaydigan onlayn oyoq kiyimlar do'koni.

> Bu paket `topobuv` loyihasining bir qismi. Ikkala paketni (frontend +
> backend) birga ishga tushirish uchun repo ildizidagi
> [`../README.md`](../README.md) ga qarang.

## Papka tuzilishi

```
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            # kirish nuqtasi
    ├── App.jsx             # asosiy komponent — sahifalar, auth holati, savat va h.k.
    ├── api.js              # backend bilan gaplashadigan HTTP klient
    ├── styles.css          # umumiy dizayn (rang, shrift, layout, tungi/kunduzgi rejim)
    ├── icons.jsx           # SVG ikonkalar
    ├── shoeArt.jsx         # mahsulot rasmlari o'rnidagi original vektor grafika
    ├── i18n/
    │   └── translations.js # UZ/RU/EN tarjimalar
    ├── data/
    │   └── products.js     # mahsulotlar, kategoriyalar, yangiliklar ma'lumotlari
    ├── components/
    │   ├── Header.jsx      # navigatsiya, qidiruv, tema/til almashtirgich, profil menyusi
    │   ├── Footer.jsx
    │   ├── ProductCard.jsx
    │   ├── CartPanel.jsx
    │   ├── Charts.jsx      # admin panel uchun SVG grafiklar
    │   └── Toast.jsx
    └── pages/
        ├── Home.jsx
        ├── Products.jsx
        ├── About.jsx
        ├── News.jsx
        ├── Contact.jsx
        ├── SignIn.jsx / SignUp.jsx   # haqiqiy backend API'ga ulangan
        └── Admin.jsx        # boshqaruv paneli (statistika, buyurtmalar, mahsulotlar)
```

## Ishga tushirish

```bash
npm install
cp .env.example .env   # VITE_API_URL — backend manzili
npm run dev
```

So'ngra brauzerda `http://localhost:5173` manzilini oching. Backend ham
ishga tushirilgan bo'lishi kerak (`../backend`), aks holda Sign in/Sign up
xato beradi.

## Production uchun build

```bash
npm run build
```

`dist/` papkasi yaratiladi. Buni `../backend` avtomatik aniqlab, o'zi xizmat
qila oladi (repo ildizidagi `npm start`), yoki istalgan static hosting'ga
yuklash mumkin.

## Imkoniyatlar

- **Autentifikatsiya** — Sign in/Sign up haqiqiy backend'ga ulangan, saytga faqat kirgandan keyin ruxsat
- **Tungi/kunduzgi rejim** va **UZ/RU/EN til almashtirgich** — sozlamalar saqlanadi
- Bosh sahifa, Mahsulotlar, Yangiliklar, Biz haqimizda, Aloqa sahifalari orasida navigatsiya
- Mahsulotlarni kategoriya, o'lcham, rang va narx bo'yicha filtrlash, saralash, sahifalash
- Savat (miqdorni o'zgartirish, o'chirish, jami narx), sevimlilar ro'yxati, qidiruv
- **Admin panel** — statistika, daromad/buyurtma grafiklar, so'nggi buyurtmalar va kam ombordagi mahsulotlar jadvali
- Mobil versiya uchun moslashuvchan (responsive) dizayn
