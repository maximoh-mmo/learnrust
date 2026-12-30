'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execFile } = require('child_process');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const IS_LOCAL_HOST = HOST === '127.0.0.1' || HOST === 'localhost' || HOST === '::1';
const ALLOW_LOCAL_RUN = process.env.ALLOW_LOCAL_RUN === '1' || IS_LOCAL_HOST;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'users.json');
const MAX_BODY_BYTES = 128 * 1024;
const COMPILE_TIMEOUT_MS = 12000;
const RUN_TIMEOUT_MS = 5000;
const MAX_OUTPUT_BYTES = 64 * 1024;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://play.rust-lang.org; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
};

const authRateLimits = new Map();
function isRateLimited(req, limit = 20, windowMs = 60_000) {
  const ip = req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const list = (authRateLimits.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= limit) {
    authRateLimits.set(ip, list);
    return true;
  }
  list.push(now);
  authRateLimits.set(ip, list);
  return false;
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

let cachedRustcVersion = null;

function getRustcVersion() {
  return new Promise((resolve) => {
    if (cachedRustcVersion) return resolve(cachedRustcVersion);
    execFile('rustc', ['--version'], { timeout: 5000 }, (err, stdout, stderr) => {
      if (err) {
        return resolve(null);
      }
      cachedRustcVersion = (stdout || stderr || '').trim();
      resolve(cachedRustcVersion);
    });
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        req.destroy();
        return reject(new Error('Request body too large'));
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function truncateOutput(str) {
  if (!str) return '';
  if (Buffer.byteLength(str, 'utf8') <= MAX_OUTPUT_BYTES) return str;
  return str.slice(0, MAX_OUTPUT_BYTES) + '\n... [output truncated]';
}

function parseErrorCodes(stderr) {
  const codes = new Set();
  const re = /error\[(E\d{4})\]/g;
  let m;
  while ((m = re.exec(stderr || '')) !== null) {
    codes.add(m[1]);
  }
  return Array.from(codes);
}

function parseTestSummary(output) {
  const passedMatch = output.match(/(\d+)\s+passed/);
  const failedMatch = output.match(/(\d+)\s+failed/);
  return {
    passed: passedMatch ? Number(passedMatch[1]) : 0,
    failed: failedMatch ? Number(failedMatch[1]) : 0,
  };
}

function safeRm(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {
    // ignore cleanup errors
  }
}

function runProcess(cmd, args, opts) {
  return new Promise((resolve) => {
    const start = Date.now();
    execFile(cmd, args, {
      timeout: opts.timeout,
      maxBuffer: MAX_OUTPUT_BYTES * 2,
      cwd: opts.cwd,
      env: {
        ...process.env,
        NO_COLOR: '1',
      },
    }, (err, stdout, stderr) => {
      const durationMs = Date.now() - start;
      let exitCode = 0;
      let timedOut = false;
      if (err) {
        if (err.killed && err.signal === 'SIGTERM') {
          timedOut = true;
        }
        exitCode = typeof err.code === 'number' ? err.code : 1;
      }
      resolve({
        exitCode,
        timedOut,
        stdout: truncateOutput(stdout || ''),
        stderr: truncateOutput(stderr || ''),
        durationMs,
      });
    });
  });
}

async function handleRun(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { ok: false, error: err.message });
  }

  const code = typeof body.code === 'string' ? body.code : '';
  const mode = body.mode === 'test' ? 'test' : 'run';
  const expectedOutput = typeof body.expectedOutput === 'string' ? body.expectedOutput : '';
  const stdinInput = typeof body.stdin === 'string' ? body.stdin : '';

  if (!code.trim()) {
    return sendJson(res, 400, { ok: false, error: 'Code cannot be empty.' });
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'learnrust-'));
  const srcPath = path.join(tmpDir, 'main.rs');
  const binPath = path.join(tmpDir, 'main');

  try {
    fs.writeFileSync(srcPath, code, 'utf8');

    const rustcArgs = [
      '--edition', '2021',
      '--color', 'never',
      srcPath,
      '-o', binPath,
    ];
    if (mode === 'test') {
      rustcArgs.unshift('--test');
    }

    const compile = await runProcess('rustc', rustcArgs, {
      timeout: COMPILE_TIMEOUT_MS,
      cwd: tmpDir,
    });

    if (compile.timedOut) {
      return sendJson(res, 200, {
        ok: true,
        compiled: false,
        success: false,
        mode,
        compileStderr: 'Compilation timed out.',
        errorCodes: [],
        stdout: '',
        stderr: '',
        exitCode: compile.exitCode,
        compileMs: compile.durationMs,
        runMs: 0,
      });
    }

    if (compile.exitCode !== 0) {
      return sendJson(res, 200, {
        ok: true,
        compiled: false,
        success: false,
        mode,
        compileStderr: compile.stderr,
        errorCodes: parseErrorCodes(compile.stderr),
        stdout: '',
        stderr: '',
        exitCode: compile.exitCode,
        compileMs: compile.durationMs,
        runMs: 0,
      });
    }

    const runArgs = mode === 'test' ? ['--nocapture'] : [];
    const execResult = await new Promise((resolve) => {
      const start = Date.now();
      const child = execFile(
        binPath,
        runArgs,
        {
          timeout: RUN_TIMEOUT_MS,
          maxBuffer: MAX_OUTPUT_BYTES * 2,
          cwd: tmpDir,
        },
        (err, stdout, stderr) => {
          const durationMs = Date.now() - start;
          let exitCode = 0;
          let timedOut = false;
          if (err) {
            if (err.killed && err.signal === 'SIGTERM') {
              timedOut = true;
            }
            exitCode = typeof err.code === 'number' ? err.code : 1;
          }
          resolve({
            exitCode,
            timedOut,
            stdout: truncateOutput(stdout || ''),
            stderr: truncateOutput(stderr || ''),
            durationMs,
          });
        }
      );
      if (stdinInput && child.stdin) {
        child.stdin.write(stdinInput);
        child.stdin.end();
      }
    });

    let passed = execResult.exitCode === 0 && !execResult.timedOut;
    let outputCheckPassed = true;
    if (passed && mode === 'run' && expectedOutput) {
      outputCheckPassed = execResult.stdout.includes(expectedOutput);
      passed = outputCheckPassed;
    }

    const testSummary = mode === 'test'
      ? parseTestSummary(execResult.stdout + '\n' + execResult.stderr)
      : null;

    return sendJson(res, 200, {
      ok: true,
      compiled: true,
      success: passed,
      outputCheckPassed,
      timedOut: execResult.timedOut,
      mode,
      compileWarnings: compile.stderr.trim() || '',
      compileStderr: '',
      errorCodes: [],
      stdout: execResult.stdout,
      stderr: execResult.stderr,
      exitCode: execResult.exitCode,
      compileMs: compile.durationMs,
      runMs: execResult.durationMs,
      testSummary,
    });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: `Runner error: ${err.message}`,
    });
  } finally {
    safeRm(tmpDir);
  }
}

