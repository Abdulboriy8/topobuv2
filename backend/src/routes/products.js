import { Router } from 'express';
import { listProducts, findProductById, createProduct, updateProduct, deleteProduct } from '../dbProducts.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public — anyone browsing the store needs to read the catalog.
router.get('/', async (req, res) => {
  const products = await listProducts();
  res.json({ products });
});

router.get('/:id', async (req, res) => {
  const product = await findProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
  res.json({ product });
});

// Everything below changes the catalog — admin only.
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const { name, category, price } = req.body || {};
  if (!name || !category || !price) {
    return res.status(400).json({ error: 'Nomi, kategoriyasi va narxi majburiy.' });
  }
  const product = await createProduct(req.body);
  res.status(201).json({ product });
});

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const product = await updateProduct(req.params.id, req.body || {});
  if (!product) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
  res.json({ product });
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const ok = await deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Mahsulot topilmadi.' });
  res.json({ ok: true });
});

export default router;
