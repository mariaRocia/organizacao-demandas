import { pool } from './db.js';
import { createApi } from './app.js';
import { initializeDatabase } from './setup.js';
import { resolve } from 'node:path';

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '127.0.0.1';
const staticDirectory = process.env.STATIC_DIR ? resolve(process.env.STATIC_DIR) : undefined;
if (process.env.DB_AUTO_SETUP === 'true') await initializeDatabase({ createDatabase: false });
const server = createApi(pool, { staticDirectory }).listen(port, host, () => console.log(`Nexo disponível em http://${host}:${port}`));
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  const timeout = setTimeout(() => process.exit(1), 15_000);
  timeout.unref();
  await new Promise(resolve => server.close(resolve));
  await pool.end();
  clearTimeout(timeout);
}
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
