import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';

const router = Router();
export { router };

const RUST_SERVER_DIR = process.env.RUST_SERVER_DIR || '/opt/rustserver';

router.get('/status', (_req, res) => {
  exec('systemctl is-active rust-server', (err, stdout) => {
    const status = (stdout || '').trim();
    const installed = fs.existsSync(path.join(RUST_SERVER_DIR, 'RustDedicated')) || fs.existsSync(path.join(RUST_SERVER_DIR, 'RustDedicated.exe'));
    res.json({ installed, status });
  });
});

router.post('/start', (_req, res) => {
  exec('sudo systemctl start rust-server', (err, _stdout, stderr) => {
    if (err) return res.status(500).json({ error: stderr || err.message });
    res.json({ ok: true });
  });
});
router.post('/stop', (_req, res) => {
  exec('sudo systemctl stop rust-server', (err, _stdout, stderr) => {
    if (err) return res.status(500).json({ error: stderr || err.message });
    res.json({ ok: true });
  });
});
router.post('/restart', (_req, res) => {
  exec('sudo systemctl restart rust-server', (err, _stdout, stderr) => {
    if (err) return res.status(500).json({ error: stderr || err.message });
    res.json({ ok: true });
  });
});

// Install flow - simple trigger
router.post('/install', (_req, res) => {
  exec('sudo /opt/rustdash-app/scripts/install_rust_server.sh', (err, stdout, stderr) => {
    if (err) return res.status(500).json({ error: stderr || err.message });
    res.json({ ok: true, log: stdout });
  });
});
