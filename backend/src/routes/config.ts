import { Router } from 'express';
import fs from 'fs';
import path from 'path';

const router = Router();
export { router };

const APP_DATA_DIR = process.env.APP_DATA_DIR || '/var/lib/rustdash';
const CONFIG_PATH = path.join(APP_DATA_DIR, 'server-config.json');

router.get('/', (_req, res) => {
  if (!fs.existsSync(CONFIG_PATH)) fs.writeFileSync(CONFIG_PATH, JSON.stringify(defaultConfig(), null, 2));
  const data = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  res.json(data);
});

router.post('/', (req, res) => {
  const data = req.body || {};
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(data, null, 2));
  res.json({ ok: true });
});

function defaultConfig() {
  return {
    serverName: "My Rust Server",
    hostname: "0.0.0.0",
    port: 28015,
    rconPort: 28016,
    rconPassword: "changeme",
    worldSize: 3500,
    seed: 12345,
    maxPlayers: 50
  };
}
