import { Router } from 'express';
import History from '../models/History.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const items = await History.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json(items.map((h) => ({ slug: h.slug, at: h.createdAt })));
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { slug } = req.body;
    if (!slug) return res.status(400).json({ message: 'slug required' });
    await History.create({ user: req.user._id, slug });
    const count = await History.countDocuments({ user: req.user._id });
    if (count > 100) {
      const oldest = await History.find({ user: req.user._id })
        .sort({ createdAt: 1 })
        .limit(count - 100)
        .select('_id');
      await History.deleteMany({ _id: { $in: oldest.map((o) => o._id) } });
    }
    res.status(201).json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;