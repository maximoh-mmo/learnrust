import { json, readJson, getAuthSession } from '../../../lib/cf-auth.js';

function computeScore(attempts, elapsedMs) {
  const safeAttempts = Math.max(1, Math.min(999, Math.floor(attempts)));
  const elapsedSec = Math.max(0, Math.floor(elapsedMs / 1000));
  return Math.max(100, 1000 - (safeAttempts - 1) * 100 - Math.floor(elapsedSec / 5));
}

function isValidDate(d) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
}

function sanitizeDisplayName(raw) {
  return String(raw || '').trim().replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 20);
}

async function ensureTable(env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS daily_leaderboard (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      challenge_date TEXT NOT NULL,
      challenge_id TEXT NOT NULL,
      display_name TEXT NOT NULL,
      username TEXT,
      attempts INTEGER NOT NULL,
      elapsed_ms INTEGER NOT NULL,
      score INTEGER NOT NULL,
      created_at TEXT NOT NULL
    )`
  ).run();
}

async function fetchTop10(env, date) {
  const res = await env.DB.prepare(
    `SELECT id, challenge_date, challenge_id, display_name, username, attempts, elapsed_ms, score, created_at
     FROM daily_leaderboard
     WHERE challenge_date = ?
     ORDER BY score DESC, attempts ASC, elapsed_ms ASC, created_at ASC
     LIMIT 10`
  ).bind(date).all();
  return res.results || [];
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) {
    return json({ ok: false, error: 'Database binding (DB) is not configured.' }, 503);
  }
  const url = new URL(request.url);
  const date = url.searchParams.get('date') || new Date().toISOString().slice(0, 10);
  if (!isValidDate(date)) {
    return json({ ok: false, error: 'Invalid date format (expected YYYY-MM-DD).' }, 400);
  }
  await ensureTable(env);
  const entries = await fetchTop10(env, date);
  return json({ ok: true, date, entries });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return json({ ok: false, error: 'Database binding (DB) is not configured.' }, 503);
  }
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: 'Invalid JSON body.' }, 400);

  const date = isValidDate(body.date) ? body.date : new Date().toISOString().slice(0, 10);
  const challengeId = String(body.challengeId || '').trim().slice(0, 64);
  const attempts = Number(body.attempts);
  const elapsedMs = Number(body.elapsedMs);

  const auth = await getAuthSession(request, env);
  const displayName = sanitizeDisplayName(body.displayName || (auth ? auth.username : ''));

  if (!challengeId) return json({ ok: false, error: 'Missing challengeId.' }, 400);
  if (displayName.length < 2) {
    return json({ ok: false, error: 'Display name must be 2–20 characters.' }, 400);
  }
  if (!Number.isFinite(attempts) || attempts < 1 || attempts > 999) {
    return json({ ok: false, error: 'Invalid attempt count.' }, 400);
  }
  if (!Number.isFinite(elapsedMs) || elapsedMs < 500 || elapsedMs > 86_400_000) {
    return json({ ok: false, error: 'Invalid elapsed time.' }, 400);
  }

  const safeAttempts = Math.floor(attempts);
  const safeElapsedMs = Math.floor(elapsedMs);
  const score = computeScore(safeAttempts, safeElapsedMs);
  const now = new Date().toISOString();

  await ensureTable(env);
  const insert = await env.DB.prepare(
    `INSERT INTO daily_leaderboard
      (challenge_date, challenge_id, display_name, username, attempts, elapsed_ms, score, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(date, challengeId, displayName, auth ? auth.username : null, safeAttempts, safeElapsedMs, score, now).run();

  const entries = await fetchTop10(env, date);
  const insertedId = insert?.meta?.last_row_id || null;
  const rankIdx = entries.findIndex((e) => e.id === insertedId);

  return json({
    ok: true,
    date,
    score,
    rank: rankIdx >= 0 ? rankIdx + 1 : null,
    entries,
  }, 201);
}
