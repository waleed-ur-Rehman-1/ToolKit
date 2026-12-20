import { Router } from 'express';
import Favorite from '../models/Favorite.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const favs = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(favs.map((f) => f.slug));
  } catch (e) {
    next(e);
  }
});

router.post('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;
    await Favorite.updateOne(
      { user: req.user._id, slug },
      { $setOnInsert: { user: req.user._id, slug } },
      { upsert: true }
    );
    res.json({ ok: true, slug, favorited: true });
  } catch (e) {
    next(e);
  }
});

router.delete('/:slug', async (req, res, next) => {
  try {
    await Favorite.deleteOne({ user: req.user._id, slug: req.params.slug });
    res.json({ ok: true, slug: req.params.slug, favorited: false });
  } catch (e) {
    next(e);
  }
});

export default router;