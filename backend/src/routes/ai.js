import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { listProducts } from '../dbProducts.js';

// AI maslahatchi: mijoz yozadi, Claude katalogdan mos poyabzalni tavsiya qiladi.
// Ishlashi uchun backend/.env da ANTHROPIC_API_KEY bo'lishi kerak.
const router = Router();
const MODEL = process.env.AI_MODEL || 'claude-opus-5-5';

// Anthropic kalitlari "sk-ant-" bilan boshlanadi; boshqa kalit bo'lsa AI o'chiq turadi.
export const aiEnabled = () => /^sk-ant-/.test(process.env.ANTHROPIC_API_KEY || '');

let client = null;
function getClient() {
  if (!aiEnabled()) return null;
  if (!client) client = new Anthropic();
  return client;
}

// Oddiy cheklov: bitta IP dan daqiqasiga 8 ta so'rov.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 8;
}

const LANG_NAME = { uz: "o'zbek (lotin)", ru: 'rus', en: 'ingliz' };

function catalogText(products) {
  return products
    .filter((p) => p.stock > 0)
    .map((p) => `id=${p.id} | ${p.name} | kategoriya: ${p.category} | ${p.price} so'm${p.oldPrice ? ` (eski narx ${p.oldPrice})` : ''} | o'lchamlar: ${(p.sizes || []).join(',') || '—'} | ranglar: ${(p.colors || []).join(',') || '—'} | reyting ${p.rating}`)
    .join('\n');
}

router.post('/chat', async (req, res) => {
  const ai = getClient();
  if (!ai) return res.status(503).json({ error: 'AI maslahatchi hozircha sozlanmagan.' });
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'too_many' });

  const lang = ['uz', 'ru', 'en'].includes(req.body?.lang) ? req.body.lang : 'uz';
  const raw = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const messages = raw
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1500) }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Xabar bo‘sh.' });
  }

  const products = await listProducts();
  const system = `Siz TopObuv Uzbekistan erkaklar poyabzali do'konining onlayn maslahatchisisiz. Mijozga uning ehtiyojiga (qayerda kiyadi, fasl, uslub, o'lcham, byudjet) qarab katalogdan mos poyabzal tanlashga yordam bering.

Qoidalar:
- Faqat ${LANG_NAME[lang]} tilida, qisqa va samimiy javob bering (3–6 jumla).
- Faqat quyidagi katalogdagi, omborda bor mahsulotlarni tavsiya qiling; narx va o'lchamni katalogdagidek ayting, o'ylab topmang.
- Tavsiya qilgan har bir mahsulot uchun javob oxirida alohida qatorda [[id]] yozing (masalan [[${products[0]?.id || 'abc123'}]]), ko'pi bilan 3 ta.
- Ma'lumot yetmasa, bitta aniqlashtiruvchi savol bering.
- Poyabzal, buyurtma, yetkazib berish va do'konga aloqasi yo'q savollarga muloyimlik bilan javob bermang va suhbatni poyabzal tanlashga qaytaring.

Katalog:
${catalogText(products)}`;

  try {
    const response = await ai.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system,
      messages,
    });

    if (response.stop_reason === 'refusal') return res.json({ reply: '', refused: true, productIds: [] });

    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    const ids = [...text.matchAll(/\[\[([a-zA-Z0-9]+)\]\]/g)].map((m) => m[1]);
    const known = new Set(products.map((p) => p.id));
    const productIds = [...new Set(ids)].filter((id) => known.has(id)).slice(0, 3);
    const reply = text.replace(/\[\[[a-zA-Z0-9]+\]\]/g, '').replace(/\n{3,}/g, '\n\n').trim();
    res.json({ reply, productIds });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: 'too_many' });
    if (err instanceof Anthropic.AuthenticationError) console.error('[ai] ANTHROPIC_API_KEY noto‘g‘ri.');
    else console.error('[ai]', err?.status || '', err?.message || err);
    res.status(502).json({ error: 'AI javob bera olmadi.' });
  }
});

// Rasm bo'yicha qidiruv: mijoz poyabzal rasmini yuboradi, Claude rasmni ko'rib
// katalogdan eng o'xshash modellarni tanlaydi.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

router.post('/photo', async (req, res) => {
  const ai = getClient();
  if (!ai) return res.status(503).json({ error: 'AI maslahatchi hozircha sozlanmagan.' });
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'too_many' });

  const lang = ['uz', 'ru', 'en'].includes(req.body?.lang) ? req.body.lang : 'uz';
  const mediaType = String(req.body?.mediaType || '');
  const data = String(req.body?.image || '').replace(/^data:[^,]+,/, '');
  if (!IMAGE_TYPES.includes(mediaType) || !data || !/^[A-Za-z0-9+/=]+$/.test(data)) {
    return res.status(400).json({ error: 'Rasm noto‘g‘ri.' });
  }
  if (data.length > 5_000_000) return res.status(413).json({ error: 'Rasm juda katta.' });

  const products = await listProducts();
  const system = `Siz TopObuv Uzbekistan erkaklar poyabzali do'konining rasm bo'yicha qidiruv yordamchisisiz. Mijoz rasm yuboradi; siz rasmdagi poyabzal turini, uslubini va rangini aniqlab, katalogdan eng o'xshash modellarni tanlaysiz.

Qoidalar:
- Faqat ${LANG_NAME[lang]} tilida, 1–2 jumlada rasmda nima ko'rganingizni yozing (masalan: "Qora charm klassik tufli").
- So'ng katalogdan eng o'xshash, omborda bor modellarni tanlang: har birini alohida qatorda [[id]] ko'rinishida, eng o'xshashidan boshlab, ko'pi bilan 6 ta.
- Rasmda poyabzal bo'lmasa, buni qisqa ayting va hech qanday [[id]] yozmang.
- Rasmdagi odamlar haqida hech narsa demang.

Katalog:
${catalogText(products)}`;

  try {
    const response = await ai.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      system,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data } },
          { type: 'text', text: 'Shu rasmdagiga o‘xshash poyabzal toping.' },
        ],
      }],
    });

    if (response.stop_reason === 'refusal') return res.json({ description: '', productIds: [] });

    const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    const known = new Set(products.map((p) => p.id));
    const productIds = [...new Set([...text.matchAll(/\[\[([a-zA-Z0-9]+)\]\]/g)].map((m) => m[1]))].filter((id) => known.has(id)).slice(0, 6);
    const description = text.replace(/\[\[[a-zA-Z0-9]+\]\]/g, '').replace(/\n{2,}/g, '\n').trim();
    res.json({ description, productIds });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: 'too_many' });
    console.error('[ai/photo]', err?.status || '', err?.message || err);
    res.status(502).json({ error: 'AI javob bera olmadi.' });
  }
});

export default router;
