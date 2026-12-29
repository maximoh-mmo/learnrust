(function () {
  'use strict';

  const STORAGE_KEY = 'learnrust_state_v1';
  const SESSION_KEY = 'learnrust_session_v1';
  const CHAPTERS = window.LEARN_RUST_CHAPTERS || [];
  const TESTS = window.LEARN_RUST_TESTS || [];

  const ERROR_TIPS_GLOBAL = {
    E0382: 'Ownership error: this value was moved earlier. Try borrowing with `&` or cloning if needed.',
    E0384: 'Immutability error: variables are immutable by default in Rust. Add `mut` to reassign.',
    E0499: 'Borrow checker: you cannot borrow a value mutably more than once at the same time.',
    E0502: 'Borrow checker: cannot borrow mutably while an immutable borrow is still active.',
    E0308: 'Type mismatch: check your return type and make sure there is no accidental trailing semicolon turning it into `()`.',
    E0004: 'Non-exhaustive match: Rust requires every enum variant or pattern to be handled.',
    E0106: 'Missing lifetime specifier: connect input and output reference lifetimes with `<\'a>`.',
    E0603: 'Private item: mark modules, structs, or functions with `pub` to expose them.',
    E0432: 'Unresolved import: check the module path or re-export with `pub use`.',
    E0072: 'Recursive type has infinite size: wrap the recursive field in `Box<T>`.',
    E0277: 'Missing trait bound: the type does not implement a trait required by this operation.'
  };

  function defaultState() {
    return {
      theme: 'dark',
      lessonsRead: {},
      quizzes: {},       // chapterId -> { score, total, passed }
      exercises: {},     // chapterId -> { passed, lastCode }
      exercisesById: {}, // exerciseId -> { passed, lastCode }
      tests: {},         // testId -> { score, total, passed }
      scratchpadCode: 'fn main() {\n    let langs = ["C", "Go", "Rust"];\n    for lang in langs {\n        println!("Hello, {lang}!");\n    }\n}\n'
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let currentView = { type: 'home', id: null, tab: 'lesson' };
  let searchFilter = '';
  let syncEnabled = false;
  let syncTimer = null;
  let session = loadSession();

  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(next) {
    session = next;
    try {
      if (next) localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    updateSyncPill();
  }

  function updateSyncPill() {
    const btn = document.getElementById('syncBtn');
    if (!btn) return;
    if (session?.username) {
      btn.classList.add('synced');
      btn.textContent = `☁ @${session.username}`;
      btn.title = `Signed in as @${session.username} — click to manage sync or backup`;
    } else {
      btn.classList.remove('synced');
      btn.textContent = '☁ Sync';
      btn.title = 'Saved locally on this device — click to back up or optionally sign in';
    }
  }

  function mergeProgress(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    const merged = defaultState();
    merged.theme = local.theme || remote.theme || 'dark';
    merged.scratchpadCode = local.scratchpadCode || remote.scratchpadCode || merged.scratchpadCode;

    merged.lessonsRead = { ...(remote.lessonsRead || {}), ...(local.lessonsRead || {}) };

    const quizKeys = new Set([...Object.keys(remote.quizzes || {}), ...Object.keys(local.quizzes || {})]);
    for (const k of quizKeys) {
      const a = local.quizzes?.[k];
      const b = remote.quizzes?.[k];
      if (!a) merged.quizzes[k] = b;
      else if (!b) merged.quizzes[k] = a;
      else merged.quizzes[k] = {
        score: Math.max(a.score || 0, b.score || 0),
        total: Math.max(a.total || 0, b.total || 0),
        passed: Boolean(a.passed || b.passed),
      };
    }

    const testKeys = new Set([...Object.keys(remote.tests || {}), ...Object.keys(local.tests || {})]);
    for (const k of testKeys) {
      const a = local.tests?.[k];
      const b = remote.tests?.[k];
      if (!a) merged.tests[k] = b;
      else if (!b) merged.tests[k] = a;
      else merged.tests[k] = {
        score: Math.max(a.score || 0, b.score || 0),
        total: Math.max(a.total || 0, b.total || 0),
        passed: Boolean(a.passed || b.passed),
      };
    }

    const exKeys = new Set([...Object.keys(remote.exercises || {}), ...Object.keys(local.exercises || {})]);
    for (const k of exKeys) {
      const a = local.exercises?.[k];
      const b = remote.exercises?.[k];
      if (!a) merged.exercises[k] = b;
      else if (!b) merged.exercises[k] = a;
      else merged.exercises[k] = {
        passed: Boolean(a.passed || b.passed),
        lastCode: a.lastCode || b.lastCode || '',
      };
    }

    const exByIdKeys = new Set([...Object.keys(remote.exercisesById || {}), ...Object.keys(local.exercisesById || {})]);
    for (const k of exByIdKeys) {
      const a = local.exercisesById?.[k];
      const b = remote.exercisesById?.[k];
      if (!a) merged.exercisesById[k] = b;
      else if (!b) merged.exercisesById[k] = a;
      else merged.exercisesById[k] = {
        passed: Boolean(a.passed || b.passed),
        lastCode: a.lastCode || b.lastCode || '',
      };
    }
    return merged;
  }

  function scheduleSync() {
    if (!session?.token || !syncEnabled) return;
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { pushProgressToServer(); }, 1200);
  }

  async function pushProgressToServer() {
    if (!session?.token || !syncEnabled) return { ok: false };
    try {
      const res = await fetch('/api/progress', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.token}`,
        },
        body: JSON.stringify({ progress: state }),
      });
      if (res.status === 401) {
        saveSession(null);
        return { ok: false, error: 'Session expired.' };
      }
      const data = await res.json();
      if (data.ok && data.updatedAt) {
        saveSession({ ...session, updatedAt: data.updatedAt });
      }
      return data;
    } catch {
      return { ok: false, error: 'Sync unavailable.' };
    }
  }

  async function pullAndMergeProgress() {
    if (!session?.token || !syncEnabled) return;
    try {
      const res = await fetch('/api/progress', {
        headers: { 'Authorization': `Bearer ${session.token}` },
      });
      if (res.status === 401) {
        saveSession(null);
        return;
      }
      const data = await res.json();
      if (data.ok && data.progress) {
        state = mergeProgress(state, data.progress);
        saveStateLocalOnly();
        applyTheme();
        render();
        saveSession({ ...session, updatedAt: data.updatedAt || session.updatedAt });
      }
    } catch {
      // keep working offline with localStorage
    }
  }

  function saveStateLocalOnly() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
    updateGlobalProgress();
  }

  function saveState() {
    saveStateLocalOnly();
    scheduleSync();
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getChapterExercises(ch) {
    return [ch.exercise, ...(ch.extraExercises || [])];
  }

  function isExercisePassed(ch, ex) {
    if (state.exercisesById && state.exercisesById[ex.id]?.passed) return true;
    if (ex.id === ch.exercise.id && state.exercises[ch.id]?.passed) return true;
    return false;
  }

  function getChapterLabStatus(ch) {
    const all = getChapterExercises(ch);
    const solved = all.filter((ex) => isExercisePassed(ch, ex)).length;
    return { solved, total: all.length, complete: solved === all.length };
  }

  function computeProgress() {
    const totalItems = CHAPTERS.length * 3 + TESTS.length;
    let done = 0;
    for (const ch of CHAPTERS) {
      if (state.lessonsRead[ch.id]) done++;
      if (state.quizzes[ch.id]?.passed) done++;
      if (getChapterLabStatus(ch).complete) done++;
    }
    for (const t of TESTS) {
      if (state.tests[t.id]?.passed) done++;
    }
    const pct = totalItems ? Math.round((done / totalItems) * 100) : 0;
    return { done, totalItems, pct };
  }

  function updateGlobalProgress() {
    const { pct } = computeProgress();
    const pill = document.getElementById('globalProgressPill');
    if (pill) pill.textContent = `${pct}%`;
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme || 'dark');
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = state.theme === 'light' ? '☾' : '☀';
  }

  let runnerBackend = 'unknown'; // 'local' | 'playground'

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
    const passedMatch = (output || '').match(/(\d+)\s+passed/);
    const failedMatch = (output || '').match(/(\d+)\s+failed/);
    return {
      passed: passedMatch ? Number(passedMatch[1]) : 0,
      failed: failedMatch ? Number(failedMatch[1]) : 0,
    };
  }

  function setCompilerBadge(stateClass, label, title) {
    const badge = document.getElementById('compilerStatus');
    const text = document.getElementById('compilerText');
    if (!badge || !text) return;
    badge.classList.remove('ok', 'err');
    if (stateClass) badge.classList.add(stateClass);
    text.textContent = label;
    if (title) badge.title = title;
  }

  async function checkHealth() {
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('health check failed');
      const data = await res.json();
      if (data.ok && data.rustcVersion) {
        runnerBackend = 'local';
        syncEnabled = Boolean(data.syncEnabled);
        const short = data.rustcVersion.split('(')[0].trim();
        setCompilerBadge('ok', short, 'Using local rustc runner server');
        if (syncEnabled && session?.token) pullAndMergeProgress();
        return;
      }
    } catch {
      // No local server or rustc unavailable — fall back to Rust Playground API
    }
    syncEnabled = false;
    runnerBackend = 'playground';
    setCompilerBadge('ok', 'Playground API', 'Local rustc unavailable — using play.rust-lang.org API');
  }

  async function runViaPlayground({ code, mode, expectedOutput }) {
    const start = Date.now();
    const res = await fetch('https://play.rust-lang.org/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel: 'stable',
        mode: 'debug',
        edition: '2021',
        crateType: 'bin',
        tests: mode === 'test',
        code,
        backtrace: false,
      }),
    });
    if (!res.ok) {
      return { ok: false, error: `Playground API returned HTTP ${res.status}` };
    }
    const raw = await res.json();
    const elapsedMs = Date.now() - start;
    const stdout = raw.stdout || '';
    const stderr = raw.stderr || '';
    const isCompileError = !raw.success && (
      /^\s*error(\[E\d{4}\])?:/m.test(stderr) ||
      stderr.includes('error: aborting due to')
    );

    if (isCompileError) {
      return {
        ok: true,
        backend: 'playground',
        compiled: false,
        success: false,
        mode,
        compileStderr: stderr,
        errorCodes: parseErrorCodes(stderr),
        stdout: '',
        stderr: '',
        exitCode: 101,
        compileMs: elapsedMs,
        runMs: 0,
      };
    }

    const testSummary = mode === 'test' ? parseTestSummary(stdout + '\n' + stderr) : null;
    let passed = Boolean(raw.success);
    let outputCheckPassed = true;
    if (passed && mode === 'run' && expectedOutput) {
      outputCheckPassed = stdout.includes(expectedOutput);
      passed = outputCheckPassed;
    }

    return {
      ok: true,
      backend: 'playground',
      compiled: true,
      success: passed,
      outputCheckPassed,
      timedOut: false,
      mode,
      compileWarnings: stderr.includes('warning:') ? stderr.trim() : '',
      compileStderr: '',
      errorCodes: [],
      stdout,
      stderr: stderr.includes('warning:') ? '' : stderr,
      exitCode: raw.success ? 0 : 1,
      compileMs: elapsedMs,
      runMs: 0,
      testSummary,
    };
  }

  async function executeRust({ code, mode, expectedOutput = '' }) {
    if (runnerBackend === 'unknown') {
      await checkHealth();
    }
    if (runnerBackend === 'local') {
      try {
        const res = await fetch('/api/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, mode, expectedOutput }),
        });
        if (res.ok) {
          const data = await res.json();
          return { ...data, backend: 'local' };
        }
        if (res.status < 500) {
          const data = await res.json().catch(() => ({}));
          return { ok: false, error: data.error || `Runner returned HTTP ${res.status}` };
        }
      } catch {
        // Local runner went away mid-session — switch seamlessly to Playground API
      }
      runnerBackend = 'playground';
      setCompilerBadge('ok', 'Playground API', 'Local rustc unavailable — using play.rust-lang.org API');
    }
    return runViaPlayground({ code, mode, expectedOutput });
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('open');
  }

  function renderSidebar() {
    const nav = document.getElementById('sidebarNav');
    const q = searchFilter.trim().toLowerCase();
    const partsMap = new Map();
    for (const ch of CHAPTERS) {
      if (!partsMap.has(ch.part)) partsMap.set(ch.part, { title: ch.partTitle, chapters: [] });
      partsMap.get(ch.part).chapters.push(ch);
    }

    let html = '';
    for (const [partNum, group] of partsMap.entries()) {
      const filtered = group.chapters.filter((ch) => {
        if (!q) return true;
        return (
          ch.title.toLowerCase().includes(q) ||
          ch.subtitle.toLowerCase().includes(q) ||
          (ch.tags || []).some((t) => t.toLowerCase().includes(q)) ||
          String(ch.id) === q
        );
      });
      if (!filtered.length) continue;

      html += `<div class="nav-part-label">Part ${partNum} · ${esc(group.title)}</div>`;
      for (const ch of filtered) {
        const active = currentView.type === 'chapter' && currentView.id === ch.id ? 'active' : '';
        const lDone = state.lessonsRead[ch.id] ? 'done' : '';
        const qDone = state.quizzes[ch.id]?.passed ? 'done' : '';
        const eDone = getChapterLabStatus(ch).complete ? 'done' : '';
        html += `
          <button class="nav-item ${active}" data-go-chapter="${ch.id}">
            <span class="nav-item-title">
              <span class="nav-num">${String(ch.id).padStart(2, '0')}</span>
              <span class="nav-text">${esc(ch.title)}</span>
            </span>
            <span class="nav-badges" title="Lesson · Quiz · IDE Exercise">
              <span class="mini-dot ${lDone}"></span>
              <span class="mini-dot ${qDone}"></span>
              <span class="mini-dot ${eDone}"></span>
            </span>
          </button>`;

        const testAfter = TESTS.find((t) => t.afterChapter === ch.id);
        if (testAfter && !q) {
          const tActive = currentView.type === 'test' && currentView.id === testAfter.id ? 'active' : '';
          const tPassed = state.tests[testAfter.id]?.passed;
          html += `
            <button class="nav-item nav-test-item ${tActive} ${tPassed ? 'passed' : ''}" data-go-test="${testAfter.id}">
              <span class="nav-item-title">
                <span class="nav-text">★ ${esc(testAfter.title.replace(/^Knowledge Test \d+: /, 'Test: '))}</span>
              </span>
              <span class="nav-test-badge">${tPassed ? 'PASS' : 'TEST'}</span>
            </button>`;
        }
      }
    }

    if (!html) {
      html = '<div style="padding:16px;color:var(--text-muted);font-size:0.86rem;">No matching chapters.</div>';
    }
    nav.innerHTML = html;

    nav.querySelectorAll('[data-go-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate({ type: 'chapter', id: Number(btn.dataset.goChapter), tab: 'lesson' });
        closeMobileSidebar();
      });
    });
    nav.querySelectorAll('[data-go-test]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate({ type: 'test', id: btn.dataset.goTest });
        closeMobileSidebar();
      });
    });
  }

  function navigate(view) {
    currentView = view;
    if (view.type === 'home') location.hash = '#/';
    else if (view.type === 'chapter') location.hash = `#/chapter/${view.id}/${view.tab || 'lesson'}`;
    else if (view.type === 'test') location.hash = `#/test/${view.id}`;
    else if (view.type === 'scratchpad') location.hash = '#/scratchpad';
    else if (view.type === 'reference') location.hash = '#/reference';
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function parseHash() {
    const hash = location.hash || '#/';
    const chMatch = hash.match(/^#\/chapter\/(\d+)(?:\/(lesson|quiz|ide|summary))?/);
    if (chMatch) {
      const id = Number(chMatch[1]);
      if (CHAPTERS.some((c) => c.id === id)) {
        return { type: 'chapter', id, tab: chMatch[2] || 'lesson' };
      }
    }
    const tMatch = hash.match(/^#\/test\/(test-\d+)/);
    if (tMatch && TESTS.some((t) => t.id === tMatch[1])) {
      return { type: 'test', id: tMatch[1] };
    }
    if (hash === '#/scratchpad') {
      return { type: 'scratchpad' };
    }
    if (hash === '#/reference') {
      return { type: 'reference' };
    }
    return { type: 'home' };
  }

  function renderHome(main) {
    const lessonsCount = Object.values(state.lessonsRead).filter(Boolean).length;
    const quizPassed = Object.values(state.quizzes).filter((q) => q?.passed).length;
    const exPassed = CHAPTERS.filter((c) => getChapterLabStatus(c).complete).length;
    const testsPassed = Object.values(state.tests).filter((t) => t?.passed).length;
    const totalTasks = CHAPTERS.reduce((s, c) => s + getChapterExercises(c).length, 0);

    const nextCh = CHAPTERS.find((c) => !state.lessonsRead[c.id] || !state.quizzes[c.id]?.passed || !getChapterLabStatus(c).complete) || CHAPTERS[0];

    const parts = [1, 2, 3, 4, 5].map((p) => {
      const chs = CHAPTERS.filter((c) => c.part === p);
      return {
        part: p,
        title: chs[0]?.partTitle || `Part ${p}`,
        chapters: chs,
        test: TESTS.find((t) => t.afterChapter === chs[chs.length - 1]?.id),
      };
    });

    main.innerHTML = `
      <section class="hero">
        <h1>Learn Rust, the hands-on way.</h1>
        <p>Follow the 20-chapter arc of <em>The Rust Programming Language</em> plus a bonus <strong>Async Rust</strong> chapter, reinforce every topic with quizzes, solve <strong>${totalTasks} Rustlings-style tasks</strong> powered by your local <code>rustc</code> compiler, and pass 5 milestone knowledge tests.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" id="resumeBtn">
            ${lessonsCount === 0 ? 'Start Chapter 1' : `Continue: Ch. ${nextCh.id} · ${esc(nextCh.title)}`} →
          </button>
          <button class="btn" id="heroRefBtn">📚 Reference & Cheatsheet</button>
          <button class="btn" id="heroScratchpadBtn">⚡ Rust Scratchpad</button>
        </div>
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Lessons Read</div>
          <div class="stat-value">${lessonsCount} / ${CHAPTERS.length}</div>
          <div class="stat-bar"><div style="width:${(lessonsCount / CHAPTERS.length) * 100}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Quizzes Passed</div>
          <div class="stat-value">${quizPassed} / ${CHAPTERS.length}</div>
          <div class="stat-bar"><div style="width:${(quizPassed / CHAPTERS.length) * 100}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">IDE Tasks Solved</div>
          <div class="stat-value">${exPassed} / ${CHAPTERS.length}</div>
          <div class="stat-bar"><div style="width:${(exPassed / CHAPTERS.length) * 100}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Milestone Tests</div>
          <div class="stat-value">${testsPassed} / ${TESTS.length}</div>
          <div class="stat-bar"><div style="width:${(testsPassed / TESTS.length) * 100}%"></div></div>
        </div>
      </section>

      <h2 style="margin: 0 0 14px; font-size: 1.25rem;">Curriculum Roadmap (${CHAPTERS.length} Chapters · 5 Parts)</h2>
      <section class="parts-grid">
        ${parts.map((g) => `
          <div class="part-card">
            <div>
              <div class="chapter-kicker">Part ${g.part}</div>
              <h3>${esc(g.title)}</h3>
              <div class="part-card-meta">Chapters ${g.chapters[0].id}–${g.chapters[g.chapters.length - 1].id}</div>
            </div>
            <div class="part-chapter-links">
              ${g.chapters.map((ch) => {
                const done = state.lessonsRead[ch.id] && state.quizzes[ch.id]?.passed && getChapterLabStatus(ch).complete;
                return `<button class="part-ch-link" data-open-ch="${ch.id}">
                  <span>${ch.id}. ${esc(ch.title)}</span>
                  <span style="color:${done ? 'var(--success)' : 'var(--text-muted)'}">${done ? '✓' : '→'}</span>
                </button>`;
              }).join('')}
              ${g.test ? `<button class="part-ch-link" style="border-style:dashed;" data-open-test="${g.test.id}">
                <span>★ ${esc(g.test.title)}</span>
                <span style="color:${state.tests[g.test.id]?.passed ? 'var(--success)' : 'var(--accent)'}">${state.tests[g.test.id]?.passed ? 'PASS' : 'TEST'}</span>
              </button>` : ''}
            </div>
          </div>
        `).join('')}
      </section>
      <p style="margin-top:28px;padding-top:16px;border-top:1px solid var(--border);font-size:0.8rem;color:var(--text-muted);">
        Independent learning project inspired by <em>The Rust Programming Language</em> (MIT/Apache-2.0) and <em>Rustlings</em> (MIT). Original lessons, quizzes, and Rustlings-style exercises released under the MIT License.
      </p>
    `;

    document.getElementById('resumeBtn').addEventListener('click', () => {
      navigate({ type: 'chapter', id: nextCh.id, tab: 'lesson' });
    });
    document.getElementById('heroScratchpadBtn').addEventListener('click', () => {
      navigate({ type: 'scratchpad' });
    });
    document.getElementById('heroRefBtn').addEventListener('click', () => {
      navigate({ type: 'reference' });
    });
    main.querySelectorAll('[data-open-ch]').forEach((b) => {
      b.addEventListener('click', () => navigate({ type: 'chapter', id: Number(b.dataset.openCh), tab: 'lesson' }));
    });
    main.querySelectorAll('[data-open-test]').forEach((b) => {
      b.addEventListener('click', () => navigate({ type: 'test', id: b.dataset.openTest }));
    });
  }

  function renderChapter(main, ch, tab) {
    const lessonDone = Boolean(state.lessonsRead[ch.id]);
    const quizState = state.quizzes[ch.id];
    const lab = getChapterLabStatus(ch);
    const prevCh = CHAPTERS.find((c) => c.id === ch.id - 1);
    const nextCh = CHAPTERS.find((c) => c.id === ch.id + 1);
    const testAfter = TESTS.find((t) => t.afterChapter === ch.id);

    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Part ${ch.part} · ${esc(ch.partTitle)} · Chapter ${ch.id} of ${CHAPTERS.length}</div>
        <h1>${esc(ch.title)}</h1>
        <p class="chapter-subtitle">${esc(ch.subtitle)}</p>
        <div class="tag-row">
          <span class="tag">⏱ ${esc(ch.duration)}</span>
          ${(ch.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>
      </div>

      <div class="tabs" role="tablist">
        <button class="tab-btn ${tab === 'lesson' ? 'active' : ''}" data-tab="lesson">
          <span class="step-num">1</span> Lesson ${lessonDone ? '<span class="tab-check">✓</span>' : ''}
        </button>
        <span class="tab-sep" aria-hidden="true">›</span>
        <button class="tab-btn ${tab === 'quiz' ? 'active' : ''}" data-tab="quiz">
          <span class="step-num">2</span> Quiz (${ch.quiz.length}) ${quizState?.passed ? '<span class="tab-check">✓</span>' : ''}
        </button>
        <span class="tab-sep" aria-hidden="true">›</span>
        <button class="tab-btn ${tab === 'ide' ? 'active' : ''}" data-tab="ide">
          <span class="step-num">3</span> Coding Lab ${lab.total > 1 ? `(${lab.solved}/${lab.total})` : ''} ${lab.complete ? '<span class="tab-check">✓</span>' : ''}
        </button>
        <span class="tab-sep" aria-hidden="true">›</span>
        <button class="tab-btn ${tab === 'summary' ? 'active' : ''}" data-tab="summary">
          <span class="step-num">4</span> Summary ${(lessonDone && quizState?.passed && lab.complete) ? '<span class="tab-check">✓</span>' : ''}
        </button>
      </div>

      <div id="tabBody"></div>

      <div class="chapter-nav-footer">
        <div>
          ${prevCh ? `<button class="btn" id="prevChBtn">← Ch. ${prevCh.id}: ${esc(prevCh.title)}</button>` : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${testAfter ? `<button class="btn btn-primary" id="takeMilestoneBtn">★ ${esc(testAfter.title)} →</button>` : ''}
          ${nextCh ? `<button class="btn" id="nextChBtn">Ch. ${nextCh.id}: ${esc(nextCh.title)} →</button>` : ''}
        </div>
      </div>
    `;

    main.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => navigate({ type: 'chapter', id: ch.id, tab: btn.dataset.tab }));
    });
    if (prevCh) {
      document.getElementById('prevChBtn').addEventListener('click', () => navigate({ type: 'chapter', id: prevCh.id, tab: 'lesson' }));
    }
    if (nextCh) {
      document.getElementById('nextChBtn').addEventListener('click', () => navigate({ type: 'chapter', id: nextCh.id, tab: 'lesson' }));
    }
    if (testAfter) {
      document.getElementById('takeMilestoneBtn').addEventListener('click', () => navigate({ type: 'test', id: testAfter.id }));
    }

    const body = document.getElementById('tabBody');
    if (tab === 'lesson') renderLessonTab(body, ch);
    else if (tab === 'quiz') renderQuizTab(body, ch);
    else if (tab === 'ide') renderIdeTab(body, ch);
    else renderSummaryTab(body, ch);
  }

  function renderLessonTab(container, ch) {
    const isRead = Boolean(state.lessonsRead[ch.id]);
    container.innerHTML = ch.sections.map((s) => `
      <article class="lesson-section">
        <h2>${esc(s.heading)}</h2>
        <p>${s.body}</p>
        ${s.code ? `
          <div class="code-block">
            <button class="copy-btn" data-copy>Copy</button>
            <pre><code>${esc(s.code)}</code></pre>
          </div>` : ''}
        ${s.callout ? `<div class="callout ${s.callout.type || ''}">${s.callout.text}</div>` : ''}
      </article>
    `).join('') + `
      <div class="lesson-footer">
        <button class="btn ${isRead ? 'btn-success' : ''}" id="markReadBtn">
          ${isRead ? '✓ Lesson Completed' : 'Mark Lesson Complete'}
        </button>
        <button class="btn btn-primary" id="goQuizBtn">Take Chapter Quiz →</button>
      </div>
    `;

    container.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = btn.parentElement.querySelector('code').textContent;
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = 'Copied!';
          setTimeout(() => (btn.textContent = 'Copy'), 1200);
        } catch {
          btn.textContent = 'Select & copy';
        }
      });
    });

    document.getElementById('markReadBtn').addEventListener('click', () => {
      state.lessonsRead[ch.id] = true;
      saveState();
      renderSidebar();
      renderChapter(document.getElementById('mainContent'), ch, 'lesson');
    });
    document.getElementById('goQuizBtn').addEventListener('click', () => {
      state.lessonsRead[ch.id] = true;
      saveState();
      navigate({ type: 'chapter', id: ch.id, tab: 'quiz' });
    });
  }

  function renderQuizUI(container, questions, savedResult, onComplete, ctaLabel) {
    let answers = {};
    let submitted = false;

    function draw() {
      let summaryHtml = '';
      if (submitted) {
        const correct = questions.filter((q, i) => answers[i] === q.answer).length;
        const pct = Math.round((correct / questions.length) * 100);
        const passed = pct >= 67;
        summaryHtml = `
          <div class="quiz-summary ${passed ? 'passed' : ''}">
            <div>
              <strong>${passed ? '✓ Passed!' : 'Keep practicing!'}</strong>
              <span style="margin-left:8px;color:var(--text-muted);">You scored ${correct}/${questions.length} (${pct}%).</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sm" id="retryQuizBtn">Retry</button>
              ${ctaLabel ? `<button class="btn btn-primary btn-sm" id="quizCtaBtn">${esc(ctaLabel)}</button>` : ''}
            </div>
          </div>`;
      } else if (savedResult) {
        summaryHtml = `
          <div class="quiz-summary ${savedResult.passed ? 'passed' : ''}">
            <div>Previous best: <strong>${savedResult.score}/${savedResult.total}</strong> ${savedResult.passed ? '(Passed)' : ''}</div>
          </div>`;
      }

      container.innerHTML = summaryHtml + questions.map((q, qi) => `
        <div class="quiz-card">
          <div class="quiz-q">${qi + 1}. ${esc(q.q)}</div>
          <div class="quiz-options">
            ${q.options.map((opt, oi) => {
              let cls = '';
              if (submitted) {
                if (oi === q.answer) cls = 'correct';
                else if (answers[qi] === oi && oi !== q.answer) cls = 'wrong';
              } else if (answers[qi] === oi) {
                cls = 'selected';
              }
              return `<button class="quiz-opt ${cls}" data-q="${qi}" data-o="${oi}" ${submitted ? 'disabled' : ''}>
                <span style="font-family:var(--font-mono);opacity:0.7;">${String.fromCharCode(65 + oi)}.</span>
                <span>${esc(opt)}</span>
              </button>`;
            }).join('')}
          </div>
          ${submitted ? `<div class="quiz-explain"><strong>Explanation:</strong> ${esc(q.explain)}</div>` : ''}
        </div>
      `).join('') + (submitted ? '' : `
        <div style="display:flex;justify-content:flex-end;margin-top:12px;">
          <button class="btn btn-primary" id="submitQuizBtn" ${Object.keys(answers).length < questions.length ? 'disabled' : ''}>
            Check Answers
          </button>
        </div>
      `);

      container.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[Number(btn.dataset.q)] = Number(btn.dataset.o);
          draw();
        });
      });

      const subBtn = document.getElementById('submitQuizBtn');
      if (subBtn) {
        subBtn.addEventListener('click', () => {
          submitted = true;
          const correct = questions.filter((q, i) => answers[i] === q.answer).length;
          onComplete(correct, questions.length);
          draw();
          window.scrollTo({ top: 120, behavior: 'smooth' });
        });
      }

      const retryBtn = document.getElementById('retryQuizBtn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          answers = {};
          submitted = false;
          draw();
        });
      }

      const ctaBtn = document.getElementById('quizCtaBtn');
      if (ctaBtn) {
        ctaBtn.addEventListener('click', () => {
          if (container._onCta) container._onCta();
        });
      }
    }
    draw();
  }

  function renderQuizTab(container, ch) {
    const quizWrap = document.createElement('div');
    const footer = document.createElement('div');
    footer.className = 'lesson-footer';
    footer.innerHTML = `
      <button class="btn" id="quizBackLessonBtn">← Back to Lesson</button>
      <button class="btn btn-primary" id="quizNextIdeBtn">Continue to Coding Lab →</button>
    `;
    container.innerHTML = '';
    container.appendChild(quizWrap);
    container.appendChild(footer);

    quizWrap._onCta = () => navigate({ type: 'chapter', id: ch.id, tab: 'ide' });
    renderQuizUI(
      quizWrap,
      ch.quiz,
      state.quizzes[ch.id],
      (score, total) => {
        const passed = score / total >= 0.66;
        const prev = state.quizzes[ch.id];
        if (!prev || score >= prev.score) {
          state.quizzes[ch.id] = { score, total, passed: passed || prev?.passed };
        }
        saveState();
        renderSidebar();
      },
      'Continue to Coding Lab →'
    );

    document.getElementById('quizBackLessonBtn').addEventListener('click', () => {
      navigate({ type: 'chapter', id: ch.id, tab: 'lesson' });
    });
    document.getElementById('quizNextIdeBtn').addEventListener('click', () => {
      navigate({ type: 'chapter', id: ch.id, tab: 'ide' });
    });
  }

  function renderIdeTab(container, ch) {
    const allEx = [ch.exercise, ...(ch.extraExercises || [])];
    let selectedIdx = 0;

    function getExState(ex) {
      if (state.exercisesById && state.exercisesById[ex.id]) return state.exercisesById[ex.id];
      if (ex.id === ch.exercise.id && state.exercises[ch.id]) return state.exercises[ch.id];
      return null;
    }

    function setExState(ex, patch) {
      state.exercisesById = state.exercisesById || {};
      state.exercisesById[ex.id] = { ...(state.exercisesById[ex.id] || {}), ...patch };
      if (ex.id === ch.exercise.id) {
        state.exercises[ch.id] = { ...(state.exercises[ch.id] || {}), ...patch };
      }
      saveState();
    }

    function drawTask() {
      const ex = allEx[selectedIdx];
      const saved = getExState(ex);
      const initialCode = saved?.lastCode || ex.starterCode;
      let hintsShown = 0;

      const switcherHtml = allEx.length > 1 ? `
        <div class="task-switcher" role="tablist" aria-label="Chapter exercises">
          ${allEx.map((item, idx) => {
            const done = getExState(item)?.passed;
            return `<button class="task-pill ${idx === selectedIdx ? 'active' : ''} ${done ? 'solved' : ''}" data-task-idx="${idx}">
              ${done ? '✓ ' : ''}Task ${idx + 1}: ${esc(item.title.split(':')[0])}
            </button>`;
          }).join('')}
        </div>` : '';

      container.innerHTML = `
      <div class="ide-wrapper">
        ${switcherHtml}
        <div class="ide-prompt-card">
          <h3>
            <span>${esc(ex.title)}</span>
            <span class="tag">${esc(ex.difficulty)}</span>
            <span class="tag">mode: ${ex.mode === 'test' ? 'rustc --test' : 'rustc run'}</span>
            ${saved?.passed ? '<span class="tag" style="color:var(--success);border-color:var(--success);">✓ Solved</span>' : ''}
          </h3>
          <p><strong>Task:</strong> ${esc(ex.prompt)}</p>
          <p>${esc(ex.instructions)}</p>
        </div>

        <div class="ide-grid">
          <div class="editor-pane">
            <div class="pane-bar">
              <span>src/main.rs</span>
              <span>Ctrl/Cmd + Enter to run</span>
            </div>
            <textarea class="editor-textarea" id="codeEditor" spellcheck="false">${esc(initialCode)}</textarea>
            <div class="ide-toolbar">
              <button class="btn btn-primary btn-sm" id="runCodeBtn">▶ ${ex.mode === 'test' ? 'Compile & Run Tests' : 'Compile & Run'}</button>
              <button class="btn btn-sm" id="resetCodeBtn">↺ Reset</button>
              <span class="spacer"></span>
              <button class="btn btn-sm" id="hintBtn">💡 Hint</button>
              <button class="btn btn-sm" id="solutionBtn">Show Solution</button>
            </div>
          </div>

          <div class="output-pane">
            <div class="pane-bar">
              <span>Compiler Output</span>
              <span id="runTiming">—</span>
            </div>
            <div class="output-status idle" id="outputStatus">Ready — click Compile & Run to invoke local rustc.</div>
            <div class="output-body" id="outputBody">Output and compiler diagnostics will appear here.</div>
            <div id="coachContainer"></div>
          </div>
        </div>

        <div id="hintsContainer"></div>

        <div class="lesson-footer">
          <button class="btn" id="ideBackBtn">${selectedIdx > 0 ? `← Back to Task ${selectedIdx}` : '← Back to Quiz'}</button>
          <button class="btn btn-primary" id="ideNextBtn">${selectedIdx < allEx.length - 1 ? `Continue to Task ${selectedIdx + 2}: ${esc(allEx[selectedIdx + 1].title.split(':')[0])} →` : 'Continue to Summary →'}</button>
        </div>
      </div>
    `;

      container.querySelectorAll('[data-task-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedIdx = Number(btn.dataset.taskIdx);
          drawTask();
        });
      });

      const editor = document.getElementById('codeEditor');
      document.getElementById('ideBackBtn').addEventListener('click', () => {
        if (selectedIdx > 0) {
          selectedIdx -= 1;
          drawTask();
        } else {
          navigate({ type: 'chapter', id: ch.id, tab: 'quiz' });
        }
      });
      document.getElementById('ideNextBtn').addEventListener('click', () => {
        if (selectedIdx < allEx.length - 1) {
          selectedIdx += 1;
          drawTask();
        } else {
          navigate({ type: 'chapter', id: ch.id, tab: 'summary' });
        }
      });
      const runBtn = document.getElementById('runCodeBtn');
      const statusEl = document.getElementById('outputStatus');
      const bodyEl = document.getElementById('outputBody');
      const timingEl = document.getElementById('runTiming');
      const coachEl = document.getElementById('coachContainer');
      const hintsEl = document.getElementById('hintsContainer');

      editor.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = editor.selectionStart;
          const end = editor.selectionEnd;
          editor.value = editor.value.slice(0, start) + '    ' + editor.value.slice(end);
          editor.selectionStart = editor.selectionEnd = start + 4;
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          runBtn.click();
        }
      });

      editor.addEventListener('input', () => {
        setExState(ex, { lastCode: editor.value });
      });

      document.getElementById('resetCodeBtn').addEventListener('click', () => {
        editor.value = ex.starterCode;
        setExState(ex, { lastCode: ex.starterCode });
      });

      document.getElementById('hintBtn').addEventListener('click', () => {
        if (hintsShown < ex.hints.length) hintsShown++;
        const shown = ex.hints.slice(0, hintsShown);
        hintsEl.innerHTML = `
          <div class="hints-box">
            <strong>Hints (${shown.length}/${ex.hints.length}):</strong>
            <ul>${shown.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          </div>`;
      });

      document.getElementById('solutionBtn').addEventListener('click', () => {
        editor.value = ex.solution;
        setExState(ex, { lastCode: ex.solution });
      });

      runBtn.addEventListener('click', async () => {
        runBtn.disabled = true;
        statusEl.className = 'output-status idle';
        statusEl.textContent = runnerBackend === 'playground'
          ? 'Compiling via Rust Playground API…'
          : 'Compiling with local rustc…';
        bodyEl.textContent = '';
        coachEl.innerHTML = '';

        try {
          const data = await executeRust({
            code: editor.value,
            mode: ex.mode,
            expectedOutput: ex.expectedOutput || '',
          });
          if (!data.ok) {
            statusEl.className = 'output-status fail';
            statusEl.textContent = 'Runner Error';
            bodyEl.textContent = data.error || 'Unknown server error.';
            return;
          }

          timingEl.textContent = data.backend === 'playground'
            ? `playground · ${data.compileMs}ms`
            : `compile ${data.compileMs}ms · run ${data.runMs}ms`;

          if (!data.compiled) {
            statusEl.className = 'output-status fail';
            statusEl.textContent = `Compilation Failed ${data.errorCodes.length ? `(${data.errorCodes.join(', ')})` : ''}`;
            bodyEl.textContent = data.compileStderr || 'No compiler output.';
            const tips = (data.errorCodes || [])
              .map((code) => ({ code, tip: (ex.errorTips && ex.errorTips[code]) || ERROR_TIPS_GLOBAL[code] }))
              .filter((x) => x.tip);
            if (tips.length) {
              coachEl.innerHTML = tips.map((t) => `<div class="coach-box"><strong>Coach (${t.code}):</strong> ${esc(t.tip)}</div>`).join('');
            }
            return;
          }

          let outputText = '';
          if (data.compileWarnings) outputText += `--- warnings ---\n${data.compileWarnings}\n\n`;
          if (data.stdout) outputText += data.stdout;
          if (data.stderr) outputText += `\n--- stderr ---\n${data.stderr}`;
          bodyEl.textContent = outputText.trim() || '(no output)';

          if (data.success) {
            statusEl.className = 'output-status pass';
            statusEl.textContent = ex.mode === 'test'
              ? `✓ All Tests Passed! (${data.testSummary?.passed || 0} passed)`
              : '✓ Output Matched — Exercise Solved!';
            setExState(ex, { passed: true, lastCode: editor.value });
            renderSidebar();
            const solveTag = container.querySelector('.ide-prompt-card h3');
            if (solveTag && !solveTag.textContent.includes('Solved')) {
              solveTag.insertAdjacentHTML('beforeend', '<span class="tag" style="color:var(--success);border-color:var(--success);">✓ Solved</span>');
            }
            const pill = container.querySelector(`[data-task-idx="${selectedIdx}"]`);
            if (pill && !pill.classList.contains('solved')) {
              pill.classList.add('solved');
              pill.textContent = '✓ ' + pill.textContent.trim();
            }
            const labNow = getChapterLabStatus(ch);
            const labTab = document.querySelector('.tab-btn[data-tab="ide"]');
            if (labTab) {
              labTab.innerHTML = `<span class="step-num">3</span> Coding Lab ${labNow.total > 1 ? `(${labNow.solved}/${labNow.total})` : ''} ${labNow.complete ? '<span class="tab-check">✓</span>' : ''}`;
            }
            const sumTab = document.querySelector('.tab-btn[data-tab="summary"]');
            if (sumTab && state.lessonsRead[ch.id] && state.quizzes[ch.id]?.passed && labNow.complete) {
              sumTab.innerHTML = `<span class="step-num">4</span> Summary <span class="tab-check">✓</span>`;
            }
          } else {
            statusEl.className = 'output-status fail';
            if (data.timedOut) {
              statusEl.textContent = 'Timed out during execution.';
            } else if (ex.mode === 'run' && ex.expectedOutput && !data.outputCheckPassed) {
              statusEl.textContent = `Compiled, but expected output to contain: "${ex.expectedOutput}"`;
            } else {
              statusEl.textContent = ex.mode === 'test'
                ? `Tests Failed (${data.testSummary?.passed || 0} passed, ${data.testSummary?.failed || 0} failed)`
                : `Exited with status ${data.exitCode}`;
            }
          }
        } catch (err) {
          statusEl.className = 'output-status fail';
          statusEl.textContent = 'Could not reach local runner server';
          bodyEl.textContent = String(err);
        } finally {
          runBtn.disabled = false;
        }
      });
    }

    drawTask();
  }

  function renderSummaryTab(container, ch) {
    const lessonDone = Boolean(state.lessonsRead[ch.id]);
    const quizState = state.quizzes[ch.id];
    const lab = getChapterLabStatus(ch);
    const allDone = lessonDone && quizState?.passed && lab.complete;
    const nextCh = CHAPTERS.find((c) => c.id === ch.id + 1);
    const testAfter = TESTS.find((t) => t.afterChapter === ch.id);

    const takeaways = (ch.summary && ch.summary.length)
      ? ch.summary
      : ch.sections.map((s) => {
          const plain = String(s.body || '')
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/<[^>]+>/g, '')
            .replace(/\s+/g, ' ')
            .trim();
          const protectedText = plain
            .replace(/\.\.\./g, '__ELLIP__')
            .replace(/\be\.g\./gi, 'e__g__')
            .replace(/\bi\.e\./gi, 'i__e__')
            .replace(/\bvs\./gi, 'vs__')
            .replace(/\betc\./gi, 'etc__')
            .replace(/([a-zA-Z0-9_])\.([a-zA-Z0-9_])/g, '$1__DOT__$2');
          const m = protectedText.match(/^.+?[.!?](?=\s+[A-Z"'`]|$)/);
          const firstSentence = (m ? m[0] : protectedText)
            .replace(/__ELLIP__/g, '...')
            .replace(/__DOT__/g, '.')
            .replace(/e__g__/g, 'e.g.')
            .replace(/i__e__/g, 'i.e.')
            .replace(/vs__/g, 'vs.')
            .replace(/etc__/g, 'etc.')
            .trim();
          return `<strong>${esc(s.heading)}:</strong> ${esc(firstSentence)}`;
        });

    container.innerHTML = `
      <div class="quiz-summary ${allDone ? 'passed' : ''}">
        <div>
          <strong>${allDone ? `✓ Chapter ${ch.id} Complete!` : `Chapter ${ch.id} Recap`}</strong>
          <div style="color:var(--text-muted);font-size:0.9rem;margin-top:2px;">
            ${allDone
              ? 'You finished the lesson, passed the quiz, and solved the Coding Lab task.'
              : 'Review your progress and key takeaways before moving on.'}
          </div>
        </div>
        ${testAfter
          ? `<button class="btn btn-primary" id="summaryMilestoneBtn">★ ${esc(testAfter.title)} →</button>`
          : (nextCh ? `<button class="btn btn-primary" id="summaryNextChBtn">Next: Ch. ${nextCh.id} · ${esc(nextCh.title)} →</button>` : `<button class="btn btn-primary" id="summaryHomeBtn">Back to Roadmap →</button>`)}
      </div>

      <div class="stats-grid" style="margin-bottom:18px;">
        <div class="stat-card">
          <div class="stat-label">1. Lesson</div>
          <div class="stat-value" style="font-size:1.15rem;color:${lessonDone ? 'var(--success)' : 'var(--text-muted)'};">
            ${lessonDone ? '✓ Completed' : 'Not read yet'}
          </div>
          ${!lessonDone ? `<button class="btn btn-sm" style="margin-top:10px;" id="sumGoLesson">Open Lesson →</button>` : ''}
        </div>
        <div class="stat-card">
          <div class="stat-label">2. Chapter Quiz</div>
          <div class="stat-value" style="font-size:1.15rem;color:${quizState?.passed ? 'var(--success)' : 'var(--text-muted)'};">
            ${quizState ? `${quizState.score}/${quizState.total} ${quizState.passed ? '✓ Passed' : ''}` : 'Not taken'}
          </div>
          ${!quizState?.passed ? `<button class="btn btn-sm" style="margin-top:10px;" id="sumGoQuiz">Take Quiz →</button>` : ''}
        </div>
        <div class="stat-card">
          <div class="stat-label">3. Coding Lab</div>
          <div class="stat-value" style="font-size:1.15rem;color:${lab.complete ? 'var(--success)' : 'var(--text-muted)'};">
            ${lab.complete ? `✓ Solved${lab.total > 1 ? ` (${lab.solved}/${lab.total})` : ''}` : (lab.total > 1 ? `${lab.solved}/${lab.total} solved` : 'Not solved yet')}
          </div>
          ${!lab.complete ? `<button class="btn btn-sm" style="margin-top:10px;" id="sumGoIde">Open Coding Lab →</button>` : ''}
        </div>
      </div>

      <article class="lesson-section">
        <h2>Key Takeaways</h2>
        <ul class="summary-list">
          ${takeaways.map((t) => `<li>${t}</li>`).join('')}
        </ul>
        <div class="tag-row" style="margin-top:14px;">
          <span style="font-size:0.82rem;color:var(--text-muted);">Core concepts:</span>
          ${(ch.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>
      </article>

      <div class="lesson-footer">
        <button class="btn" id="summaryBackIdeBtn">← Back to Coding Lab</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${testAfter ? `<button class="btn btn-primary" id="summaryFooterMilestoneBtn">★ ${esc(testAfter.title)} →</button>` : ''}
          ${nextCh ? `<button class="btn ${testAfter ? '' : 'btn-primary'}" id="summaryFooterNextBtn">Next: Ch. ${nextCh.id}: ${esc(nextCh.title)} →</button>` : ''}
          ${!nextCh && !testAfter ? `<button class="btn btn-primary" id="summaryFooterHomeBtn">Back to Roadmap →</button>` : ''}
        </div>
      </div>
    `;

    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    bind('sumGoLesson', () => navigate({ type: 'chapter', id: ch.id, tab: 'lesson' }));
    bind('sumGoQuiz', () => navigate({ type: 'chapter', id: ch.id, tab: 'quiz' }));
    bind('sumGoIde', () => navigate({ type: 'chapter', id: ch.id, tab: 'ide' }));
    bind('summaryBackIdeBtn', () => navigate({ type: 'chapter', id: ch.id, tab: 'ide' }));
    bind('summaryNextChBtn', () => nextCh && navigate({ type: 'chapter', id: nextCh.id, tab: 'lesson' }));
    bind('summaryFooterNextBtn', () => nextCh && navigate({ type: 'chapter', id: nextCh.id, tab: 'lesson' }));
    bind('summaryMilestoneBtn', () => testAfter && navigate({ type: 'test', id: testAfter.id }));
    bind('summaryFooterMilestoneBtn', () => testAfter && navigate({ type: 'test', id: testAfter.id }));
    bind('summaryHomeBtn', () => navigate({ type: 'home' }));
    bind('summaryFooterHomeBtn', () => navigate({ type: 'home' }));
  }

  function renderTest(main, testObj) {
    const nextCh = CHAPTERS.find((c) => c.id === testObj.afterChapter + 1);
    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Milestone Knowledge Test · Passing score: ${testObj.passingScore}%</div>
        <h1>★ ${esc(testObj.title)}</h1>
        <p class="chapter-subtitle">${esc(testObj.subtitle)}</p>
      </div>
      <div id="milestoneBody"></div>
    `;
    const body = document.getElementById('milestoneBody');
    body._onCta = () => {
      if (nextCh) navigate({ type: 'chapter', id: nextCh.id, tab: 'lesson' });
      else navigate({ type: 'home' });
    };

    renderQuizUI(
      body,
      testObj.questions,
      state.tests[testObj.id],
      (score, total) => {
        const pct = Math.round((score / total) * 100);
        const passed = pct >= testObj.passingScore;
        const prev = state.tests[testObj.id];
        if (!prev || score >= prev.score) {
          state.tests[testObj.id] = { score, total, passed: passed || prev?.passed };
        }
        saveState();
        renderSidebar();
      },
      nextCh ? `Continue to Ch. ${nextCh.id}: ${nextCh.title} →` : 'Back to Roadmap →'
    );
  }

  function renderScratchpad(main) {
    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Open Sandbox</div>
        <h1>⚡ Rust Scratchpad</h1>
        <p class="chapter-subtitle">Experiment freely with your local <code>rustc</code> compiler. Code is saved automatically in your browser.</p>
      </div>
      <div class="ide-grid">
        <div class="editor-pane">
          <div class="pane-bar">
            <span>scratchpad.rs</span>
            <span>Ctrl/Cmd + Enter to run</span>
          </div>
          <textarea class="editor-textarea" id="spEditor" spellcheck="false" style="min-height:380px;">${esc(state.scratchpadCode)}</textarea>
          <div class="ide-toolbar">
            <button class="btn btn-primary btn-sm" id="spRunBtn">▶ Compile & Run</button>
            <button class="btn btn-sm" id="spTestBtn">🧪 Run as Tests</button>
          </div>
        </div>
        <div class="output-pane">
          <div class="pane-bar"><span>Output</span><span id="spTiming">—</span></div>
          <div class="output-status idle" id="spStatus">Ready</div>
          <div class="output-body" id="spOutput">Press Compile & Run to execute your code.</div>
        </div>
      </div>
    `;

    const ed = document.getElementById('spEditor');
    const st = document.getElementById('spStatus');
    const out = document.getElementById('spOutput');
    const tim = document.getElementById('spTiming');

    ed.addEventListener('input', () => {
      state.scratchpadCode = ed.value;
      saveState();
    });
    ed.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ed.selectionStart;
        ed.value = ed.value.slice(0, s) + '    ' + ed.value.slice(ed.selectionEnd);
        ed.selectionStart = ed.selectionEnd = s + 4;
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runScratch('run');
      }
    });

    async function runScratch(mode) {
      st.className = 'output-status idle';
      st.textContent = runnerBackend === 'playground'
        ? (mode === 'test' ? 'Running tests via Playground API…' : 'Compiling via Playground API…')
        : (mode === 'test' ? 'Compiling tests…' : 'Compiling…');
      out.textContent = '';
      try {
        const data = await executeRust({ code: ed.value, mode });
        tim.textContent = data.backend === 'playground'
          ? `playground · ${data.compileMs || 0}ms`
          : `compile ${data.compileMs || 0}ms · run ${data.runMs || 0}ms`;
        if (!data.compiled) {
          st.className = 'output-status fail';
          st.textContent = 'Compilation Failed';
          out.textContent = data.compileStderr || data.error || '';
        } else {
          st.className = data.success ? 'output-status pass' : 'output-status fail';
          st.textContent = data.success ? '✓ Success' : `Exited (${data.exitCode})`;
          out.textContent = (data.compileWarnings ? `--- warnings ---\n${data.compileWarnings}\n\n` : '') + (data.stdout || '') + (data.stderr ? `\n--- stderr ---\n${data.stderr}` : '');
        }
      } catch (err) {
        st.className = 'output-status fail';
        st.textContent = 'Runner unavailable';
        out.textContent = String(err);
      }
    }

    document.getElementById('spRunBtn').addEventListener('click', () => runScratch('run'));
    document.getElementById('spTestBtn').addEventListener('click', () => runScratch('test'));
  }

  function renderReference(main) {
    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Appendix & Quick Lookup</div>
        <h1>📚 Rust Reference & Cheatsheet</h1>
        <p class="chapter-subtitle">Derivable traits, smart pointers, compiler error codes, and Rust 2021–2023 idioms in one place.</p>
      </div>

      <article class="lesson-section">
        <h2>Derivable Traits (<code>#[derive(...)]</code>)</h2>
        <div class="ref-table-wrap">
          <table class="ref-table">
            <thead><tr><th>Trait</th><th>What it enables</th><th>When to derive</th></tr></thead>
            <tbody>
              <tr><td><code>Debug</code></td><td>Formatting with <code>{:?}</code>, <code>{:#?}</code>, and <code>dbg!</code></td><td>Almost every struct/enum you write</td></tr>
              <tr><td><code>Clone</code></td><td>Explicit deep duplication via <code>.clone()</code></td><td>When callers need an owned copy of heap data</td></tr>
              <tr><td><code>Copy</code></td><td>Implicit bitwise copy instead of move (requires <code>Clone</code>)</td><td>Small stack-only value types (no heap fields)</td></tr>
              <tr><td><code>PartialEq</code> / <code>Eq</code></td><td>Equality checks with <code>==</code> and <code>!=</code></td><td>Testing (<code>assert_eq!</code>), value comparisons</td></tr>
              <tr><td><code>PartialOrd</code> / <code>Ord</code></td><td>Ordering with <code>&lt;</code>, <code>&gt;</code>, sorting, <code>BTreeMap</code> keys</td><td>Sortable types</td></tr>
              <tr><td><code>Hash</code></td><td>Use as keys in <code>HashMap</code> / <code>HashSet</code></td><td>Custom key types (pair with <code>Eq</code>)</td></tr>
              <tr><td><code>Default</code></td><td>Zero/default value via <code>T::default()</code></td><td>Config structs and builder patterns</td></tr>
            </tbody>
          </table>
        </div>
      </article>

      <article class="lesson-section">
        <h2>Borrowing & Smart Pointer Matrix</h2>
        <div class="ref-table-wrap">
          <table class="ref-table">
            <thead><tr><th>Type</th><th>Ownership</th><th>Thread-safe?</th><th>Typical use</th></tr></thead>
            <tbody>
              <tr><td><code>&amp;T</code></td><td>Shared borrow (immutable)</td><td>If <code>T: Sync</code></td><td>Read-only function parameters</td></tr>
              <tr><td><code>&amp;mut T</code></td><td>Exclusive borrow (mutable)</td><td>If <code>T: Send</code></td><td>In-place mutation without ownership transfer</td></tr>
              <tr><td><code>Box&lt;T&gt;</code></td><td>Single owner (heap)</td><td>If <code>T: Send/Sync</code></td><td>Recursive types, trait objects (<code>Box&lt;dyn Trait&gt;</code>)</td></tr>
              <tr><td><code>Rc&lt;T&gt;</code></td><td>Shared (ref-counted)</td><td>No</td><td>Multiple owners on a single thread</td></tr>
              <tr><td><code>RefCell&lt;T&gt;</code></td><td>Single owner, runtime borrows</td><td>No</td><td>Interior mutability on a single thread</td></tr>
              <tr><td><code>Arc&lt;T&gt;</code></td><td>Shared (atomic ref-count)</td><td>Yes</td><td>Multiple owners across OS threads</td></tr>
              <tr><td><code>Mutex&lt;T&gt;</code></td><td>Synchronized mutable access</td><td>Yes</td><td>Shared mutable state (paired with <code>Arc</code>)</td></tr>
              <tr><td><code>OnceLock&lt;T&gt;</code></td><td>Write-once lazy init (Rust 1.70)</td><td>Yes</td><td>Thread-safe global/static configuration</td></tr>
            </tbody>
          </table>
        </div>
      </article>

      <article class="lesson-section">
        <h2>Common Compiler Error Codes</h2>
        <div class="ref-table-wrap">
          <table class="ref-table">
            <thead><tr><th>Code</th><th>Meaning</th><th>Typical Fix</th></tr></thead>
            <tbody>
              ${Object.entries(ERROR_TIPS_GLOBAL).map(([code, tip]) => `<tr><td><code>${code}</code></td><td colspan="2">${esc(tip)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </article>

      <article class="lesson-section">
        <h2>Rust 2021–2023 Idioms Quick Reference</h2>
        <div class="code-block"><pre><code>// 1. let ... else (Rust 1.65)
let Some(val) = opt else { return; };

// 2. Inline format args (Rust 1.58)
println!("x = {x}, pretty = {rect:#?}");

// 3. Nested use imports & aliasing
use std::{cmp::Ordering, io::Result as IoResult};

// 4. Thread-safe lazy initialization (Rust 1.70)
use std::sync::OnceLock;
static CONFIG: OnceLock&lt;String&gt; = OnceLock::new();</code></pre></div>
      </article>
    `;
  }

  function render() {
    renderSidebar();
    const main = document.getElementById('mainContent');
    if (currentView.type === 'home') {
      renderHome(main);
    } else if (currentView.type === 'chapter') {
      const ch = CHAPTERS.find((c) => c.id === currentView.id) || CHAPTERS[0];
      renderChapter(main, ch, currentView.tab || 'lesson');
    } else if (currentView.type === 'test') {
      const t = TESTS.find((x) => x.id === currentView.id);
      if (t) renderTest(main, t);
      else renderHome(main);
    } else if (currentView.type === 'scratchpad') {
      renderScratchpad(main);
    } else if (currentView.type === 'reference') {
      renderReference(main);
    }
  }

  function openSyncModal() {
    const modal = document.getElementById('syncModal');
    if (!modal) return;
    modal.hidden = false;
    renderSyncModal('');
  }

  function closeSyncModal() {
    const modal = document.getElementById('syncModal');
    if (modal) modal.hidden = true;
  }

  function renderSyncModal(statusMsg, statusKind = '') {
    const body = document.getElementById('syncModalBody');
    if (!body) return;
    const { done, totalItems, pct } = computeProgress();

    let accountHtml = '';
    if (!syncEnabled) {
      accountHtml = `
        <div class="sync-section">
          <h3>Cross-Device Account Sync <span class="bonus-tag">Optional</span></h3>
          <p class="modal-sub">You are currently running without a sync server (static / Playground mode). Your progress stays safely saved on this device, and you can use <strong>Export / Import JSON</strong> below to move it between devices.</p>
        </div>`;
    } else if (session?.username) {
      const updated = session.updatedAt ? new Date(session.updatedAt).toLocaleString() : 'just now';
      accountHtml = `
        <div class="sync-section">
          <h3>Signed in as <code>@${esc(session.username)}</code> <span class="bonus-tag">Synced</span></h3>
          <p class="modal-sub">Progress auto-syncs across devices using this server. Last synced: ${esc(updated)}.</p>
          <div class="sync-row">
            <button class="btn btn-primary btn-sm" id="syncNowBtn">☁ Sync Now</button>
            <button class="btn btn-sm" id="signOutBtn">Sign Out</button>
          </div>
        </div>`;
    } else {
      accountHtml = `
        <div class="sync-section">
          <h3>Cross-Device Account Sync <span class="bonus-tag">Optional</span></h3>
          <p class="modal-sub">No account is required. Create a lightweight account or sign in to keep progress synced across devices (existing device progress is merged automatically).</p>
          <div class="sync-form">
            <input id="syncUser" type="text" placeholder="Username (3–24 chars)" autocomplete="username" />
            <input id="syncPass" type="password" placeholder="Password (6+ chars)" autocomplete="current-password" />
            <div class="sync-row">
              <button class="btn btn-primary btn-sm" id="loginBtn">Sign In</button>
              <button class="btn btn-sm" id="registerBtn">Create Account</button>
            </div>
          </div>
        </div>`;
    }

    body.innerHTML = `
      <div class="sync-section">
        <h3>This Device (Default)</h3>
        <p class="modal-sub">Current mastery: <strong>${done}/${totalItems} (${pct}%)</strong> saved automatically in browser storage.</p>
        <div class="sync-row">
          <button class="btn btn-sm" id="exportProgressBtn">↓ Export Backup (JSON)</button>
          <button class="btn btn-sm" id="importProgressBtn">↑ Import Backup</button>
          <input type="file" id="importFileInput" accept="application/json,.json" hidden />
        </div>
      </div>
      ${accountHtml}
      ${statusMsg ? `<div class="sync-msg ${esc(statusKind)}">${esc(statusMsg)}</div>` : ''}
    `;

    document.getElementById('exportProgressBtn').addEventListener('click', () => {
      const payload = { app: 'LearnRust', version: 1, exportedAt: new Date().toISOString(), progress: state };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `learnrust-progress-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      renderSyncModal('Backup exported.', 'ok');
    });

    const fileInput = document.getElementById('importFileInput');
    document.getElementById('importProgressBtn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const imported = parsed.progress || parsed;
        if (!imported || typeof imported !== 'object') throw new Error('Invalid backup format.');
        state = mergeProgress(state, imported);
        saveState();
        applyTheme();
        render();
        renderSyncModal('Backup merged into this device!', 'ok');
      } catch (err) {
        renderSyncModal(`Import failed: ${err.message}`, 'err');
      }
    });

    const syncNow = document.getElementById('syncNowBtn');
    if (syncNow) {
      syncNow.addEventListener('click', async () => {
        const res = await pushProgressToServer();
        if (res.ok) renderSyncModal('Synced successfully.', 'ok');
        else renderSyncModal(res.error || 'Sync failed.', 'err');
      });
    }

    const signOut = document.getElementById('signOutBtn');
    if (signOut) {
      signOut.addEventListener('click', async () => {
        try {
          await fetch('/api/auth/logout', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${session.token}` },
          });
        } catch {
          // ignore network error on logout
        }
        saveSession(null);
        renderSyncModal('Signed out. Your progress remains saved on this device.', 'ok');
      });
    }

    async function submitAuth(endpoint) {
      const username = (document.getElementById('syncUser')?.value || '').trim();
      const password = document.getElementById('syncPass')?.value || '';
      if (!username || !password) {
        return renderSyncModal('Enter both a username and password.', 'err');
      }
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, progress: state }),
        });
        const data = await res.json();
        if (!data.ok) return renderSyncModal(data.error || 'Authentication failed.', 'err');
        state = mergeProgress(state, data.progress);
        saveStateLocalOnly();
        saveSession({ username: data.username, token: data.token, updatedAt: data.updatedAt || null });
        await pushProgressToServer();
        applyTheme();
        render();
        renderSyncModal(`Signed in as @${data.username}. Local progress merged & synced!`, 'ok');
      } catch (err) {
        renderSyncModal(`Request failed: ${err.message}`, 'err');
      }
    }

    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) loginBtn.addEventListener('click', () => submitAuth('/api/auth/login'));
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) registerBtn.addEventListener('click', () => submitAuth('/api/auth/register'));
  }

  // Event wiring
  document.getElementById('syncBtn').addEventListener('click', openSyncModal);
  document.getElementById('closeSyncModal').addEventListener('click', closeSyncModal);
  document.getElementById('syncModal').addEventListener('click', (e) => {
    if (e.target.id === 'syncModal') closeSyncModal();
  });
  document.getElementById('themeToggle').addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme();
    saveState();
  });
  document.getElementById('brandHome').addEventListener('click', (e) => {
    e.preventDefault();
    navigate({ type: 'home' });
    closeMobileSidebar();
  });
  document.getElementById('navSearch').addEventListener('input', (e) => {
    searchFilter = e.target.value;
    renderSidebar();
  });
  document.getElementById('openReferenceBtn').addEventListener('click', () => {
    navigate({ type: 'reference' });
    closeMobileSidebar();
  });
  document.getElementById('openScratchpadBtn').addEventListener('click', () => {
    navigate({ type: 'scratchpad' });
    closeMobileSidebar();
  });
  document.getElementById('resetProgressBtn').addEventListener('click', () => {
    if (confirm('Reset all lesson, quiz, IDE, and test progress?')) {
      const keepTheme = state.theme;
      state = defaultState();
      state.theme = keepTheme;
      saveState();
      render();
    }
  });
  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarBackdrop').classList.toggle('open');
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);
  window.addEventListener('hashchange', () => {
    currentView = parseHash();
    render();
  });

  // Boot
  applyTheme();
  updateSyncPill();
  updateGlobalProgress();
  currentView = parseHash();
  render();
  checkHealth();
})();