function serveStatic(req, res, urlPath) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  } catch {
    res.writeHead(400, SECURITY_HEADERS);
    return res.end('Bad Request');
  }
  if (cleanPath === '/') cleanPath = '/index.html';

  const filePath = path.resolve(PUBLIC_DIR, '.' + cleanPath);
  const rel = path.relative(PUBLIC_DIR, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    res.writeHead(403, SECURITY_HEADERS);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(fallback, (fbErr, data) => {
        if (fbErr) {
          res.writeHead(404, SECURITY_HEADERS);
          return res.end('Not found');
        }
        res.writeHead(200, {
          ...SECURITY_HEADERS,
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'Content-Length': data.length,
        });
        if (req.method === 'HEAD') return res.end();
        res.end(data);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      ...SECURITY_HEADERS,
      'Content-Type': contentType,
      'Content-Length': stat.size,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

function loadStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) return { users: {}, sessions: {} };
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return {
      users: parsed.users || {},
      sessions: parsed.sessions || {},
      dailyLeaderboard: Array.isArray(parsed.dailyLeaderboard) ? parsed.dailyLeaderboard : [],
    };
  } catch {
    return { users: {}, sessions: {} };
  }
}

function saveStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = STORE_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, STORE_PATH);
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password, salt, expectedHash) {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash || '', 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function normalizeUsername(raw) {
  return String(raw || '').trim().toLowerCase();
}

function isValidUsername(u) {
  return /^[a-z0-9][a-z0-9_-]{2,23}$/.test(u);
}

function getBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token || null;
}

