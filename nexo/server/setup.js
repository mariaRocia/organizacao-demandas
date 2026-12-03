import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import { dbOptions } from './db.js';
import { seedDemands } from '../shared/domain.js';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export async function initializeDatabase({ createDatabase = true } = {}) {
  const name = dbOptions.database;
  if (!/^[a-zA-Z0-9_]+$/.test(name)) throw new Error('DB_NAME deve usar apenas letras, números e sublinhado.');
  const connection = await mysql.createConnection({ ...dbOptions, database: createDatabase ? undefined : name, multipleStatements: false });
  try {
    if (createDatabase) {
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      await connection.changeUser({ database: name });
    }
    const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
    for (const statement of sql.split(';').map(s => s.trim()).filter(Boolean)) await connection.query(statement);
    await connection.beginTransaction();
    try {
      const [[applied]] = await connection.execute('SELECT version FROM schema_migrations WHERE version=? FOR UPDATE', ['initial-seed-v1']);
      if (!applied) {
        const [[{ total }]] = await connection.query('SELECT COUNT(*) AS total FROM demands');
        if (total === 0) {
          for (const d of seedDemands) {
            await connection.execute('INSERT INTO demands (title,description,sector,requester,assignee,status,impact,urgency,due_date,blocked,blocker,history,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
              [d.title,d.description,d.sector,d.requester,d.assignee,d.status,d.impact,d.urgency,d.dueDate,d.blocked,d.blocker,JSON.stringify(d.history),new Date(d.createdAt),new Date(d.updatedAt)]);
          }
        }
        await connection.execute('INSERT INTO schema_migrations (version) VALUES (?)', ['initial-seed-v1']);
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    }
    console.log(`Banco ${name} preparado. Os dados existentes foram preservados.`);
  } finally { await connection.end(); }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) await initializeDatabase();
