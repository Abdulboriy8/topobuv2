// Savat summasi: mahsulotlar, promokod va yetkazib berish.
// Xuddi shu hisob backend/src/utils/pricing.js da ham bor (server o‘zi qayta hisoblaydi) — ikkalasi bir xil bo'lishi kerak.
export function computeTotals({ lines, promoPercent = 0, settings = {}, fulfillment = 'delivery', giftWrap = false, points = 0 }) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

  const pct = Math.min(90, Math.max(0, Number(promoPercent) || 0));
  const promoDiscount = Math.round((subtotal * pct) / 100);
  const goods = subtotal - promoDiscount;

  const freeFrom = Number(settings.freeFrom) || 0;
  const deliveryPrice = Number(settings.deliveryPrice) || 0;
  const delivery = fulfillment === 'pickup' || subtotal === 0 || (freeFrom > 0 && goods >= freeFrom) ? 0 : deliveryPrice;

  const giftPrice = giftWrap && subtotal > 0 ? Number(settings.giftWrapPrice) || 0 : 0;
  // Ballar bilan tovar summasining faqat bir qismini yopish mumkin (sozlamadagi foiz).
  const pointsAvail = Math.max(0, Math.min(Number(points) || 0, Math.floor((goods * (Number(settings.maxPointsPercent) || 0)) / 100)));

  return { subtotal, promoDiscount, goods, delivery, giftPrice, pointsUsed: pointsAvail, total: goods + delivery + giftPrice - pointsAvail };
}