function getAuthUser(req, store) {
  const token = getBearerToken(req);
  if (!token) return null;
  const entry = store.sessions[token];
  if (!entry) return null;
  const username = typeof entry === 'string' ? entry : entry.username;
  const createdAt = typeof entry === 'object' ? Number(entry.createdAt || 0) : 0;
  if (createdAt && Date.now() - createdAt > SESSION_TTL_MS) {
    delete store.sessions[token];
    saveStore(store);
    return null;
  }
  if (!username || !store.users[username]) return null;
  return { token, username, user: store.users[username] };
}

async function handleRegister(req, res) {
  if (isRateLimited(req, 10, 60_000)) {
    return sendJson(res, 429, { ok: false, error: 'Too many requests. Please wait a minute.' });
  }
  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
  const username = normalizeUsername(body.username);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!isValidUsername(username)) {
    return sendJson(res, 400, { ok: false, error: 'Username must be 3–24 chars (letters, numbers, - or _).' });
  }
  if (password.length < 8) {
    return sendJson(res, 400, { ok: false, error: 'Password must be at least 8 characters.' });
  }
  const store = loadStore();
  if (store.users[username]) {
    return sendJson(res, 409, { ok: false, error: 'That username is already taken.' });
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const token = crypto.randomBytes(24).toString('hex');
  store.users[username] = {
    salt,
    hash: hashPassword(password, salt),
    progress: (body.progress && typeof body.progress === 'object') ? body.progress : null,
    updatedAt: new Date().toISOString(),
  };
  store.sessions[token] = { username, createdAt: Date.now() };
  saveStore(store);
  return sendJson(res, 201, {
    ok: true,
    username,
    token,
    progress: store.users[username].progress,
    updatedAt: store.users[username].updatedAt,
  });
}

