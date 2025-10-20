import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const APP_DATA_DIR = process.env.APP_DATA_DIR || '/var/lib/rustdash';
const DB_PATH = path.join(APP_DATA_DIR, 'app.db');

let db: Database.Database;

export function getDb() {
  return db;
}

export async function initDb() {
  if (!fs.existsSync(APP_DATA_DIR)) fs.mkdirSync(APP_DATA_DIR, { recursive: true, mode: 0o750 });
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY,
      type TEXT NOT NULL,
      mode TEXT NOT NULL,
      cron TEXT,
      interval_minutes INTEGER,
      enabled INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY,
      ts TEXT NOT NULL,
      level TEXT NOT NULL,
      message TEXT NOT NULL
    );
  `);

  // Seed admin user if not exists
  const hasUser = db.prepare('SELECT COUNT(*) as c FROM users').get() as any;
  if (hasUser.c === 0) {
    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const pass = process.env.ADMIN_PASSWORD || 'ChangeMeStrong!';
    const bcrypt = await import('bcryptjs');
    const hash = bcrypt.default.hashSync(pass, 10);
    db.prepare('INSERT INTO users (email, password_hash, created_at) VALUES (?,?,?)')
      .run(email, hash, new Date().toISOString());
    console.log('Seeded admin user:', email);
  }
}
