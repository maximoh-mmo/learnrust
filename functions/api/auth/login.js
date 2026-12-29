import {
  json,
  readJson,
  normalizeUsername,
  randomHex,
  hashPassword,
  timingSafeEqualHex,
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

  const user = await env.DB.prepare(
    'SELECT username, salt, hash, progress_json, updated_at FROM users WHERE username = ?'
  ).bind(username).first();

  if (!user) {
    return json({ ok: false, error: 'Invalid username or password.' }, 401);
  }

  const candidateHash = await hashPassword(password, user.salt);
  if (!timingSafeEqualHex(candidateHash, user.hash)) {
    return json({ ok: false, error: 'Invalid username or password.' }, 401);
  }

  await pruneExpiredSessions(env);
  const token = randomHex(24);
  const now = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO sessions (token, username, created_at) VALUES (?, ?, ?)'
  ).bind(token, username, now).run();

  let progress = null;
  try {
    progress = user.progress_json ? JSON.parse(user.progress_json) : null;
  } catch {
    progress = null;
  }

  return json({
    ok: true,
    username: user.username,
    token,
    progress,
    updatedAt: user.updated_at,
  });
}
