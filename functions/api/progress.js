import { json, readJson, getAuthSession, serializeProgress } from '../../lib/cf-auth.js';

export async function onRequestGet({ request, env }) {
  const auth = await getAuthSession(request, env);
  if (!auth) return json({ ok: false, error: 'Not signed in.' }, 401);
  return json({
    ok: true,
    username: auth.username,
    progress: auth.progress,
    updatedAt: auth.updatedAt,
  });
}

export async function onRequestPut({ request, env }) {
  const auth = await getAuthSession(request, env);
  if (!auth) return json({ ok: false, error: 'Not signed in.' }, 401);

  const body = await readJson(request);
  if (!body || !body.progress || typeof body.progress !== 'object') {
    return json({ ok: false, error: 'Missing progress object.' }, 400);
  }

  const serialized = serializeProgress(body.progress);
  if (serialized?.error) return json({ ok: false, error: serialized.error }, 413);

  const now = new Date().toISOString();
  await env.DB.prepare(
    'UPDATE users SET progress_json = ?, updated_at = ? WHERE username = ?'
  ).bind(serialized.raw, now, auth.username).run();

  return json({
    ok: true,
    username: auth.username,
    updatedAt: now,
  });
}
