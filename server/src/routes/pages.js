import { Router } from 'express';
import crypto from 'node:crypto';
import Page from '../models/Page.js';

const router = Router();
const newSlug = () => crypto.randomBytes(6).toString('hex');

router.post('/', async (req, res, next) => {
  try {
    const { type, content } = req.body || {};
    if (!type || !content) return res.status(400).json({ message: 'type and content required' });
    const slug = newSlug();
    const editToken = crypto.randomBytes(16).toString('hex');
    await Page.create({ slug, type, content, editToken });
    res.status(201).json({ slug, editToken });
  } catch (e) {
    next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const type = req.query.type;
    const q = type ? { type } : {};
    const pages = await Page.find(q).sort({ createdAt: -1 }).limit(60);
    res.json(pages.map((p) => ({ slug: p.slug, type: p.type, content: p.content, createdAt: p.createdAt })));
  } catch (e) {
    next(e);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: 'Page not found' });
    res.json({ slug: page.slug, type: page.type, content: page.content });
  } catch (e) {
    next(e);
  }
});

router.put('/:slug', async (req, res, next) => {
  try {
    const { editToken, content } = req.body || {};
    const page = await Page.findOne({ slug: req.params.slug });
    if (!page) return res.status(404).json({ message: 'Page not found' });
    if (page.editToken !== editToken) return res.status(403).json({ message: 'Invalid edit token' });
    page.content = content;
    await page.save();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;