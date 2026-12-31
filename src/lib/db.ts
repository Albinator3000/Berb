import { createClient, type Client } from '@libsql/client';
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
  level: number;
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

// ── Client + schema init ─────────────────────────────────────

type AnyRow = Record<string, unknown>;

let _client: Client | null = null;
let _ready: Promise<void> | null = null;

async function getDb(): Promise<Client> {
  if (!_client) {
    _client = createClient({
      url: process.env.TURSO_DATABASE_URL ?? 'file:berb.db',
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  if (!_ready) {
    const c = _client;
    _ready = (async () => {
      for (const sql of [
        `CREATE TABLE IF NOT EXISTS bites (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          actionable TEXT NOT NULL,
          source TEXT,
          depth INTEGER NOT NULL DEFAULT 1,
          created_at INTEGER NOT NULL,
          saved INTEGER NOT NULL DEFAULT 0
        )`,
        `CREATE TABLE IF NOT EXISTS push_subscriptions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          endpoint TEXT NOT NULL UNIQUE,
          p256dh TEXT NOT NULL,
          auth TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS word_of_day (
          date TEXT PRIMARY KEY,
          word TEXT NOT NULL,
          part_of_speech TEXT NOT NULL,
          phonetic TEXT,
          definition TEXT NOT NULL,
          etymology TEXT,
          example TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS knowledge_levels (
          category TEXT PRIMARY KEY,
          level INTEGER NOT NULL DEFAULT 0,
          updated_at INTEGER NOT NULL
        )`,
        `CREATE TABLE IF NOT EXISTS assessments (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          score INTEGER NOT NULL,
          total INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        )`,
        `CREATE INDEX IF NOT EXISTS idx_bites_category ON bites(category)`,
        `CREATE INDEX IF NOT EXISTS idx_bites_saved ON bites(saved)`,
        `CREATE INDEX IF NOT EXISTS idx_bites_created ON bites(created_at DESC)`,
      ]) {
        await c.execute(sql);
      }
      // column migrations
      for (const sql of [
        'ALTER TABLE bites ADD COLUMN source TEXT',
        'ALTER TABLE bites ADD COLUMN depth INTEGER NOT NULL DEFAULT 1',
      ]) {
        try { await c.execute(sql); } catch { /* already exists */ }
      }
    })();
  }
  await _ready;
  return _client!;
}

// ── Bites ────────────────────────────────────────────────────

function rowToBite(row: AnyRow): Bite {
  return {
    id: row.id as string,
    category: row.category as string,
    title: row.title as string,
    body: row.body as string,
    actionable: row.actionable as string,
    source: (row.source as string | null) ?? null,
    depth: (Number(row.depth) || 1) as 1 | 2 | 3,
    createdAt: Number(row.created_at),
    saved: Number(row.saved) === 1,
  };
}

export async function insertBite(bite: Omit<Bite, 'id' | 'createdAt' | 'saved'>): Promise<Bite> {
  const c = await getDb();
  const id = randomUUID();
  const createdAt = Date.now();
  await c.execute({
    sql: 'INSERT INTO bites (id, category, title, body, actionable, source, depth, created_at, saved) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)',
    args: [id, bite.category, bite.title, bite.body, bite.actionable, bite.source ?? null, bite.depth ?? 1, createdAt],
  });
  await adjustKnowledgeLevel(bite.category, 2);
  return { ...bite, id, createdAt, saved: false };
}

export async function getBiteById(id: string): Promise<Bite | null> {
  const c = await getDb();
  const result = await c.execute({ sql: 'SELECT * FROM bites WHERE id = ?', args: [id] });
  const row = result.rows[0] as AnyRow | undefined;
  return row ? rowToBite(row) : null;
}

export async function getSavedBites(): Promise<Bite[]> {
  const c = await getDb();
  const result = await c.execute('SELECT * FROM bites WHERE saved = 1 ORDER BY created_at DESC');
  return (result.rows as AnyRow[]).map(rowToBite);
}

export async function getBitesByCategory(category: string, limit = 10): Promise<Bite[]> {
  const c = await getDb();
  const result = await c.execute({
    sql: 'SELECT * FROM bites WHERE category = ? ORDER BY created_at DESC LIMIT ?',
    args: [category, limit],
  });
  return (result.rows as AnyRow[]).map(rowToBite);
}

export async function toggleSaved(id: string): Promise<boolean> {
  const bite = await getBiteById(id);
  if (!bite) return false;
  const c = await getDb();
  const newVal = bite.saved ? 0 : 1;
  await c.execute({ sql: 'UPDATE bites SET saved = ? WHERE id = ?', args: [newVal, id] });
  return newVal === 1;
}

// ── Knowledge levels ─────────────────────────────────────────

export async function getKnowledgeLevel(category: string): Promise<number> {
  const c = await getDb();
  const result = await c.execute({ sql: 'SELECT level FROM knowledge_levels WHERE category = ?', args: [category] });
  const row = result.rows[0] as AnyRow | undefined;
  return Number(row?.level ?? 0);
}

export async function adjustKnowledgeLevel(category: string, delta: number): Promise<number> {
  const current = await getKnowledgeLevel(category);
  const next = Math.max(0, Math.min(100, current + delta));
  const c = await getDb();
  await c.execute({
    sql: `INSERT INTO knowledge_levels (category, level, updated_at) VALUES (?, ?, ?)
          ON CONFLICT(category) DO UPDATE SET level = excluded.level, updated_at = excluded.updated_at`,
    args: [category, next, Date.now()],
  });
  return next;
}

export async function getDepthForCategory(category: string): Promise<1 | 2 | 3> {
  const level = await getKnowledgeLevel(category);
  if (level >= 67) return 3;
  if (level >= 34) return 2;
  return 1;
}

export async function getAllKnowledgeLevels(): Promise<KnowledgeLevel[]> {
  const c = await getDb();
  const result = await c.execute('SELECT * FROM knowledge_levels');
  return (result.rows as AnyRow[]).map((r) => ({
    category: r.category as string,
    level: Number(r.level),
    updatedAt: Number(r.updated_at),
  }));
}

export async function getBiteStats(): Promise<{ total: number; saved: number }> {
  const c = await getDb();
  const [t, s] = await Promise.all([
    c.execute('SELECT COUNT(*) as c FROM bites'),
    c.execute('SELECT COUNT(*) as c FROM bites WHERE saved = 1'),
  ]);
  return {
    total: Number((t.rows[0] as AnyRow).c),
    saved: Number((s.rows[0] as AnyRow).c),
  };
}

export async function getAssessmentCount(): Promise<number> {
  const c = await getDb();
  const result = await c.execute('SELECT COUNT(*) as c FROM assessments');
  return Number((result.rows[0] as AnyRow).c);
}

export async function getBitesByMonth(): Promise<{ month: string; count: number }[]> {
  const c = await getDb();
  const result = await c.execute(`
    SELECT strftime('%Y-%m', datetime(created_at / 1000, 'unixepoch')) as month, COUNT(*) as count
    FROM bites GROUP BY month ORDER BY month ASC
  `);
  return (result.rows as AnyRow[]).map((r) => ({
    month: r.month as string,
    count: Number(r.count),
  }));
}

export async function getAssessmentStats(): Promise<{ category: string; count: number; avgPct: number }[]> {
  const c = await getDb();
  const result = await c.execute(`
    SELECT category, COUNT(*) as count,
      AVG(CAST(score AS FLOAT) / total * 100) as avg_pct
    FROM assessments GROUP BY category
  `);
  return (result.rows as AnyRow[]).map((r) => ({
    category: r.category as string,
    count: Number(r.count),
    avgPct: Math.round(Number(r.avg_pct)),
  }));
}

// ── Assessments ──────────────────────────────────────────────

export async function insertAssessment(category: string, score: number, total: number): Promise<Assessment> {
  const c = await getDb();
  const id = randomUUID();
  const createdAt = Date.now();
  await c.execute({
    sql: 'INSERT INTO assessments (id, category, score, total, created_at) VALUES (?, ?, ?, ?, ?)',
    args: [id, category, score, total, createdAt],
  });
  const delta = score * 10 - (total - score) * 3;
  await adjustKnowledgeLevel(category, delta);
  return { id, category, score, total, createdAt };
}

// ── Word of the day ──────────────────────────────────────────

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getWordOfDay(date?: string): Promise<WordOfDay | null> {
  const c = await getDb();
  const result = await c.execute({ sql: 'SELECT * FROM word_of_day WHERE date = ?', args: [date ?? todayStr()] });
  const row = result.rows[0] as AnyRow | undefined;
  if (!row) return null;
  return {
    date: row.date as string,
    word: row.word as string,
    partOfSpeech: row.part_of_speech as string,
    phonetic: (row.phonetic as string | null) ?? null,
    definition: row.definition as string,
    etymology: (row.etymology as string | null) ?? null,
    example: row.example as string,
    createdAt: Number(row.created_at),
  };
}

export async function insertWordOfDay(w: Omit<WordOfDay, 'createdAt'>): Promise<WordOfDay> {
  const c = await getDb();
  const createdAt = Date.now();
  await c.execute({
    sql: `INSERT OR REPLACE INTO word_of_day (date, word, part_of_speech, phonetic, definition, etymology, example, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [w.date, w.word, w.partOfSpeech, w.phonetic ?? null, w.definition, w.etymology ?? null, w.example, createdAt],
  });
  return { ...w, createdAt };
}

// ── Push subscriptions ───────────────────────────────────────

export async function upsertPushSubscription(endpoint: string, p256dh: string, auth: string): Promise<void> {
  const c = await getDb();
  await c.execute({
    sql: `INSERT INTO push_subscriptions (endpoint, p256dh, auth, created_at) VALUES (?, ?, ?, ?)
          ON CONFLICT(endpoint) DO UPDATE SET p256dh = excluded.p256dh, auth = excluded.auth`,
    args: [endpoint, p256dh, auth, Date.now()],
  });
}

export async function getAllPushSubscriptions(): Promise<PushSubscription[]> {
  const c = await getDb();
  const result = await c.execute('SELECT * FROM push_subscriptions');
  return (result.rows as AnyRow[]).map((r) => ({
    id: Number(r.id),
    endpoint: r.endpoint as string,
    p256dh: r.p256dh as string,
    auth: r.auth as string,
    createdAt: Number(r.created_at),
  }));
}

export async function deletePushSubscription(endpoint: string): Promise<void> {
  const c = await getDb();
  await c.execute({ sql: 'DELETE FROM push_subscriptions WHERE endpoint = ?', args: [endpoint] });
}
