import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const connectionString =
  process.env.DATABASE_URL ||
  'postgres://workflow_user:workflow_pass@localhost:5432/workflow_db';

export const pool = new Pool({
  connectionString,
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS workflows (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      trigger TEXT DEFAULT 'manual',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS workflow_runs (
      id SERIAL PRIMARY KEY,
      workflow_id INT NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
      status TEXT DEFAULT 'running',
      result TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}
