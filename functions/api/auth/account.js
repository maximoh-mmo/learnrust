import { json, getAuthSession } from '../../../lib/cf-auth.js';

export async function onRequestDelete({ request, env }) {
  const auth = await getAuthSession(request, env);
  if (!auth) return json({ ok: false, error: 'Not signed in.' }, 401);

  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE username = ?').bind(auth.username),
    env.DB.prepare('DELETE FROM users WHERE username = ?').bind(auth.username),
  ]);

  return json({ ok: true });
}
