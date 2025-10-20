import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { router as auth } from './routes/auth.js';
import { router as server } from './routes/server.js';
import { router as sched } from './routes/scheduler.js';
import { router as config } from './routes/config.js';
import { router as plugins } from './routes/plugins.js';
import { router as files } from './routes/files.js';
import { requireAuth } from './middleware/auth.js';
import { initDb } from './db/db.js';
import { initSchedulers } from './scheduler/engine.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const APP_PORT = parseInt(process.env.APP_PORT || '8080', 10);

app.use(helmet());
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.set('trust proxy', 1);

// CORS only for Nginx local proxy
app.use(cors({
  origin: true,
  credentials: true
}));

// Rate limit
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use(limiter);

// Initialize DB and schedulers
await initDb();
await initSchedulers();

// Routes
app.use('/api/auth', auth);
app.use('/api/server', requireAuth, server);
app.use('/api/scheduler', requireAuth, sched);
app.use('/api/config', requireAuth, config);
app.use('/api/plugins', requireAuth, plugins);
app.use('/api/files', requireAuth, files);

// Health
app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.listen(APP_PORT, '127.0.0.1', () => {
  console.log(`Backend listening on 127.0.0.1:${APP_PORT}`);
});
