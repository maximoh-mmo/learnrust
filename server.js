'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const PUBLIC_DIR = path.join(__dirname, 'public');
const MAX_BODY_BYTES = 128 * 1024;
const COMPILE_TIMEOUT_MS = 12000;
const RUN_TIMEOUT_MS = 5000;
const MAX_OUTPUT_BYTES = 64 * 1024;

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
  let cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  if (cleanPath === '/') cleanPath = '/index.html';

  const filePath = path.normalize(path.join(PUBLIC_DIR, cleanPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(fallback, (fbErr, data) => {
        if (fbErr) {
          res.writeHead(404);
          return res.end('Not found');
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';

  if (req.method === 'GET' && url === '/api/health') {
    const rustcVersion = await getRustcVersion();
    return sendJson(res, 200, {
      ok: Boolean(rustcVersion),
      rustcVersion,
      nodeVersion: process.version,
    });
  }

  if (req.method === 'POST' && url === '/api/run') {
    return handleRun(req, res);
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return serveStatic(req, res, url);
  }

  sendJson(res, 405, { ok: false, error: 'Method not allowed' });
});

server.listen(PORT, HOST, async () => {
  const rustcVersion = await getRustcVersion();
  console.log(`\n  Rustlings & The Book — Interactive Rust Learning Platform`);
  console.log(`  URL:   http://${HOST}:${PORT}`);
  console.log(`  rustc: ${rustcVersion || 'NOT FOUND (check PATH)'}\n`);
});
