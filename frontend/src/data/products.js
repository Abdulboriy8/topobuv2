// Product data now lives on the backend (see /api/products) so that admin
// changes (add/edit/delete/stock) are real and show up for every customer.
// This file only keeps the static reference data used to build filters and
// the admin "add product" form, plus small display helpers.

export const CATEGORIES = [
  { id: 'sport', name: 'Sport', count: 138 },
  { id: 'kundalik', name: 'Kundalik', count: 156 },
  { id: 'ishchi', name: 'Ishchi', count: 64 },
  { id: 'klassik', name: 'Klassik', count: 72 },
  { id: 'sandal', name: 'Sandallar', count: 98 },
  { id: 'aksiya', name: 'Aksiya', count: 24 },
];

export const COLORS = [
  { id: 'black', hex: '#1c1c1c' },
  { id: 'white', hex: '#eae6da' },
  { id: 'brown', hex: '#6b4a30' },
  { id: 'gray', hex: '#8a8577' },
  { id: 'red', hex: '#8c3a2f' },
  { id: 'navy', hex: '#2c3a52' },
];

export const SIZES = [39, 40, 41, 42, 43, 44, 45, 46];

export const REGIONS = ['Toshkent shahri', 'Toshkent viloyati', 'Andijon', "Farg'ona", 'Namangan', 'Samarqand', 'Buxoro', 'Navoiy', 'Qashqadaryo', 'Surxondaryo', 'Jizzax', 'Sirdaryo', 'Xorazm', "Qoraqalpog'iston"];

export const isOnSale = (p) => p.badge === 'sale' || !!p.oldPrice;

export const NEWS = [
  { emoji: '🆕', date: '2026-yil, avgust', title: 'Yangi kuzgi kolleksiya taqdim etildi', body: "Bu mavsum uchun mo'ljallangan yangi ishchi va klassik poyabzallar assortimenti do'konlarimizga keldi." },
  { emoji: '🏷️', date: '2026-yil, iyul', title: 'Yozgi aksiya — 20% gacha chegirma', body: "Tanlangan sandal va krossovka modellariga mavsum yakuniga qadar amal qiluvchi chegirmalar e'lon qilindi." },
  { emoji: '🚚', date: '2026-yil, iyun', title: "Toshkent bo'ylab bepul yetkazib berish", body: "Endi 500 000 so'mdan yuqori xaridlarda Toshkent shahri bo'ylab yetkazib berish xizmati bepul." },
];

export const fmt = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ') + " so'm";
