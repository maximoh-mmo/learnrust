const PBKDF2_ITERATIONS = 100000;
const MAX_PROGRESS_BYTES = 128 * 1024;
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function readJson(request) {
  try {
    const text = await request.text();
    return text ? JSON.parse(text) : {};
  } catch {
    return null;
  }
}

export function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase();
}

export function isValidUsername(u) {
  return /^[a-z0-9][a-z0-9_-]{2,23}$/.test(u);
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  if (!hex || hex.length % 2 !== 0) return new Uint8Array(0);
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function randomHex(byteLength) {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

export async function hashPassword(password, saltHex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: hexToBytes(saltHex),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

export function timingSafeEqualHex(aHex, bHex) {
  const a = hexToBytes(aHex);
  const b = hexToBytes(bHex);
  if (a.length === 0 || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function getBearerToken(request) {
  const auth = request.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

export async function pruneExpiredSessions(env) {
  if (!env.DB) return;
  const cutoff = new Date(Date.now() - SESSION_TTL_MS).toISOString();
  try {
    await env.DB.prepare('DELETE FROM sessions WHERE created_at < ?').bind(cutoff).run();
  } catch {
    // non-fatal cleanup
  }
}

export async function getAuthSession(request, env) {
  if (!env.DB) return null;
  const token = getBearerToken(request);
  if (!token) return null;
  const row = await env.DB.prepare(
    `SELECT s.token, s.created_at, u.username, u.progress_json, u.updated_at
     FROM sessions s
     JOIN users u ON u.username = s.username
     WHERE s.token = ?`
  ).bind(token).first();
  if (!row) return null;
  const createdMs = Date.parse(row.created_at || '');
  if (!Number.isFinite(createdMs) || Date.now() - createdMs > SESSION_TTL_MS) {
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return null;
  }
  let progress = null;
  try {
    progress = row.progress_json ? JSON.parse(row.progress_json) : null;
  } catch {
    progress = null;
  }
  return {
    token: row.token,
    username: row.username,
    progress,
    updatedAt: row.updated_at,
  };
}

export function serializeProgress(progress) {
  if (!progress || typeof progress !== 'object') return null;
  const raw = JSON.stringify(progress);
  if (new TextEncoder().encode(raw).length > MAX_PROGRESS_BYTES) {
    return { error: 'Progress payload exceeds 128 KB limit.' };
  }
  return { raw };
}
