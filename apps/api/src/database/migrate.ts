import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { getApiEnv } from '../config/env.js';

async function runMigrations() {
  const env = getApiEnv();
  const pool = new Pool({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 4000 });
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const migrationsDir = path.join(__dirname, 'migrations');

  try {
    const files = (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          filename text PRIMARY KEY,
          applied_at timestamptz NOT NULL DEFAULT now()
        );
      `);

      for (const file of files) {
        const existing = await client.query<{ filename: string }>(
          'SELECT filename FROM schema_migrations WHERE filename = $1',
          [file],
        );
        if (existing.rowCount && existing.rowCount > 0) {
          continue;
        }
        const sqlText = await readFile(path.join(migrationsDir, file), 'utf-8');
        await client.query('BEGIN');
        try {
          await client.query(sqlText);
          await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
          await client.query('COMMIT');
          console.info(`[db:migrate] Applied ${file}`);
        } catch (err) {
          await client.query('ROLLBACK');
          throw err;
        }
      }
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

runMigrations().catch((err) => {
  console.error('[db:migrate] Migration failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
