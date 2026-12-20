import 'dotenv/config';                    // ⚠️ MUST be first — side-effect import loads .env before any other module reads process.env
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import favoriteRoutes from './routes/favorites.js';
import historyRoutes from './routes/history.js';
import aiRoutes from './routes/ai.js';
import utilRoutes from './routes/util.js';
import pageRoutes from './routes/pages.js';

/* ───────────── Startup diagnostics ───────────── */
console.log('🚀 Boot:', new Date().toISOString());
console.log('   NODE_ENV           =', process.env.NODE_ENV || 'undefined');
console.log('   PORT               =', process.env.PORT || 'undefined (default 5000)');
console.log('   MONGO_URI          =', process.env.MONGO_URI ? 'set ✅' : 'MISSING ❌');
console.log('   JWT_SECRET         =', process.env.JWT_SECRET ? 'set ✅' : 'MISSING ❌');
console.log('   JWT_REFRESH_SECRET =', process.env.JWT_REFRESH_SECRET ? 'set ✅' : 'MISSING ❌');
console.log('   CLIENT_URL         =', process.env.CLIENT_URL || 'not set');

const app = express();

/* ───────────── CORS ───────────── */
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,https://localhost')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // No Origin header = curl, Postman, native mobile apps (Capacitor) — allow
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    // Dev convenience: any localhost port during development
    if (process.env.NODE_ENV !== 'production' && /^https?:\/\/localhost(:\d+)?$/.test(origin)) {
      return cb(null, true);
    }
    cb(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '8mb' }));
app.use(morgan('dev'));

/* ───────────── Health check (now reports DB status) ───────────── */
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'NonaFile API',
    env: process.env.NODE_ENV,
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    time: new Date().toISOString(),
  });
});

/* ───────────── Routes ───────────── */
app.use('/api/auth', authRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/util', utilRoutes);
app.use('/api/pages', pageRoutes);

/* ───────────── 404 + error handler ───────────── */
app.use((_req, res) => res.status(404).json({ message: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error('❌ Unhandled error:', err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

/* ───────────── Boot ───────────── */
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => {
      console.log(`✅ Server listening on port ${PORT}`);
    });
  })
  .catch((e) => {
    console.error('❌ MongoDB connection failed:', e.message);
    console.error('   Full error:', e);
    process.exit(1);
  });