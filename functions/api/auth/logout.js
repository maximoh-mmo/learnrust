import { json, getBearerToken } from '../../../lib/cf-auth.js';

export async function onRequestPost({ request, env }) {
  if (env.DB) {
    const token = getBearerToken(request);
    if (token) {
      await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    }
  }
  return json({ ok: true });
}
