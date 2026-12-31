import Database from 'better-sqlite3';
import path from 'path';
import { randomUUID } from 'crypto';

export interface Bite {
  id: string;
  category: string;
  title: string;
  body: string;
  actionable: string;
  source: string | null;
  depth: 1 | 2 | 3;
  createdAt: number;
  saved: boolean;
}

export interface PushSubscription {
  id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
  createdAt: number;
}

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(path.join(process.cwd(), 'berd.db'));
    _db.pragma('journal_mode = WAL');
    _db.exec(`
      CREATE TABLE IF NOT EXISTS bites (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        actionable TEXT NOT NULL,
        source TEXT,
        depth INTEGER NOT NULL DEFAULT 1,
        created_at INTEGER NOT NULL,
        saved INTEGER NOT NULL DEFAULT 0
      );


      CREATE TABLE IF NOT EXISTS push_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        endpoint TEXT NOT NULL UNIQUE,
        p256dh TEXT NOT NULL,
        auth TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_bites_category ON bites(category);
      CREATE INDEX IF NOT EXISTS idx_bites_saved ON bites(saved);
      CREATE INDEX IF NOT EXISTS idx_bites_created ON bites(created_at DESC);
    `);
    // safe migrations for existing databases
    for (const sql of [
      'ALTER TABLE bites ADD COLUMN source TEXT',
      'ALTER TABLE bites ADD COLUMN depth INTEGER NOT NULL DEFAULT 1',
    ]) {
      try { _db.exec(sql); } catch { /* column already exists */ }
    }
  }
  return _db;
}

function rowToBite(row: Record<string, unknown>): Bite {
  return {
    id: row.id as string,
    category: row.category as string,
    title: row.title as string,
    body: row.body as string,
    actionable: row.actionable as string,
    source: (row.source as string | null) ?? null,
    depth: ((row.depth as number) ?? 1) as 1 | 2 | 3,
    createdAt: row.created_at as number,
    saved: (row.saved as number) === 1,
  };
}

export function insertBite(bite: Omit<Bite, 'id' | 'createdAt' | 'saved'>): Bite {
  const db = getDb();
  const id = randomUUID();
  const createdAt = Date.now();
  db.prepare(
    'INSERT INTO bites (id, category, title, body, actionable, source, depth, created_at, saved) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)'
  ).run(id, bite.category, bite.title, bite.body, bite.actionable, bite.source ?? null, bite.depth ?? 1, createdAt);
  return { ...bite, id, createdAt, saved: false };
}

export function getRecentDepthForCategory(category: string, lookback = 5): number {
  const db = getDb();
  const rows = db.prepare(
    'SELECT depth FROM bites WHERE category = ? ORDER BY created_at DESC LIMIT ?'
  ).all(category, lookback) as { depth: number }[];
  if (rows.length === 0) return 1;
  const avg = rows.reduce((sum, r) => sum + r.depth, 0) / rows.length;
  // escalate: if avg is ≥ 1.8 → 2, ≥ 2.6 → 3
  if (avg >= 2.6) return 3;
  if (avg >= 1.8) return 2;
  return 1;
}

export function getBiteById(id: string): Bite | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM bites WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? rowToBite(row) : null;
}

export function getSavedBites(): Bite[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM bites WHERE saved = 1 ORDER BY created_at DESC').all() as Record<string, unknown>[];
  return rows.map(rowToBite);
}

export function getBitesByCategory(category: string, limit = 10): Bite[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM bites WHERE category = ? ORDER BY created_at DESC LIMIT ?').all(category, limit) as Record<string, unknown>[];
  return rows.map(rowToBite);
}

export function toggleSaved(id: string): boolean {
  const db = getDb();
  const bite = getBiteById(id);
  if (!bite) return false;
  const newVal = bite.saved ? 0 : 1;
  db.prepare('UPDATE bites SET saved = ? WHERE id = ?').run(newVal, id);
  return newVal === 1;
}

export function upsertPushSubscription(endpoint: string, p256dh: string, auth: string): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO push_subscriptions (endpoint, p256dh, auth, created_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth`
  ).run(endpoint, p256dh, auth, Date.now());
}

export function getAllPushSubscriptions(): PushSubscription[] {
  const db = getDb();
  return db.prepare('SELECT * FROM push_subscriptions').all() as PushSubscription[];
}

export function deletePushSubscription(endpoint: string): void {
  const db = getDb();
  db.prepare('DELETE FROM push_subscriptions WHERE endpoint = ?').run(endpoint);
}
