import {
  json,
  readJson,
  normalizeUsername,
  isValidUsername,
  randomHex,
  hashPassword,
  serializeProgress,
  pruneExpiredSessions,
} from '../../../lib/cf-auth.js';

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return json({ ok: false, error: 'Database binding (DB) is not configured.' }, 503);
  }
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: 'Invalid JSON body.' }, 400);

  const username = normalizeUsername(body.username);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!isValidUsername(username)) {
    return json({ ok: false, error: 'Username must be 3–24 chars (letters, numbers, - or _).' }, 400);
  }
  if (password.length < 8) {
    return json({ ok: false, error: 'Password must be at least 8 characters.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT username FROM users WHERE username = ?')
    .bind(username)
    .first();
  if (existing) {
    return json({ ok: false, error: 'That username is already taken.' }, 409);
  }

  const serialized = serializeProgress(body.progress);
  if (serialized?.error) return json({ ok: false, error: serialized.error }, 413);
  const progressJson = serialized ? serialized.raw : null;

  const salt = randomHex(16);
  const hash = await hashPassword(password, salt);
  const token = randomHex(24);
  const now = new Date().toISOString();

  await pruneExpiredSessions(env);
  await env.DB.batch([
    env.DB.prepare(
      'INSERT INTO users (username, salt, hash, progress_json, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(username, salt, hash, progressJson, now),
    env.DB.prepare(
      'INSERT INTO sessions (token, username, created_at) VALUES (?, ?, ?)'
    ).bind(token, username, now),
  ]);

  return json(
    {
      ok: true,
      username,
      token,
      progress: progressJson ? JSON.parse(progressJson) : null,
      updatedAt: now,
    },
    201
  );
}
