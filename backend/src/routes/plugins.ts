import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

const router = Router();
export { router };

const RUST_SERVER_DIR = process.env.RUST_SERVER_DIR || '/opt/rustserver';
const pluginsDir = path.join(RUST_SERVER_DIR, 'oxide', 'plugins');
const disabledDir = path.join(RUST_SERVER_DIR, 'oxide', 'plugins_disabled');
const upload = multer({ dest: '/tmp', limits: { fileSize: 5 * 1024 * 1024 } });

function ensureDirs() {
  if (!fs.existsSync(pluginsDir)) fs.mkdirSync(pluginsDir, { recursive: true, mode: 0o755 });
  if (!fs.existsSync(disabledDir)) fs.mkdirSync(disabledDir, { recursive: true, mode: 0o755 });
}

router.get('/', (_req, res) => {
  ensureDirs();
  const list = (dir: string, enabled: boolean) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.cs')).map(f => ({ name: f, enabled })) : []);
  res.json([...list(pluginsDir, true), ...list(disabledDir, false)]);
});

router.post('/upload', upload.single('plugin'), (req, res) => {
  ensureDirs();
  const tmp = req.file?.path;
  const original = req.file?.originalname || 'plugin.cs';
  if (!tmp) return res.status(400).json({ error: 'No file' });
  const dest = path.join(pluginsDir, original);
  fs.renameSync(tmp, dest);
  res.json({ ok: true, name: original });
});

router.post('/:name/enable', (req, res) => {
  ensureDirs();
  const name = req.params.name;
  const from = path.join(disabledDir, name);
  const to = path.join(pluginsDir, name);
  if (fs.existsSync(from)) fs.renameSync(from, to);
  res.json({ ok: true });
});

router.post('/:name/disable', (req, res) => {
  ensureDirs();
  const name = req.params.name;
  const from = path.join(pluginsDir, name);
  const to = path.join(disabledDir, name);
  if (fs.existsSync(from)) fs.renameSync(from, to);
  res.json({ ok: true });
});

router.delete('/:name', (req, res) => {
  ensureDirs();
  const name = req.params.name;
  const p1 = path.join(pluginsDir, name);
  const p2 = path.join(disabledDir, name);
  if (fs.existsSync(p1)) fs.rmSync(p1);
  if (fs.existsSync(p2)) fs.rmSync(p2);
  res.json({ ok: true });
});
