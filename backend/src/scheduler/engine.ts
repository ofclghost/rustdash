import cron from 'node-cron';
import { getDb } from '../db/db.js';
import fs from 'fs';
import path from 'path';
import { firstThursdayAt1900UTC } from '../util/firstThursday.js';
import { exec } from 'child_process';

const RUST_SERVER_DIR = process.env.RUST_SERVER_DIR || '/opt/rustserver';
const APP_DATA_DIR = process.env.APP_DATA_DIR || '/var/lib/rustdash';

let tasks: cron.ScheduledTask[] = [];

function log(level: string, message: string) {
  const db = getDb();
  db.prepare('INSERT INTO logs (ts, level, message) VALUES (?,?,?)')
    .run(new Date().toISOString(), level, message);
  console.log(`[${level}] ${message}`);
}

function scheduleIntervalRestart(minutes: number) {
  const spec = `*/${Math.max(1, minutes)} * * * *`;
  const task = cron.schedule(spec, () => triggerRestart('Scheduled interval restart'));
  tasks.push(task);
}

function scheduleSpecific(cronExpr: string, kind: 'restart'|'mapwipe'|'bpwipe') {
  const task = cron.schedule(cronExpr, () => {
    if (kind === 'restart') triggerRestart('Scheduled restart');
    if (kind === 'mapwipe') triggerWipe('map');
    if (kind === 'bpwipe') triggerWipe('map+bp');
  });
  tasks.push(task);
}

function scheduleForcedWipe() {
  const now = new Date();
  const target = firstThursdayAt1900UTC(now.getUTCFullYear(), now.getUTCMonth()+1);
  const cronExpr = `${target.getUTCMinutes()} ${target.getUTCHours()} ${target.getUTCDate()} ${target.getUTCMonth()+1} *`;
  const task = cron.schedule(cronExpr, () => triggerWipe('map+bp', true));
  tasks.push(task);
  log('info', `Forced wipe scheduled for ${target.toISOString()}`);
}

export async function initSchedulers() {
  // Clear previous
  tasks.forEach(t => t.stop());
  tasks = [];

  const db = getDb();
  const rows = db.prepare('SELECT * FROM schedules WHERE enabled=1').all() as any[];
  for (const s of rows) {
    if (s.type === 'restart') {
      if (s.mode === 'interval' && s.interval_minutes) scheduleIntervalRestart(s.interval_minutes);
      if (s.mode === 'specific' && s.cron) scheduleSpecific(s.cron, 'restart');
    } else if (s.type === 'mapwipe') {
      if (s.mode === 'specific' && s.cron) scheduleSpecific(s.cron, 'mapwipe');
    } else if (s.type === 'bpwipe') {
      if (s.mode === 'specific' && s.cron) scheduleSpecific(s.cron, 'bpwipe');
      if (s.mode === 'forcedwipe') scheduleForcedWipe();
    }
  }
}

export function triggerRestart(reason: string) {
  log('info', `Restart requested: ${reason}`);
  // systemd restart rust-server (which runs update before start)
  exec('sudo systemctl restart rust-server', (err, stdout, stderr) => {
    if (err) log('error', `Restart failed: ${stderr || err.message}`);
    else log('info', 'Restart successful');
  });
}

export function triggerWipe(mode: 'map'|'map+bp', forced=false) {
  const wipeDir = path.join(APP_DATA_DIR, 'wipes');
  if (!fs.existsSync(wipeDir)) fs.mkdirSync(wipeDir, { recursive: true, mode: 0o750 });
  fs.writeFileSync(path.join(wipeDir, `${new Date().toISOString()}_${mode}${forced?'_forced':''}.log`), 'wipe marker');
  log('info', `Wipe requested: ${mode}${forced?' (forced)':''}`);
  // Wipe implementation: delete save files and optionally blueprints, then restart
  const saveDir = path.join(RUST_SERVER_DIR, 'server', 'my_server_identity');
  try {
    if (fs.existsSync(saveDir)) {
      for (const f of fs.readdirSync(saveDir)) {
        const fp = path.join(saveDir, f);
        if (f.endsWith('.map') || f.endsWith('.sav') || f.endsWith('.db')) {
          try { fs.rmSync(fp, { force: true }); } catch {}
        }
        if (mode === 'map+bp' && (f.toLowerCase().includes('player') || f.endsWith('.db'))) {
          try { fs.rmSync(fp, { force: true }); } catch {}
        }
      }
    }
  } catch {}
  exec('sudo systemctl restart rust-server', (err) => {
    if (err) log('error', `Post-wipe restart failed: ${err.message}`);
  });
}
