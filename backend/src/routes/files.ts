import { Router } from 'express';
import fs from 'fs';
import path from 'path';

export const router = Router();

const ROOT = process.env.RUST_SERVER_DIR || '/opt/rustserver';
const SAFE_ROOT = path.resolve(ROOT);

function safeJoin(p: string) {
  const resolved = path.resolve(SAFE_ROOT, p || '');
  if (!resolved.startsWith(SAFE_ROOT)) throw new Error('path traversal');
  return resolved;
}

router.get('/tree', (req, res) => {
  const rel = (req.query.path as string) || '.';
  const dir = safeJoin(rel);
  const out: any[] = [];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    out.push({ name: f.name, isDir: f.isDirectory() });
  }
  res.json({ path: rel, entries: out });
});

router.get('/read', (req, res) => {
  const rel = (req.query.path as string);
  if (!rel) return res.status(400).json({ error: 'path required' });
  const fp = safeJoin(rel);
  const stat = fs.statSync(fp);
  if (stat.isDirectory()) return res.status(400).json({ error: 'is a directory' });
  const sz = stat.size;
  if (sz > 1024*1024) return res.status(400).json({ error: 'file too large' });
  const content = fs.readFileSync(fp, 'utf-8');
  res.json({ path: rel, content });
});

router.post('/write', (req, res) => {
  const { path: rel, content } = req.body || {};
  if (!rel) return res.status(400).json({ error: 'path required' });
  const fp = safeJoin(rel);
  fs.writeFileSync(fp, content || '', 'utf-8');
  res.json({ ok: true });
});
