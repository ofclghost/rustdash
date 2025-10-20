import { initDb } from './db.js';
(async () => { await initDb(); console.log('DB ready'); })();