async function handleLogin(req, res) {
  if (isRateLimited(req, 20, 60_000)) {
    return sendJson(res, 429, { ok: false, error: 'Too many login attempts. Please wait a minute.' });
  }
  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
  const username = normalizeUsername(body.username);
  const password = typeof body.password === 'string' ? body.password : '';
  const store = loadStore();
  const user = store.users[username];
  if (!user || !verifyPassword(password, user.salt, user.hash)) {
    return sendJson(res, 401, { ok: false, error: 'Invalid username or password.' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  store.sessions[token] = { username, createdAt: Date.now() };
  saveStore(store);
  return sendJson(res, 200, {
    ok: true,
    username,
    token,
    progress: user.progress || null,
    updatedAt: user.updatedAt || null,
  });
}

function handleLogout(req, res) {
  const store = loadStore();
  const auth = getAuthUser(req, store);
  if (auth) {
    delete store.sessions[auth.token];
    saveStore(store);
  }
  return sendJson(res, 200, { ok: true });
}

function handleGetProgress(req, res) {
  const store = loadStore();
  const auth = getAuthUser(req, store);
  if (!auth) return sendJson(res, 401, { ok: false, error: 'Not signed in.' });
  return sendJson(res, 200, {
    ok: true,
    username: auth.username,
    progress: auth.user.progress || null,
    updatedAt: auth.user.updatedAt || null,
  });
}

async function handleSaveProgress(req, res) {
  const store = loadStore();
  const auth = getAuthUser(req, store);
  if (!auth) return sendJson(res, 401, { ok: false, error: 'Not signed in.' });
  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
  if (!body.progress || typeof body.progress !== 'object') {
    return sendJson(res, 400, { ok: false, error: 'Missing progress object.' });
  }
  auth.user.progress = body.progress;
  auth.user.updatedAt = new Date().toISOString();
  saveStore(store);
  return sendJson(res, 200, {
    ok: true,
    username: auth.username,
    updatedAt: auth.user.updatedAt,
  });
}

function handleDeleteAccount(req, res) {
  const store = loadStore();
  const auth = getAuthUser(req, store);
  if (!auth) return sendJson(res, 401, { ok: false, error: 'Not signed in.' });
  delete store.users[auth.username];
  for (const [tok, entry] of Object.entries(store.sessions)) {
    const uname = typeof entry === 'string' ? entry : entry.username;
    if (uname === auth.username) delete store.sessions[tok];
  }
  saveStore(store);
  return sendJson(res, 200, { ok: true });
}

function computeDailyScore(attempts, elapsedMs) {
  const safeAttempts = Math.max(1, Math.min(999, Math.floor(attempts)));
  const elapsedSec = Math.max(0, Math.floor(elapsedMs / 1000));
  return Math.max(100, 1000 - (safeAttempts - 1) * 100 - Math.floor(elapsedSec / 5));
}

function sortDailyEntries(list) {
  return [...list].sort((a, b) =>
    (b.score - a.score) ||
    (a.attempts - b.attempts) ||
    (a.elapsed_ms - b.elapsed_ms) ||
    String(a.created_at).localeCompare(String(b.created_at))
  ).slice(0, 10);
}

function handleGetDailyToday(req, res, urlObj) {
  const todayUtc = new Date().toISOString().slice(0, 10);
  const requested = urlObj.searchParams.get('date');
  const date = (/^\d{4}-\d{2}-\d{2}$/.test(String(requested || '')) && requested <= todayUtc) ? requested : todayUtc;
  const candidates = [
    path.join(__dirname, '..', 'dailyrust', 'schedule.json'),
    path.join(__dirname, 'private-daily', 'schedule.json'),
  ];
  const schedulePath = candidates.find((p) => fs.existsSync(p));
  try {
    if (!schedulePath) {
      return sendJson(res, 404, { ok: false, error: 'Daily schedule not seeded locally.' });
    }
    const schedule = JSON.parse(fs.readFileSync(schedulePath, 'utf8'));
    const entry = schedule[date];
    if (!entry) {
      return sendJson(res, 404, { ok: false, error: 'No daily challenge scheduled for this date yet.' });
    }
    // Intentionally omit `solution`
    const { solution: _hidden, ...publicChallenge } = entry;
    return sendJson(res, 200, { ok: true, date, challenge: publicChallenge });
  } catch {
    return sendJson(res, 500, { ok: false, error: 'Failed to read local daily schedule.' });
  }
}

function handleGetDailyLeaderboard(req, res, urlObj) {
  const date = urlObj.searchParams.get('date') || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return sendJson(res, 400, { ok: false, error: 'Invalid date format (expected YYYY-MM-DD).' });
  }
  const store = loadStore();
  const all = Array.isArray(store.dailyLeaderboard) ? store.dailyLeaderboard : [];
  const entries = sortDailyEntries(all.filter((e) => e.challenge_date === date));
  return sendJson(res, 200, { ok: true, date, entries });
}

async function handlePostDailyLeaderboard(req, res) {
  let body;
  try { body = await readJsonBody(req); } catch (e) { return sendJson(res, 400, { ok: false, error: e.message }); }
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(body.date || '')) ? body.date : new Date().toISOString().slice(0, 10);
  const challengeId = String(body.challengeId || '').trim().slice(0, 64);
  const attempts = Number(body.attempts);
  const elapsedMs = Number(body.elapsedMs);

  const store = loadStore();
  const auth = getAuthUser(req, store);
  const displayName = String(body.displayName || (auth ? auth.username : '')).trim().replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 20);

  if (!challengeId) return sendJson(res, 400, { ok: false, error: 'Missing challengeId.' });
  if (displayName.length < 2) return sendJson(res, 400, { ok: false, error: 'Display name must be 2–20 characters.' });
  if (!Number.isFinite(attempts) || attempts < 1 || attempts > 999) return sendJson(res, 400, { ok: false, error: 'Invalid attempt count.' });
  if (!Number.isFinite(elapsedMs) || elapsedMs < 500 || elapsedMs > 86_400_000) return sendJson(res, 400, { ok: false, error: 'Invalid elapsed time.' });

  const entry = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    challenge_date: date,
    challenge_id: challengeId,
    display_name: displayName,
    username: auth ? auth.username : null,
    attempts: Math.floor(attempts),
    elapsed_ms: Math.floor(elapsedMs),
    score: computeDailyScore(attempts, elapsedMs),
    created_at: new Date().toISOString(),
  };
  store.dailyLeaderboard = Array.isArray(store.dailyLeaderboard) ? store.dailyLeaderboard : [];
  store.dailyLeaderboard.push(entry);
  saveStore(store);

  const entries = sortDailyEntries(store.dailyLeaderboard.filter((e) => e.challenge_date === date));
  const rankIdx = entries.findIndex((e) => e.id === entry.id);
  return sendJson(res, 201, {
    ok: true,
    date,
    score: entry.score,
    rank: rankIdx >= 0 ? rankIdx + 1 : null,
    entries,
  });
}

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';
  const pathname = url.split('?')[0];

  if (req.method === 'GET' && pathname === '/api/health') {
    const rustcVersion = ALLOW_LOCAL_RUN ? await getRustcVersion() : null;
    return sendJson(res, 200, {
      ok: Boolean(rustcVersion),
      rustcVersion,
      nodeVersion: process.version,
      syncEnabled: true,
    });
  }

  if (req.method === 'POST' && pathname === '/api/run') {
    if (!ALLOW_LOCAL_RUN) {
      return sendJson(res, 403, { ok: false, error: 'Local code execution is disabled on non-localhost hosts.' });
    }
    return handleRun(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/auth/register') {
    return handleRegister(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    return handleLogin(req, res);
  }
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    return handleLogout(req, res);
  }
  if (req.method === 'DELETE' && pathname === '/api/auth/account') {
    return handleDeleteAccount(req, res);
  }
  if (req.method === 'GET' && pathname === '/api/progress') {
    return handleGetProgress(req, res);
  }
  if (req.method === 'PUT' && pathname === '/api/progress') {
    return handleSaveProgress(req, res);
  }
  if (req.method === 'GET' && pathname === '/api/daily/today') {
    return handleGetDailyToday(req, res, new URL(url, 'http://localhost'));
  }
  if (req.method === 'GET' && pathname === '/api/daily/leaderboard') {
    return handleGetDailyLeaderboard(req, res, new URL(url, 'http://localhost'));
  }
  if (req.method === 'POST' && pathname === '/api/daily/leaderboard') {
    return handlePostDailyLeaderboard(req, res);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, url);
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
});

server.listen(PORT, HOST, async () => {
  const rustcVersion = await getRustcVersion();
  console.log(`\n  LearnRust — Interactive Rust Learning & Coding Lab`);
  console.log(`  URL:   http://${HOST}:${PORT}`);
  console.log(`  rustc: ${rustcVersion || 'NOT FOUND (check PATH)'}\n`);
});
