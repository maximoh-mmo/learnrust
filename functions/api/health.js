import { json } from '../../lib/cf-auth.js';

export async function onRequestGet({ env }) {
  return json({
    ok: true,
    rustcVersion: null,
    syncEnabled: Boolean(env.DB),
    runtime: 'cloudflare-pages',
  });
}
