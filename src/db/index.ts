import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { env } from '../config/env.js';
import * as schema from './schema.js';

export type AppDatabase = BetterSQLite3Database<typeof schema>;

/**
 * Opens a SQLite database at `dbPath`, ensures the `tracked_repos` table exists,
 * and returns a Drizzle ORM instance alongside the underlying `better-sqlite3` handle.
 */
export function createDb(dbPath: string = env.DATABASE_URL): {
  db: AppDatabase;
  sqlite: Database.Database;
} {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const sqlite = new Database(dbPath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS tracked_repos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      org TEXT NOT NULL,
      name TEXT NOT NULL,
      full_name TEXT NOT NULL UNIQUE,
      description TEXT,
      lead_discord_id TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
    );
    CREATE TABLE IF NOT EXISTS project_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repo_id INTEGER NOT NULL REFERENCES tracked_repos(id) ON DELETE CASCADE,
      discord_id TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      created_at TEXT NOT NULL DEFAULT (CURRENT_TIMESTAMP)
    );
  `);

  const db = drizzle(sqlite, { schema });
  return { db, sqlite };
}

const defaultConnection = createDb();
export const db: AppDatabase = defaultConnection.db;
export const sqlite: Database.Database = defaultConnection.sqlite;
