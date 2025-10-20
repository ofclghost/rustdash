import { Router } from 'express';
import { getDb } from '../db/db.js';
import { initSchedulers } from '../scheduler/engine.js';

export const router = Router();

router.get('/', (_req, res) => {
  const rows = getDb().prepare('SELECT * FROM schedules').all();
  res.json(rows);
});

router.post('/', async (req, res) => {
  const { type, mode, cron, interval_minutes, enabled } = req.body || {};
  if (!type || !mode) return res.status(400).json({ error: 'type and mode required' });
  getDb().prepare('INSERT INTO schedules (type, mode, cron, interval_minutes, enabled) VALUES (?,?,?,?,?)')
    .run(type, mode, cron||null, interval_minutes||null, enabled?1:0);
  await initSchedulers();
  res.json({ ok: true });
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { type, mode, cron, interval_minutes, enabled } = req.body || {};
  getDb().prepare('UPDATE schedules SET type=?, mode=?, cron=?, interval_minutes=?, enabled=? WHERE id=?')
    .run(type, mode, cron||null, interval_minutes||null, enabled?1:0, id);
  await initSchedulers();
  res.json({ ok: true });
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  getDb().prepare('DELETE FROM schedules WHERE id=?').run(id);
  await initSchedulers();
  res.json({ ok: true });
});
