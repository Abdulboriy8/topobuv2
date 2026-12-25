import { Router } from 'express';
import { getSettings, updateSettings } from '../models/Setting.js';
import { aiEnabled } from './ai.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  res.json({ settings: { ...(await getSettings()), ai: aiEnabled() } });
});

router.put('/', requireAuth, requireAdmin, async (req, res) => {
  res.json({ settings: await updateSettings(req.body || {}) });
});

export default router;
