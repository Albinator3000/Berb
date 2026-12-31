import Database from 'better-sqlite3';
import path from 'path';
import { randomUUID } from 'crypto';

// ── Interfaces ───────────────────────────────────────────────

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

export interface WordOfDay {
  date: string;
  word: string;
  partOfSpeech: string;
  phonetic: string | null;
  definition: string;
  etymology: string | null;
  example: string;
  createdAt: number;
}

export interface KnowledgeLevel {
  category: string;
  level: number; // 0–100
  updatedAt: number;
}

export interface Assessment {
  id: string;
  category: string;
  score: number;
  total: number;
  createdAt: number;
}

export interface PushSubscription {
  id: number;
  endpoint: string;
  p256dh: string;
  auth: string;
  createdAt: number;
}

// ── DB init ──────────────────────────────────────────────────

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

      CREATE TABLE IF NOT EXISTS word_of_day (
        date TEXT PRIMARY KEY,
        word TEXT NOT NULL,
        part_of_speech TEXT NOT NULL,
        phonetic TEXT,
        definition TEXT NOT NULL,
        etymology TEXT,
        example TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS knowledge_levels (
        category TEXT PRIMARY KEY,
        level INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS assessments (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        score INTEGER NOT NULL,
        total INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_bites_category ON bites(category);
      CREATE INDEX IF NOT EXISTS idx_bites_saved ON bites(saved);
      CREATE INDEX IF NOT EXISTS idx_bites_created ON bites(created_at DESC);
    `);

    for (const sql of [
      'ALTER TABLE bites ADD COLUMN source TEXT',
      'ALTER TABLE bites ADD COLUMN depth INTEGER NOT NULL DEFAULT 1',
    ]) {
      try { _db.exec(sql); } catch { /* already exists */ }
    }
  }
  return _db;
}

// ── Bites ────────────────────────────────────────────────────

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
  // award XP for reading
  adjustKnowledgeLevel(bite.category, 2);
  return { ...bite, id, createdAt, saved: false };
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

// ── Knowledge levels ─────────────────────────────────────────

export function getKnowledgeLevel(category: string): number {
  const db = getDb();
  const row = db.prepare('SELECT level FROM knowledge_levels WHERE category = ?').get(category) as { level: number } | undefined;
  return row?.level ?? 0;
}

export function adjustKnowledgeLevel(category: string, delta: number): number {
  const db = getDb();
  const current = getKnowledgeLevel(category);
  const next = Math.max(0, Math.min(100, current + delta));
  db.prepare(
    `INSERT INTO knowledge_levels (category, level, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(category) DO UPDATE SET level = excluded.level, updated_at = excluded.updated_at`
  ).run(category, next, Date.now());
  return next;
}

/** Returns 1 | 2 | 3 based on knowledge level */
export function getDepthForCategory(category: string): 1 | 2 | 3 {
  const level = getKnowledgeLevel(category);
  if (level >= 67) return 3;
  if (level >= 34) return 2;
  return 1;
}

export function getAllKnowledgeLevels(): KnowledgeLevel[] {
  const db = getDb();
  return (db.prepare('SELECT * FROM knowledge_levels').all() as Record<string, unknown>[]).map((r) => ({
    category: r.category as string,
    level: r.level as number,
    updatedAt: r.updated_at as number,
  }));
}

export function getBiteStats(): { total: number; saved: number } {
  const db = getDb();
  const total = (db.prepare('SELECT COUNT(*) as c FROM bites').get() as { c: number }).c;
  const saved = (db.prepare('SELECT COUNT(*) as c FROM bites WHERE saved = 1').get() as { c: number }).c;
  return { total, saved };
}

export function getAssessmentCount(): number {
  const db = getDb();
  return (db.prepare('SELECT COUNT(*) as c FROM assessments').get() as { c: number }).c;
}

export function getBitesByMonth(): { month: string; count: number }[] {
  const db = getDb();
  return (db.prepare(`
    SELECT strftime('%Y-%m', datetime(created_at / 1000, 'unixepoch')) as month, COUNT(*) as count
    FROM bites GROUP BY month ORDER BY month ASC
  `).all() as { month: string; count: number }[]);
}

export function getAssessmentStats(): { category: string; count: number; avgPct: number }[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT category, COUNT(*) as count,
      AVG(CAST(score AS FLOAT) / total * 100) as avg_pct
    FROM assessments GROUP BY category
  `).all() as { category: string; count: number; avg_pct: number }[];
  return rows.map((r) => ({ category: r.category, count: r.count, avgPct: Math.round(r.avg_pct) }));
}

// ── Assessments ──────────────────────────────────────────────

export function insertAssessment(category: string, score: number, total: number): Assessment {
  const db = getDb();
  const id = randomUUID();
  const createdAt = Date.now();
  db.prepare(
    'INSERT INTO assessments (id, category, score, total, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(id, category, score, total, createdAt);
  // update knowledge level based on quiz performance
  const delta = score * 10 - (total - score) * 3;
  adjustKnowledgeLevel(category, delta);
  return { id, category, score, total, createdAt };
}

// ── Word of the day ──────────────────────────────────────────

function todayStr(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export function getWordOfDay(): WordOfDay | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM word_of_day WHERE date = ?').get(todayStr()) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    date: row.date as string,
    word: row.word as string,
    partOfSpeech: row.part_of_speech as string,
    phonetic: (row.phonetic as string | null) ?? null,
    definition: row.definition as string,
    etymology: (row.etymology as string | null) ?? null,
    example: row.example as string,
    createdAt: row.created_at as number,
  };
}

export function insertWordOfDay(w: Omit<WordOfDay, 'createdAt'>): WordOfDay {
  const db = getDb();
  const createdAt = Date.now();
  db.prepare(
    `INSERT OR REPLACE INTO word_of_day (date, word, part_of_speech, phonetic, definition, etymology, example, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(w.date, w.word, w.partOfSpeech, w.phonetic ?? null, w.definition, w.etymology ?? null, w.example, createdAt);
  return { ...w, createdAt };
}

// ── Push subscriptions ───────────────────────────────────────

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
