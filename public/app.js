(function () {
  'use strict';

  const STORAGE_KEY = 'learnrust_state_v1';
  const SESSION_KEY = 'learnrust_session_v1';
  const CHAPTERS = window.LEARN_RUST_CHAPTERS || [];
  const TESTS = window.LEARN_RUST_TESTS || [];

  const LEGAL_OPERATOR = {
    name: 'Max Heinze',
    street: 'Drevesstrasse 25',
    city: '14473 Potsdam',
    country: 'Deutschland / Germany',
    email: 'info@maxheinze.com',
    phone: '',
  };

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
      beginnerNotesOpen: false, // false = Concise (minimized by default), true = Guided (expanded)
      sidebarCollapsed: false,
      collapsedParts: {},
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

  function safeTheme(val) {
    return val === 'light' ? 'light' : 'dark';
  }

  function safeCodeStr(val) {
    return typeof val === 'string' ? val.slice(0, 65536) : '';
  }

  function safeScoreEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    const score = Number.isFinite(Number(entry.score)) ? Math.max(0, Math.floor(Number(entry.score))) : 0;
    const total = Number.isFinite(Number(entry.total)) ? Math.max(0, Math.floor(Number(entry.total))) : 0;
    return { score, total, passed: Boolean(entry.passed) };
  }

  function safeExerciseEntry(entry) {
    if (!entry || typeof entry !== 'object') return null;
    return { passed: Boolean(entry.passed), lastCode: safeCodeStr(entry.lastCode) };
  }

  function mergeProgress(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    const merged = defaultState();
    merged.theme = safeTheme(local.theme || remote.theme);
    merged.beginnerNotesOpen = Boolean(local.beginnerNotesOpen ?? remote.beginnerNotesOpen ?? false);
    merged.sidebarCollapsed = Boolean(local.sidebarCollapsed ?? false);
    merged.collapsedParts = (local.collapsedParts && typeof local.collapsedParts === 'object') ? { ...local.collapsedParts } : {};
    merged.scratchpadCode = safeCodeStr(local.scratchpadCode || remote.scratchpadCode) || merged.scratchpadCode;

    const lessonKeys = new Set([
      ...Object.keys(remote.lessonsRead || {}),
      ...Object.keys(local.lessonsRead || {}),
    ]);
    for (const k of lessonKeys) {
      if (local.lessonsRead?.[k] || remote.lessonsRead?.[k]) merged.lessonsRead[k] = true;
    }

    const quizKeys = new Set([...Object.keys(remote.quizzes || {}), ...Object.keys(local.quizzes || {})]);
    for (const k of quizKeys) {
      const a = safeScoreEntry(local.quizzes?.[k]);
      const b = safeScoreEntry(remote.quizzes?.[k]);
      if (!a && !b) continue;
      if (!a) merged.quizzes[k] = b;
      else if (!b) merged.quizzes[k] = a;
      else merged.quizzes[k] = {
        score: Math.max(a.score, b.score),
        total: Math.max(a.total, b.total),
        passed: Boolean(a.passed || b.passed),
      };
    }

    const testKeys = new Set([...Object.keys(remote.tests || {}), ...Object.keys(local.tests || {})]);
    for (const k of testKeys) {
      const a = safeScoreEntry(local.tests?.[k]);
      const b = safeScoreEntry(remote.tests?.[k]);
      if (!a && !b) continue;
      if (!a) merged.tests[k] = b;
      else if (!b) merged.tests[k] = a;
      else merged.tests[k] = {
        score: Math.max(a.score, b.score),
        total: Math.max(a.total, b.total),
        passed: Boolean(a.passed || b.passed),
      };
    }

    const exKeys = new Set([...Object.keys(remote.exercises || {}), ...Object.keys(local.exercises || {})]);
    for (const k of exKeys) {
      const a = safeExerciseEntry(local.exercises?.[k]);
      const b = safeExerciseEntry(remote.exercises?.[k]);
      if (!a && !b) continue;
      if (!a) merged.exercises[k] = b;
      else if (!b) merged.exercises[k] = a;
      else merged.exercises[k] = {
        passed: Boolean(a.passed || b.passed),
        lastCode: a.lastCode || b.lastCode || '',
      };
    }

    const exByIdKeys = new Set([...Object.keys(remote.exercisesById || {}), ...Object.keys(local.exercisesById || {})]);
    for (const k of exByIdKeys) {
      const a = safeExerciseEntry(local.exercisesById?.[k]);
      const b = safeExerciseEntry(remote.exercisesById?.[k]);
      if (!a && !b) continue;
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

  function readyStatusMessage() {
    return runnerBackend === 'playground'
      ? 'Ready — click Compile & Run to run via Rust Playground API.'
      : 'Ready — click Compile & Run to invoke local rustc.';
  }

  function refreshIdleOutputStatus() {
    const el = document.getElementById('outputStatus');
    if (el && el.dataset.readyIdle === '1') {
      el.textContent = readyStatusMessage();
    }
  }

  async function checkHealth() {
    let serverSync = false;
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('health check failed');
      const data = await res.json();
      serverSync = Boolean(data.syncEnabled);
      if (data.ok && data.rustcVersion) {
        runnerBackend = 'local';
        syncEnabled = serverSync;
        const short = data.rustcVersion.split('(')[0].trim();
        setCompilerBadge('ok', short, 'Using local rustc runner server');
        refreshIdleOutputStatus();
        if (syncEnabled && session?.token) pullAndMergeProgress();
        return;
      }
    } catch {
      // No local server or rustc unavailable — fall back to Rust Playground API
    }
    syncEnabled = serverSync;
    runnerBackend = 'playground';
    setCompilerBadge('ok', 'Playground API', 'Local rustc unavailable — using play.rust-lang.org API');
    refreshIdleOutputStatus();
    if (syncEnabled && session?.token) pullAndMergeProgress();
  }

  function splitPlaygroundStderr(rawStderr) {
    const text = (rawStderr || '').replace(/\r\n/g, '\n');
    const lines = text.split('\n');
    const runningIdx = lines.findIndex((line) =>
      /^\s*Running\s+(?:`[^`]+`|unittests\b|tests\/|.*\([^)]+\))/.test(line)
    );
    if (runningIdx === -1) {
      const cleanedCompile = lines
        .filter((line) => !/^\s*Compiling\s+playground\b/.test(line))
        .join('\n')
        .trim();
      return {
        reachedRun: false,
        compileOutput: cleanedCompile || text.trim(),
        runtimeStderr: '',
      };
    }

    const compileLines = lines.slice(0, runningIdx).filter(
      (line) => !/^\s*(Compiling|Finished)\s+/.test(line)
    );
    const runtimeLines = lines.slice(runningIdx + 1).filter(
      (line) => !/^error:\s+test failed,\s+to rerun pass\b/.test(line.trim())
    );

    return {
      reachedRun: true,
      compileOutput: compileLines.join('\n').trim(),
      runtimeStderr: runtimeLines.join('\n').trim(),
    };
  }

  function parsePlaygroundExitCode(exitDetail, success) {
    if (success) return 0;
    const m = String(exitDetail || '').match(/Exited with status (\d+)/i);
    return m ? Number(m[1]) : 1;
  }

  let lastPlaygroundRunAt = 0;

  async function runViaPlayground({ code, mode, expectedOutput }) {
    if (!code || !code.trim()) {
      return { ok: false, error: 'Code cannot be empty.' };
    }
    const now = Date.now();
    if (now - lastPlaygroundRunAt < 900) {
      return { ok: false, error: 'Please wait a moment before running again.' };
    }
    lastPlaygroundRunAt = now;

    const start = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);
    let res;
    try {
      res = await fetch('https://play.rust-lang.org/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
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
    } catch (err) {
      clearTimeout(timeoutId);
      if (err && err.name === 'AbortError') {
        return { ok: false, error: 'Rust Playground API timed out after 20s. Please try again.' };
      }
      return { ok: false, error: `Could not reach play.rust-lang.org: ${err.message || err}` };
    }
    clearTimeout(timeoutId);

    if (res.status === 429) {
      return { ok: false, error: 'Rust Playground API is temporarily rate-limiting requests (HTTP 429). Wait a few seconds and try again.' };
    }
    if (!res.ok) {
      return { ok: false, error: `Rust Playground API returned HTTP ${res.status}. Please try again shortly.` };
    }
    const raw = await res.json();
    const elapsedMs = Date.now() - start;
    const stdout = raw.stdout || '';
    const stderr = raw.stderr || '';
    const split = splitPlaygroundStderr(stderr);
    const timedOut = /timed out|timeout|SIGKILL|Killed/i.test(raw.exitDetail || '');
    const isCompileError = !raw.success && !split.reachedRun && (
      /^\s*error(\[E\d{4}\])?:/m.test(split.compileOutput) ||
      split.compileOutput.includes('error: aborting due to') ||
      split.compileOutput.includes('error: could not compile') ||
      (!stdout.trim() && !timedOut)
    );

    if (isCompileError) {
      return {
        ok: true,
        backend: 'playground',
        compiled: false,
        success: false,
        mode,
        compileStderr: split.compileOutput || stderr,
        errorCodes: parseErrorCodes(split.compileOutput || stderr),
        stdout: '',
        stderr: '',
        exitCode: parsePlaygroundExitCode(raw.exitDetail, false),
        compileMs: elapsedMs,
        runMs: 0,
      };
    }

    const testSummary = mode === 'test'
      ? parseTestSummary(stdout + '\n' + split.runtimeStderr)
      : null;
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
      timedOut,
      mode,
      compileWarnings: split.compileOutput,
      compileStderr: '',
      errorCodes: [],
      stdout,
      stderr: split.runtimeStderr,
      exitCode: parsePlaygroundExitCode(raw.exitDetail, raw.success),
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

  function applySidebarState() {
    const sidebar = document.getElementById('sidebar');
    const btn = document.getElementById('sidebarCollapseBtn');
    const collapsed = Boolean(state.sidebarCollapsed);
    if (sidebar) sidebar.classList.toggle('collapsed', collapsed);
    if (btn) {
      btn.textContent = collapsed ? '»' : '«';
      btn.setAttribute('aria-expanded', String(!collapsed));
      btn.setAttribute('aria-label', collapsed ? 'Expand curriculum sidebar' : 'Collapse curriculum sidebar');
      btn.title = collapsed ? 'Expand curriculum sidebar' : 'Collapse curriculum sidebar';
    }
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

      const isPartCollapsed = !q && Boolean(state.collapsedParts?.[partNum]);
      html += `
        <button class="nav-part-toggle ${isPartCollapsed ? 'collapsed' : ''}" type="button" data-toggle-part="${partNum}" aria-expanded="${!isPartCollapsed}">
          <span>Part ${partNum} · ${esc(group.title)}</span>
          <span class="nav-part-chevron" aria-hidden="true">▾</span>
        </button>
        <div class="nav-part-items" ${isPartCollapsed ? 'hidden' : ''}>`;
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
      html += '</div>';
    }

    if (!html) {
      html = '<div style="padding:16px;color:var(--text-muted);font-size:0.86rem;">No matching chapters.</div>';
    }
    nav.innerHTML = html;

    nav.querySelectorAll('[data-toggle-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const partNum = btn.dataset.togglePart;
        state.collapsedParts = state.collapsedParts || {};
        state.collapsedParts[partNum] = !state.collapsedParts[partNum];
        saveStateLocalOnly();
        renderSidebar();
      });
    });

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

    renderSidebarRail();
  }

  function renderSidebarRail() {
    const rail = document.getElementById('sidebarRail');
    if (!rail) return;

    const nodes = [];
    for (const ch of CHAPTERS) {
      const doneSteps = (state.lessonsRead[ch.id] ? 1 : 0)
        + (state.quizzes[ch.id]?.passed ? 1 : 0)
        + (getChapterLabStatus(ch).complete ? 1 : 0);
      const status = doneSteps === 3 ? 'done' : (doneSteps > 0 ? 'partial' : '');
      const active = currentView.type === 'chapter' && currentView.id === ch.id;
      nodes.push({
        kind: 'chapter',
        id: ch.id,
        label: String(ch.id).padStart(2, '0'),
        status,
        active,
        title: `Ch. ${String(ch.id).padStart(2, '0')} · ${ch.title} (${doneSteps}/3 complete)`,
      });

      const testAfter = TESTS.find((t) => t.afterChapter === ch.id);
      if (testAfter) {
        const passed = Boolean(state.tests[testAfter.id]?.passed);
        const tActive = currentView.type === 'test' && currentView.id === testAfter.id;
        nodes.push({
          kind: 'test',
          id: testAfter.id,
          label: '★',
          status: passed ? 'done' : '',
          active: tActive,
          title: `${testAfter.title} (${passed ? 'Passed' : 'Not passed yet'})`,
        });
      }
    }

    rail.innerHTML = nodes.map((node, idx) => {
      const cls = [
        'rail-node',
        node.kind === 'test' ? 'rail-test' : '',
        node.status,
        node.active ? 'active' : '',
      ].filter(Boolean).join(' ');
      const dataAttr = node.kind === 'chapter'
        ? `data-rail-ch="${node.id}"`
        : `data-rail-test="${node.id}"`;
      const connector = idx < nodes.length - 1
        ? `<span class="rail-connector ${node.status}" aria-hidden="true"></span>`
        : '';
      return `
        <div class="rail-step">
          <button type="button" class="${cls}" ${dataAttr} title="${esc(node.title)}" aria-label="${esc(node.title)}">${node.label}</button>
          ${connector}
        </div>`;
    }).join('');

    rail.querySelectorAll('[data-rail-ch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate({ type: 'chapter', id: Number(btn.dataset.railCh), tab: 'lesson' });
      });
    });
    rail.querySelectorAll('[data-rail-test]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate({ type: 'test', id: btn.dataset.railTest });
      });
    });

    const railRef = document.getElementById('railReferenceBtn');
    const railSp = document.getElementById('railScratchpadBtn');
    if (railRef) railRef.classList.toggle('active', currentView.type === 'reference');
    if (railSp) railSp.classList.toggle('active', currentView.type === 'scratchpad');
  }

  function viewToPath(view) {
    if (view.type === 'home') return '/';
    if (view.type === 'chapter') {
      const tab = view.tab || 'lesson';
      return tab === 'lesson' ? `/chapter/${view.id}` : `/chapter/${view.id}/${tab}`;
    }
    if (view.type === 'test') return `/test/${view.id}`;
    if (view.type === 'scratchpad') return '/scratchpad';
    if (view.type === 'reference') return '/reference';
    if (view.type === 'map') return '/map';
    if (view.type === 'daily') return '/daily';
    if (view.type === 'impressum') return '/impressum';
    if (view.type === 'privacy') return '/privacy';
    return '/';
  }

  function parseRouteString(raw) {
    const clean = String(raw || '/').replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/';
    const chMatch = clean.match(/^\/chapter\/(\d+)(?:\/(lesson|quiz|ide|summary))?$/);
    if (chMatch) {
      const id = Number(chMatch[1]);
      if (CHAPTERS.some((c) => c.id === id)) {
        return { type: 'chapter', id, tab: chMatch[2] || 'lesson' };
      }
    }
    const tMatch = clean.match(/^\/test\/(test-\d+)$/);
    if (tMatch && TESTS.some((t) => t.id === tMatch[1])) {
      return { type: 'test', id: tMatch[1] };
    }
    if (clean === '/scratchpad') return { type: 'scratchpad' };
    if (clean === '/reference') return { type: 'reference' };
    if (clean === '/map') return { type: 'map' };
    if (clean === '/daily') return { type: 'daily' };
    if (clean === '/impressum') return { type: 'impressum' };
    if (clean === '/privacy' || clean === '/datenschutz') return { type: 'privacy' };
    return { type: 'home' };
  }

  function navigate(view) {
    currentView = view;
    const nextPath = viewToPath(view);
    if (location.pathname !== nextPath || location.hash) {
      history.pushState(null, '', nextPath);
    }
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function parseHash() {
    // Support legacy #/chapter/... links and upgrade them to clean paths
    if (location.hash && location.hash.startsWith('#/')) {
      const view = parseRouteString(location.hash);
      const cleanPath = viewToPath(view);
      history.replaceState(null, '', cleanPath);
      return view;
    }
    return parseRouteString(location.pathname);
  }

  function updateSeoMeta(title, description, path) {
    document.title = title;
    const fullUrl = `https://learnrust.maxheinze.com${path || '/'}`;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', fullUrl);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', title);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', description);
    const canon = document.querySelector('link[rel="canonical"]');
    if (canon) canon.setAttribute('href', fullUrl);
  }

  function isRunnableRustSnippet(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed) return false;
    // Shell comments (`# ...`) are not valid Rust (Rust uses `#[` / `#![` or `//`)
    if (/^#(?!\[|!\[)/m.test(trimmed)) return false;
    const lines = trimmed.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//'));
    if (!lines.length) return false;
    if (/^(cargo|rustc|rustup|cd|ls|cat|curl|git|npm|npx|export|IGNORE_CASE=|\$)\b/.test(lines[0])) return false;
    // Skip Cargo.toml / INI snippets
    if (/^\[(package|dependencies|workspace|profile\b|lib|bin)/.test(lines[0])) return false;
    return true;
  }

  function wrapForScratchpad(code) {
    const trimmed = String(code || '').trim();
    if (/\bfn\s+main\s*\(/.test(trimmed)) return trimmed + '\n';
    return `// Loaded from lesson — tweak and press Compile & Run!\nfn main() {\n${trimmed.split('\n').map((l) => '    ' + l).join('\n')}\n}\n`;
  }

  function openInScratchpad(code) {
    state.scratchpadCode = wrapForScratchpad(code);
    saveState();
    navigate({ type: 'scratchpad' });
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
        <p>Follow the 20-chapter arc of <em>The Rust Programming Language</em> plus a bonus <strong>Async Rust</strong> chapter, reinforce every topic with quizzes, solve <strong>${totalTasks} Rustlings-style tasks</strong> with real <code>rustc</code> diagnostics right in your browser, and pass 5 milestone knowledge tests.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" id="resumeBtn">
            ${lessonsCount === 0 ? 'Start Chapter 1' : `Continue: Ch. ${nextCh.id} · ${esc(nextCh.title)}`} →
          </button>
          <button class="btn" id="heroDailyBtn">🏆 Daily Challenge</button>
          <button class="btn" id="heroMapBtn">🗺 Skill Tree</button>
          <button class="btn" id="heroRefBtn">📚 Reference</button>
          <button class="btn" id="heroScratchpadBtn">⚡ Scratchpad</button>
        </div>
        <p class="hero-note"><strong>Why Rust in the AI era?</strong> The compiler turns memory safety and ownership mistakes into precise, machine-readable diagnostics — giving both humans and AI coding assistants a tight, trustworthy feedback loop.</p>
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
    document.getElementById('heroDailyBtn').addEventListener('click', () => {
      navigate({ type: 'daily' });
    });
    document.getElementById('heroMapBtn').addEventListener('click', () => {
      navigate({ type: 'map' });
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
    const isGuided = Boolean(state.beginnerNotesOpen);
    const hasBeginnerWalkthroughs = ch.sections.some((s) => Boolean(s.beginner));

    const outlineHtml = ch.sections.length > 1 ? `
      <div class="lesson-controls">
        <div class="lesson-outline" aria-label="Lesson sections">
          <span class="outline-label">In this lesson:</span>
          ${ch.sections.map((s, idx) => `
            <button class="outline-chip" type="button" data-jump-sec="${idx}">
              <span class="outline-num">${idx + 1}</span> ${esc(s.heading)}
            </button>
          `).join('')}
        </div>
        ${hasBeginnerWalkthroughs ? `
          <div class="reading-mode-wrap" title="Collapse or expand all Beginner walkthrough sections">
            <span class="reading-mode-label">Walkthroughs:</span>
            <div class="reading-mode-toggle" role="group" aria-label="Beginner walkthroughs">
              <button type="button" class="mode-btn ${!isGuided ? 'active' : ''}" data-reading-mode="concise">Concise</button>
              <button type="button" class="mode-btn ${isGuided ? 'active' : ''}" data-reading-mode="guided">Guided</button>
            </div>
          </div>` : ''}
      </div>` : '';

    container.innerHTML = outlineHtml + ch.sections.map((s, idx) => `
      <article class="lesson-section" id="lesson-sec-${idx}">
        <h2><span class="section-num">${String(idx + 1).padStart(2, '0')}</span> ${esc(s.heading)}</h2>
        <p class="section-lead">${s.body}</p>
        ${s.points && s.points.length ? `
          <ul class="lesson-points">
            ${s.points.map((pt) => `<li>${pt}</li>`).join('')}
          </ul>` : ''}
        ${s.code ? `
          <div class="code-block">
            <div class="code-actions">
              ${isRunnableRustSnippet(s.code) ? '<button class="copy-btn try-btn" data-try>▶ Try</button>' : ''}
              <button class="copy-btn" data-copy>Copy</button>
            </div>
            <pre><code>${esc(s.code)}</code></pre>
          </div>` : ''}
        ${s.beginner ? `
          <details class="beginner-box" ${isGuided ? 'open' : ''}>
            <summary><span class="beginner-badge">Beginner walkthrough</span> ${esc(s.beginner.title || 'Step-by-step explanation')}</summary>
            <div class="beginner-body">${s.beginner.body}</div>
          </details>` : ''}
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

    container.querySelectorAll('[data-jump-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(`lesson-sec-${btn.dataset.jumpSec}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    container.querySelectorAll('[data-reading-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const open = btn.dataset.readingMode === 'guided';
        state.beginnerNotesOpen = open;
        saveState();
        container.querySelectorAll('[data-reading-mode]').forEach((b) => {
          b.classList.toggle('active', (b.dataset.readingMode === 'guided') === open);
        });
        container.querySelectorAll('.beginner-box').forEach((d) => {
          d.open = open;
        });
      });
    });

    container.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const code = btn.closest('.code-block').querySelector('code').textContent;
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = 'Copied!';
          setTimeout(() => (btn.textContent = 'Copy'), 1200);
        } catch {
          btn.textContent = 'Select & copy';
        }
      });
    });

    container.querySelectorAll('[data-try]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.closest('.code-block').querySelector('code').textContent;
        openInScratchpad(code);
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
            <div class="output-status idle" id="outputStatus" data-ready-idle="1">${esc(readyStatusMessage())}</div>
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
        delete statusEl.dataset.readyIdle;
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
          statusEl.textContent = runnerBackend === 'playground'
            ? 'Could not reach Rust Playground API'
            : 'Could not reach local runner server';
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
        <p class="chapter-subtitle">Experiment freely with real Rust compilation (local <code>rustc</code> or <code>play.rust-lang.org</code>). Code is saved automatically in your browser.</p>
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

    const spRunBtn = document.getElementById('spRunBtn');
    const spTestBtn = document.getElementById('spTestBtn');

    async function runScratch(mode) {
      spRunBtn.disabled = true;
      spTestBtn.disabled = true;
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
        if (!data.ok) {
          st.className = 'output-status fail';
          st.textContent = 'Runner Error';
          out.textContent = data.error || 'Unknown runner error.';
        } else if (!data.compiled) {
          st.className = 'output-status fail';
          st.textContent = 'Compilation Failed';
          out.textContent = data.compileStderr || data.error || '';
        } else {
          st.className = data.success ? 'output-status pass' : 'output-status fail';
          if (mode === 'test') {
            st.textContent = data.success
              ? `✓ All Tests Passed (${data.testSummary?.passed || 0} passed)`
              : `Tests Failed (${data.testSummary?.passed || 0} passed, ${data.testSummary?.failed || 0} failed)`;
          } else {
            st.textContent = data.success ? '✓ Success' : `Exited (${data.exitCode})`;
          }
          const combined = (data.compileWarnings ? `--- warnings ---\n${data.compileWarnings}\n\n` : '') + (data.stdout || '') + (data.stderr ? `\n--- stderr ---\n${data.stderr}` : '');
          out.textContent = combined.trim() || '(no output)';
        }
      } catch (err) {
        st.className = 'output-status fail';
        st.textContent = 'Runner unavailable';
        out.textContent = String(err);
      } finally {
        spRunBtn.disabled = false;
        spTestBtn.disabled = false;
      }
    }

    spRunBtn.addEventListener('click', () => runScratch('run'));
    spTestBtn.addEventListener('click', () => runScratch('test'));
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
        <div class="ref-head-row">
          <h2>Interactive Compiler Error Decoder</h2>
          <input id="errorSearchInput" type="search" class="ref-search" placeholder="Filter error code (e.g. E0382, borrow)…" aria-label="Filter compiler errors" />
        </div>
        <div class="error-decoder-grid" id="errorDecoderGrid"></div>
        <div class="ref-table-wrap" style="margin-top:16px;">
          <table class="ref-table">
            <thead><tr><th>Code</th><th>Meaning & Typical Fix</th></tr></thead>
            <tbody id="errorTableBody"></tbody>
          </table>
        </div>
      </article>

      <article class="lesson-section">
        <h2>Rust 2021–2023 Idioms Quick Reference</h2>
        <div class="code-block">
          <div class="code-actions"><button class="copy-btn try-btn" data-ref-try>▶ Try</button></div>
          <pre><code>// 1. let ... else (Rust 1.65)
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

    const FEATURED_ERRORS = [
      {
        code: 'E0382',
        title: 'Use of moved value',
        fix: 'Borrow with `&` instead of moving ownership, or `.clone()` if you truly need two owners.',
        fixedCode: 'fn print_len(s: &str) {\n    println!("len = {}", s.len());\n}\n\nfn main() {\n    let s = String::from("rust");\n    print_len(&s);\n    println!("{s}");\n}',
      },
      {
        code: 'E0384',
        title: 'Cannot assign twice to immutable variable',
        fix: 'Variables are immutable by default — declare with `let mut` to reassign.',
        fixedCode: 'fn main() {\n    let mut count = 1;\n    count += 1;\n    println!("{count}");\n}',
      },
      {
        code: 'E0499',
        title: 'Cannot borrow as mutable more than once',
        fix: 'Keep mutable borrows non-overlapping so only one `&mut` is active at a time.',
        fixedCode: 'fn main() {\n    let mut s = String::from("hi");\n    s.push_str("!");\n    let r2 = &mut s;\n    r2.push_str(" rust");\n    println!("{r2}");\n}',
      },
      {
        code: 'E0308',
        title: 'Mismatched types',
        fix: 'Check for an accidental trailing semicolon turning a return expression into unit `()`.',
        fixedCode: 'fn double(x: i32) -> i32 {\n    x * 2 // no semicolon -> returns i32\n}\n\nfn main() {\n    println!("{}", double(21));\n}',
      },
      {
        code: 'E0106',
        title: 'Missing lifetime specifier',
        fix: 'Relate input and output reference scopes explicitly with `<\'a>`.',
        fixedCode: 'fn longest<\'a>(x: &\'a str, y: &\'a str) -> &\'a str {\n    if x.len() >= y.len() { x } else { y }\n}\n\nfn main() {\n    println!("{}", longest("rust", "cargo"));\n}',
      },
    ];

    const gridEl = document.getElementById('errorDecoderGrid');
    const tbodyEl = document.getElementById('errorTableBody');
    const searchEl = document.getElementById('errorSearchInput');

    function drawErrors(filter) {
      const q = (filter || '').trim().toLowerCase();
      const cards = FEATURED_ERRORS.filter((e) => !q || e.code.toLowerCase().includes(q) || e.title.toLowerCase().includes(q) || e.fix.toLowerCase().includes(q));
      gridEl.innerHTML = cards.map((e, i) => `
        <div class="error-card">
          <div class="error-card-head">
            <code>${e.code}</code>
            <strong>${esc(e.title)}</strong>
          </div>
          <p>${esc(e.fix)}</p>
          <button class="btn btn-sm" data-err-try="${i}">▶ Try Fix in Scratchpad</button>
        </div>
      `).join('');
      gridEl.querySelectorAll('[data-err-try]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = cards[Number(btn.dataset.errTry)];
          if (item) openInScratchpad(item.fixedCode);
        });
      });

      const rows = Object.entries(ERROR_TIPS_GLOBAL).filter(([code, tip]) => !q || code.toLowerCase().includes(q) || tip.toLowerCase().includes(q));
      tbodyEl.innerHTML = rows.length
        ? rows.map(([code, tip]) => `<tr><td><code>${code}</code></td><td>${esc(tip)}</td></tr>`).join('')
        : '<tr><td colspan="2" style="color:var(--text-muted);">No matching error codes.</td></tr>';
    }

    drawErrors('');
    searchEl.addEventListener('input', (e) => drawErrors(e.target.value));
    const refTry = main.querySelector('[data-ref-try]');
    if (refTry) {
      refTry.addEventListener('click', () => {
        openInScratchpad('fn main() {\n    let opt = Some(42);\n    let Some(val) = opt else { return; };\n    println!("val = {val}");\n}');
      });
    }
  }

  function renderSkillTree(main) {
    const parts = [1, 2, 3, 4, 5].map((p) => {
      const chs = CHAPTERS.filter((c) => c.part === p);
      return {
        part: p,
        title: chs[0]?.partTitle || `Part ${p}`,
        chapters: chs,
        test: TESTS.find((t) => t.afterChapter === chs[chs.length - 1]?.id),
      };
    });

    const { done, totalItems, pct } = computeProgress();

    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Visual Learning Map · ${done}/${totalItems} (${pct}%)</div>
        <h1>🗺 Rust Skill Tree</h1>
        <p class="chapter-subtitle">See how every chapter builds on the last — click any node to jump straight in, or clear each Milestone Test gate to unlock mastery.</p>
      </div>

      <div class="skill-tree">
        ${parts.map((g, gi) => {
          const partDone = g.chapters.filter((ch) => state.lessonsRead[ch.id] && state.quizzes[ch.id]?.passed && getChapterLabStatus(ch).complete).length;
          return `
            <section class="tree-part">
              <div class="tree-part-head">
                <div>
                  <span class="chapter-kicker">Track ${g.part}</span>
                  <h2>${esc(g.title)}</h2>
                </div>
                <span class="tag">${partDone}/${g.chapters.length} mastered</span>
              </div>
              <div class="tree-nodes">
                ${g.chapters.map((ch) => {
                  const lDone = Boolean(state.lessonsRead[ch.id]);
                  const qDone = Boolean(state.quizzes[ch.id]?.passed);
                  const lab = getChapterLabStatus(ch);
                  const status = (lDone && qDone && lab.complete) ? 'mastered' : ((lDone || qDone || lab.solved > 0) ? 'active' : 'locked');
                  return `
                    <button class="tree-node ${status}" data-tree-ch="${ch.id}">
                      <div class="tree-node-top">
                        <span class="tree-node-num">Ch. ${ch.id}</span>
                        <span class="tree-node-badge">${status === 'mastered' ? '✓ Mastered' : (status === 'active' ? 'In progress' : 'Ready')}</span>
                      </div>
                      <div class="tree-node-title">${esc(ch.title)}</div>
                      <div class="tree-node-dots" aria-hidden="true">
                        <span class="mini-dot ${lDone ? 'done' : ''}" title="Lesson"></span>
                        <span class="mini-dot ${qDone ? 'done' : ''}" title="Quiz"></span>
                        <span class="mini-dot ${lab.complete ? 'done' : ''}" title="Coding Lab"></span>
                        <span class="tree-lab-count">${lab.solved}/${lab.total} lab</span>
                      </div>
                    </button>`;
                }).join('')}
              </div>
              ${g.test ? `
                <button class="tree-gate ${state.tests[g.test.id]?.passed ? 'passed' : ''}" data-tree-test="${g.test.id}">
                  <span>★ Milestone Gate: <strong>${esc(g.test.title)}</strong></span>
                  <span class="nav-test-badge">${state.tests[g.test.id]?.passed ? 'PASSED' : 'TAKE TEST →'}</span>
                </button>` : ''}
              ${gi < parts.length - 1 ? '<div class="tree-connector" aria-hidden="true">↓</div>' : ''}
            </section>`;
        }).join('')}
      </div>
    `;

    main.querySelectorAll('[data-tree-ch]').forEach((b) => {
      b.addEventListener('click', () => navigate({ type: 'chapter', id: Number(b.dataset.treeCh), tab: 'lesson' }));
    });
    main.querySelectorAll('[data-tree-test]').forEach((b) => {
      b.addEventListener('click', () => navigate({ type: 'test', id: b.dataset.treeTest }));
    });
  }

  let dailyTimerInterval = null;

  function getTodayDaily() {
    const bank = window.LEARN_RUST_DAILY || [];
    const dateStr = new Date().toISOString().slice(0, 10);
    if (!bank.length) return { date: dateStr, challenge: null };
    const dayIndex = Math.floor(Date.now() / 86_400_000) % bank.length;
    return { date: dateStr, challenge: bank[dayIndex] };
  }

  function formatDuration(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function computeDailyScoreLocal(attempts, elapsedMs) {
    const safeAttempts = Math.max(1, Math.floor(attempts));
    const elapsedSec = Math.max(0, Math.floor(elapsedMs / 1000));
    return Math.max(100, 1000 - (safeAttempts - 1) * 100 - Math.floor(elapsedSec / 5));
  }

  async function renderDaily(main) {
    if (dailyTimerInterval) {
      clearInterval(dailyTimerInterval);
      dailyTimerInterval = null;
    }
    const fallbackDate = new Date().toISOString().slice(0, 10);
    main.innerHTML = `<div class="loading">Loading today’s Daily Challenge (${esc(fallbackDate)})…</div>`;

    let date = fallbackDate;
    let challenge = null;
    try {
      const res = await fetch('/api/daily/today');
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.challenge) {
        date = data.date || fallbackDate;
        challenge = data.challenge;
      } else {
        main.innerHTML = `
          <div class="chapter-header">
            <div class="chapter-kicker">Daily Coding Challenge · ${esc(fallbackDate)} (UTC)</div>
            <h1>🏆 Daily Challenge</h1>
          </div>
          <div class="lesson-section">
            <p>${esc(data.error || 'Today’s challenge is not available yet.')}</p>
            <p style="color:var(--text-muted);font-size:0.9rem;">If you are the site admin, seed the <code>daily_challenges</code> table in Cloudflare D1 using <code>daily-seed.sql</code>.</p>
          </div>`;
        return;
      }
    } catch {
      main.innerHTML = `
        <div class="chapter-header">
          <div class="chapter-kicker">Daily Coding Challenge · ${esc(fallbackDate)} (UTC)</div>
          <h1>🏆 Daily Challenge</h1>
        </div>
        <div class="lesson-section">
          <p>Could not load today’s challenge from <code>/api/daily/today</code>. Please try again shortly.</p>
        </div>`;
      return;
    }

    const dailyKey = `learnrust_daily_${date}`;
    let dailyState;
    try {
      dailyState = JSON.parse(localStorage.getItem(dailyKey) || 'null');
    } catch {
      dailyState = null;
    }
    if (!dailyState || dailyState.challengeId !== challenge.id) {
      dailyState = {
        challengeId: challenge.id,
        startedAt: null,
        attempts: 0,
        solvedAt: null,
        elapsedMs: 0,
        score: null,
        submitted: false,
        lastCode: challenge.starterCode,
      };
    }

    function persistDaily() {
      try { localStorage.setItem(dailyKey, JSON.stringify(dailyState)); } catch {}
    }

    let hintsShown = 0;
    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Daily Coding Challenge · ${esc(date)} (UTC)</div>
        <h1>🏆 ${esc(challenge.title)}</h1>
        <p class="chapter-subtitle">${esc(challenge.prompt)}</p>
        <div class="tag-row">
          <span class="tag">${esc(challenge.difficulty)}</span>
          <span class="tag">Scoring: 1000 base · −100/extra attempt · −1/5s</span>
        </div>
      </div>

      <div class="daily-stats-bar">
        <span class="daily-stat-pill">⏱ Time: <strong id="dailyTimer">${formatDuration(dailyState.elapsedMs || 0)}</strong></span>
        <span class="daily-stat-pill">🎯 Attempts: <strong id="dailyAttempts">${dailyState.attempts}</strong></span>
        <span class="daily-stat-pill">★ Est. Score: <strong id="dailyScore">${dailyState.score !== null ? dailyState.score : computeDailyScoreLocal(Math.max(1, dailyState.attempts), dailyState.elapsedMs || 0)}</strong></span>
        ${dailyState.solvedAt ? '<span class="tag" style="color:var(--success);border-color:var(--success);">✓ Solved today!</span>' : ''}
      </div>

      <div class="ide-wrapper">
        <div class="ide-prompt-card">
          <p><strong>Instructions:</strong> ${esc(challenge.instructions)}</p>
        </div>

        <div class="ide-grid">
          <div class="editor-pane">
            <div class="pane-bar">
              <span>daily.rs</span>
              <span>Ctrl/Cmd + Enter to run</span>
            </div>
            <textarea class="editor-textarea" id="dailyEditor" spellcheck="false">${esc(dailyState.lastCode || challenge.starterCode)}</textarea>
            <div class="ide-toolbar">
              <button class="btn btn-primary btn-sm" id="dailyRunBtn">▶ Compile & Run Tests</button>
              <button class="btn btn-sm" id="dailyResetBtn">↺ Reset</button>
              <span class="spacer"></span>
              <button class="btn btn-sm" id="dailyHintBtn">💡 Hint</button>
            </div>
          </div>

          <div class="output-pane">
            <div class="pane-bar">
              <span>Compiler Output</span>
              <span id="dailyTiming">—</span>
            </div>
            <div class="output-status idle" id="dailyStatus">Ready — timer starts on your first edit or run.</div>
            <div class="output-body" id="dailyOutput">Pass all unit tests to unlock today’s Top-10 Leaderboard submission.</div>
            <div id="dailyCoach"></div>
          </div>
        </div>

        <div id="dailyHints"></div>
        <div id="dailySubmitWrap"></div>
      </div>

      <article class="lesson-section" style="margin-top:20px;">
        <div class="ref-head-row">
          <h2>🏅 Today’s Top 10 Leaderboard (${esc(date)})</h2>
          <button class="btn btn-sm" id="refreshLbBtn">↻ Refresh</button>
        </div>
        <div class="ref-table-wrap">
          <table class="ref-table">
            <thead><tr><th>Rank</th><th>Coder</th><th>Score</th><th>Attempts</th><th>Time</th></tr></thead>
            <tbody id="dailyLbBody"><tr><td colspan="5" style="color:var(--text-muted);">Loading leaderboard…</td></tr></tbody>
          </table>
        </div>
      </article>
    `;

    const ed = document.getElementById('dailyEditor');
    const timerEl = document.getElementById('dailyTimer');
    const attemptsEl = document.getElementById('dailyAttempts');
    const scoreEl = document.getElementById('dailyScore');
    const runBtn = document.getElementById('dailyRunBtn');
    const statusEl = document.getElementById('dailyStatus');
    const outputEl = document.getElementById('dailyOutput');
    const timingEl = document.getElementById('dailyTiming');
    const coachEl = document.getElementById('dailyCoach');
    const hintsEl = document.getElementById('dailyHints');
    const submitWrap = document.getElementById('dailySubmitWrap');
    const lbBody = document.getElementById('dailyLbBody');

    function ensureTimerStarted() {
      if (!dailyState.startedAt && !dailyState.solvedAt) {
        dailyState.startedAt = Date.now();
        persistDaily();
      }
    }

    function updateTimerTick() {
      if (dailyState.solvedAt) {
        timerEl.textContent = formatDuration(dailyState.elapsedMs);
        scoreEl.textContent = String(dailyState.score);
        return;
      }
      if (!dailyState.startedAt) return;
      const ms = Date.now() - dailyState.startedAt;
      timerEl.textContent = formatDuration(ms);
      scoreEl.textContent = String(computeDailyScoreLocal(Math.max(1, dailyState.attempts), ms));
    }

    updateTimerTick();
    if (!dailyState.solvedAt) {
      dailyTimerInterval = setInterval(updateTimerTick, 1000);
    }

    function renderLeaderboard(entries) {
      if (!entries || !entries.length) {
        lbBody.innerHTML = '<tr><td colspan="5" style="color:var(--text-muted);">No submissions yet today — be the first on the board!</td></tr>';
        return;
      }
      lbBody.innerHTML = entries.map((e, idx) => {
        const rank = idx + 1;
        const cls = rank <= 3 ? `r${rank}` : '';
        const badge = e.username ? ` <span class="tag">@${esc(e.username)}</span>` : '';
        return `<tr>
          <td class="lb-rank ${cls}">#${rank}</td>
          <td><strong>${esc(e.display_name)}</strong>${badge}</td>
          <td><strong>${e.score}</strong></td>
          <td>${e.attempts}</td>
          <td>${formatDuration(e.elapsed_ms)}</td>
        </tr>`;
      }).join('');
    }

    async function loadLeaderboard() {
      try {
        const res = await fetch(`/api/daily/leaderboard?date=${encodeURIComponent(date)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        renderLeaderboard(data.entries || []);
      } catch {
        lbBody.innerHTML = '<tr><td colspan="5" style="color:var(--text-muted);">Leaderboard unavailable right now (requires Cloudflare D1 or local server).</td></tr>';
      }
    }

    function renderSubmitBox() {
      if (!dailyState.solvedAt) { submitWrap.innerHTML = ''; return; }
      if (dailyState.submitted) {
        submitWrap.innerHTML = `<div class="daily-submit-card"><h3>✓ Submitted to Today’s Leaderboard!</h3><p class="modal-sub">Final score: <strong>${dailyState.score}</strong> · Attempts: <strong>${dailyState.attempts}</strong> · Time: <strong>${formatDuration(dailyState.elapsedMs)}</strong>.</p></div>`;
        return;
      }
      const defaultName = session?.username || '';
      submitWrap.innerHTML = `
        <div class="daily-submit-card">
          <h3>✓ Challenge Solved! Score: ${dailyState.score}</h3>
          <p class="modal-sub">Attempts: <strong>${dailyState.attempts}</strong> · Time: <strong>${formatDuration(dailyState.elapsedMs)}</strong>. Post your run to today’s Top 10:</p>
          <div class="daily-submit-row">
            <input id="dailyNameInput" type="text" maxlength="20" placeholder="Display name (2–20 chars)" value="${esc(defaultName)}" />
            <button class="btn btn-primary btn-sm" id="dailySubmitBtn">Post Score</button>
          </div>
          <div class="sync-msg" id="dailySubmitMsg"></div>
        </div>
      `;
      document.getElementById('dailySubmitBtn').addEventListener('click', async () => {
        const name = (document.getElementById('dailyNameInput').value || '').trim();
        const msgEl = document.getElementById('dailySubmitMsg');
        if (name.length < 2) {
          msgEl.className = 'sync-msg err';
          msgEl.textContent = 'Enter a display name (2–20 chars).';
          return;
        }
        try {
          const headers = { 'Content-Type': 'application/json' };
          if (session?.token) headers['Authorization'] = `Bearer ${session.token}`;
          const res = await fetch('/api/daily/leaderboard', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              date,
              challengeId: challenge.id,
              displayName: name,
              attempts: dailyState.attempts,
              elapsedMs: Math.max(500, dailyState.elapsedMs),
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            msgEl.className = 'sync-msg err';
            msgEl.textContent = data.error || 'Could not submit score.';
            return;
          }
          dailyState.submitted = true;
          dailyState.score = data.score;
          persistDaily();
          renderLeaderboard(data.entries || []);
          renderSubmitBox();
        } catch (err) {
          msgEl.className = 'sync-msg err';
          msgEl.textContent = `Submit failed: ${err.message}`;
        }
      });
    }

    ed.addEventListener('input', () => {
      ensureTimerStarted();
      dailyState.lastCode = ed.value;
      persistDaily();
    });
    ed.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const s = ed.selectionStart;
        ed.value = ed.value.slice(0, s) + '    ' + ed.value.slice(ed.selectionEnd);
        ed.selectionStart = ed.selectionEnd = s + 4;
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runBtn.click();
      }
    });

    document.getElementById('dailyResetBtn').addEventListener('click', () => {
      ed.value = challenge.starterCode;
      dailyState.lastCode = challenge.starterCode;
      persistDaily();
    });
    document.getElementById('dailyHintBtn').addEventListener('click', () => {
      if (hintsShown < challenge.hints.length) hintsShown++;
      hintsEl.innerHTML = `<div class="hints-box"><strong>Hints (${hintsShown}/${challenge.hints.length}):</strong><ul>${challenge.hints.slice(0, hintsShown).map((h) => `<li>${esc(h)}</li>`).join('')}</ul></div>`;
    });
    document.getElementById('refreshLbBtn').addEventListener('click', loadLeaderboard);

    runBtn.addEventListener('click', async () => {
      ensureTimerStarted();
      if (!dailyState.solvedAt) {
        dailyState.attempts += 1;
        attemptsEl.textContent = String(dailyState.attempts);
        persistDaily();
      }
      runBtn.disabled = true;
      statusEl.className = 'output-status idle';
      statusEl.textContent = runnerBackend === 'playground' ? 'Compiling via Rust Playground API…' : 'Compiling with local rustc…';
      outputEl.textContent = '';
      coachEl.innerHTML = '';

      try {
        const data = await executeRust({ code: ed.value, mode: 'test' });
        if (!data.ok) {
          statusEl.className = 'output-status fail';
          statusEl.textContent = 'Runner Error';
          outputEl.textContent = data.error || 'Unknown error.';
          return;
        }
        timingEl.textContent = data.backend === 'playground' ? `playground · ${data.compileMs}ms` : `compile ${data.compileMs}ms · run ${data.runMs}ms`;
        if (!data.compiled) {
          statusEl.className = 'output-status fail';
          statusEl.textContent = `Compilation Failed ${data.errorCodes.length ? `(${data.errorCodes.join(', ')})` : ''}`;
          outputEl.textContent = data.compileStderr || '';
          const tips = (data.errorCodes || []).map((c) => ({ code: c, tip: ERROR_TIPS_GLOBAL[c] })).filter((x) => x.tip);
          if (tips.length) coachEl.innerHTML = tips.map((t) => `<div class="coach-box"><strong>Coach (${t.code}):</strong> ${esc(t.tip)}</div>`).join('');
          return;
        }
        outputEl.textContent = ((data.compileWarnings ? `--- warnings ---\n${data.compileWarnings}\n\n` : '') + (data.stdout || '') + (data.stderr ? `\n--- stderr ---\n${data.stderr}` : '')).trim() || '(no output)';
        if (data.success) {
          if (!dailyState.solvedAt) {
            dailyState.solvedAt = Date.now();
            dailyState.elapsedMs = Math.max(500, dailyState.solvedAt - (dailyState.startedAt || dailyState.solvedAt));
            dailyState.score = computeDailyScoreLocal(dailyState.attempts, dailyState.elapsedMs);
            persistDaily();
            if (dailyTimerInterval) { clearInterval(dailyTimerInterval); dailyTimerInterval = null; }
            updateTimerTick();
          }
          statusEl.className = 'output-status pass';
          statusEl.textContent = `✓ All Tests Passed! Score: ${dailyState.score}`;
          renderSubmitBox();
        } else {
          statusEl.className = 'output-status fail';
          statusEl.textContent = `Tests Failed (${data.testSummary?.passed || 0} passed, ${data.testSummary?.failed || 0} failed)`;
        }
      } catch (err) {
        statusEl.className = 'output-status fail';
        statusEl.textContent = 'Runner unavailable';
        outputEl.textContent = String(err);
      } finally {
        runBtn.disabled = false;
      }
    });

    renderSubmitBox();
    loadLeaderboard();
  }

  function renderImpressum(main) {
    const op = LEGAL_OPERATOR;
    const isPlaceholder = op.name.includes('[') || op.email.includes('[');
    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">Rechtliche Angaben · Legal Notice</div>
        <h1>Impressum</h1>
        <p class="chapter-subtitle">Angaben gemäß § 5 DDG (Digitale-Dienste-Gesetz) und § 18 Abs. 2 MStV.</p>
      </div>

      <div class="tabs" role="tablist">
        <button class="tab-btn active" data-legal-nav="impressum">Impressum (Legal Notice)</button>
        <button class="tab-btn" data-legal-nav="privacy">Datenschutz / Privacy Policy</button>
      </div>

      ${isPlaceholder ? `<div class="callout important" style="margin-bottom:16px;"><strong>Before publishing:</strong> Replace the placeholder fields in <code>LEGAL_OPERATOR</code> at the top of <code>public/app.js</code> with your real name, street address (<em>ladungsfähige Anschrift</em>), and email address.</div>` : ''}

      <article class="lesson-section">
        <h2>Angaben gemäß § 5 DDG</h2>
        <address class="legal-address">
          <strong>${esc(op.name)}</strong><br />
          ${esc(op.street)}<br />
          ${esc(op.city)}<br />
          ${esc(op.country)}
        </address>
        <p><strong>Kontakt / Contact:</strong><br />
          E-Mail: <a href="mailto:${esc(op.email)}">${esc(op.email)}</a>${op.phone ? `<br />Telefon: ${esc(op.phone)}` : ''}
        </p>
      </article>

      <article class="lesson-section">
        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p>${esc(op.name)}, Anschrift wie oben angegeben.</p>
      </article>

      <article class="lesson-section">
        <h2>Hinweise zu Inhalten, Links &amp; Markenrecht</h2>
        <ul class="lesson-points">
          <li><strong>Unabhängiges Lernprojekt:</strong> LearnRust ist ein unabhängiges, nicht-kommerzielles Bildungsprojekt unter der MIT-Lizenz und steht in keiner offiziellen Verbindung zur Rust Foundation oder dem Rust Project. „Rust“ und „Cargo“ sind Marken der Rust Foundation.</li>
          <li><strong>Haftung für Inhalte:</strong> Die Lerninhalte und Codebeispiele wurden mit größter Sorgfalt erstellt; für Richtigkeit, Vollständigkeit und Aktualität wird jedoch keine Gewähr übernommen.</li>
          <li><strong>Externe Dienste &amp; Links:</strong> Für Inhalte externer Websites (wie <code>play.rust-lang.org</code> oder <code>doc.rust-lang.org</code>) sind ausschließlich deren jeweilige Betreiber verantwortlich.</li>
        </ul>
      </article>
    `;
    main.querySelectorAll('[data-legal-nav]').forEach((b) => {
      b.addEventListener('click', () => navigate({ type: b.dataset.legalNav }));
    });
  }

  function renderPrivacy(main) {
    const op = LEGAL_OPERATOR;
    main.innerHTML = `
      <div class="chapter-header">
        <div class="chapter-kicker">DSGVO / GDPR (Art. 13) &amp; TDDDG § 25</div>
        <h1>Datenschutzerklärung / Privacy Policy</h1>
        <p class="chapter-subtitle">Transparent overview of what data is (and is not) processed when using LearnRust.</p>
      </div>

      <div class="tabs" role="tablist">
        <button class="tab-btn" data-legal-nav="impressum">Impressum (Legal Notice)</button>
        <button class="tab-btn active" data-legal-nav="privacy">Datenschutz / Privacy Policy</button>
      </div>

      <article class="lesson-section">
        <h2>1. Verantwortlicher / Controller</h2>
        <p>Verantwortlich im Sinne der DSGVO (Art. 4 Nr. 7) ist / Data controller under the GDPR:</p>
        <address class="legal-address">
          <strong>${esc(op.name)}</strong><br />
          ${esc(op.street)}, ${esc(op.city)}, ${esc(op.country)}<br />
          E-Mail: <a href="mailto:${esc(op.email)}">${esc(op.email)}</a>
        </address>
      </article>

      <article class="lesson-section">
        <h2>2. Keine Cookies, kein Tracking / No Cookies or Tracking</h2>
        <p>Diese Website verwendet <strong>keine Tracking-Cookies, keine Werbenetzwerke und keine Drittanbieter-Analyse-Tools</strong> (kein Google Analytics, kein Meta Pixel usw.). Es werden keine externen Webfonts geladen.</p>
        <p>This website uses <strong>no tracking cookies, no advertising networks, and no third-party analytics</strong>. No external web fonts are loaded.</p>
      </article>

      <article class="lesson-section">
        <h2>3. Hosting über Cloudflare Pages</h2>
        <p>Diese statische Website wird über <strong>Cloudflare Pages</strong> (Cloudflare, Inc., 101 Townsend St, San Francisco, CA 94107, USA / Cloudflare Germany GmbH, Rosental 7, 80331 München) bereitgestellt.</p>
        <ul class="lesson-points">
          <li><strong>Verarbeitete Daten:</strong> Beim Aufruf der Website verarbeitet Cloudflare technisch erforderliche Zugriffsdaten (z. B. IP-Adresse, Zeitstempel, abgerufene URL, HTTP-Statuscode, Browser-/User-Agent-Informationen) zur sicheren Auslieferung und Abwehr von Angriffen (DDoS-Schutz).</li>
          <li><strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren, stabilen und schnellen Bereitstellung der Website).</li>
          <li><strong>Drittlandtransfer:</strong> Cloudflare ist unter dem EU-U.S. Data Privacy Framework (DPF) zertifiziert und verwendet EU-Standardvertragsklauseln (SCC).</li>
        </ul>
      </article>

      <article class="lesson-section">
        <h2>4. Lokaler Browserspeicher (localStorage · § 25 Abs. 2 Nr. 2 TDDDG)</h2>
        <p>Ihr Lernfortschritt (gelesene Kapitel, Quiz-Ergebnisse, gelöste Übungen, Scratchpad-Code, Hell-/Dunkel-Theme und Sidebar-Zustand) wird ausschließlich <strong>lokal in Ihrem Browser</strong> via <code>localStorage</code> gespeichert und niemals an uns übertragen.</p>
        <ul class="lesson-points">
          <li><strong>Zweck &amp; Rechtsgrundlage:</strong> Unbedingt erforderlich für die von Ihnen genutzte Lernfunktion (§ 25 Abs. 2 Nr. 2 TDDDG).</li>
          <li><strong>Löschung:</strong> Sie können diese Daten jederzeit über <strong>„Reset progress“</strong> in der Sidebar oder über die Browser-Einstellungen löschen.</li>
        </ul>
      </article>

      <article class="lesson-section">
        <h2>5. Code-Ausführung über die Rust Playground API (play.rust-lang.org)</h2>
        <p>Wenn Sie im <strong>Coding Lab</strong> oder im <strong>Rust Scratchpad</strong> aktiv auf <em>„Compile &amp; Run“</em> bzw. <em>„Compile &amp; Run Tests“</em> klicken, sendet Ihr Browser den eingegebenen Rust-Quellcode per HTTPS direkt an die öffentliche <strong>Rust Playground API</strong> (<code>https://play.rust-lang.org/execute</code>), betrieben durch das Rust Project / Integer 32 LLC (USA), um den Code zu kompilieren und auszuführen.</p>
        <ul class="lesson-points">
          <li><strong>Auslöser:</strong> Es erfolgt <strong>keine</strong> Übertragung beim bloßen Lesen von Lektionen oder Beantworten von Quizzen — erst wenn Sie aktiv eine Code-Ausführung starten.</li>
          <li><strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. b / lit. f DSGVO (Erfüllung der von Ihnen angeforderten Code-Ausführung).</li>
          <li><strong>Hinweis:</strong> Bitte geben Sie <strong>keine personenbezogenen oder vertraulichen Daten</strong> in den Code-Editor ein.</li>
        </ul>
      </article>

      <article class="lesson-section">
        <h2>6. Kontaktaufnahme per E-Mail</h2>
        <p>Wenn Sie uns per E-Mail kontaktieren, verarbeiten wir Ihre Angaben ausschließlich zur Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO) und löschen sie, sobald die Anfrage erledigt ist und keine gesetzlichen Aufbewahrungspflichten bestehen.</p>
      </article>

      <article class="lesson-section">
        <h2>7. Ihre Rechte nach der DSGVO / Your GDPR Rights</h2>
        <p>Sie haben gegenüber dem Verantwortlichen folgende Rechte hinsichtlich Ihrer personenbezogenen Daten:</p>
        <ul class="lesson-points">
          <li><strong>Auskunft</strong> (Art. 15 DSGVO), <strong>Berichtigung</strong> (Art. 16 DSGVO), <strong>Löschung</strong> (Art. 17 DSGVO), <strong>Einschränkung der Verarbeitung</strong> (Art. 18 DSGVO), <strong>Datenübertragbarkeit</strong> (Art. 20 DSGVO) und <strong>Widerspruch</strong> (Art. 21 DSGVO).</li>
          <li><strong>Beschwerderecht:</strong> Sie haben zudem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde über die Verarbeitung Ihrer personenbezogenen Daten zu beschweren (Art. 77 DSGVO).</li>
        </ul>
      </article>
    `;
    main.querySelectorAll('[data-legal-nav]').forEach((b) => {
      b.addEventListener('click', () => navigate({ type: b.dataset.legalNav }));
    });
  }

  function render() {
    renderSidebar();
    const main = document.getElementById('mainContent');
    if (currentView.type === 'home') {
      updateSeoMeta(
        'LearnRust — Interactive Rust Learning & Coding Lab',
        'Free interactive Rust learning platform with 21 structured chapters, dual-mode beginner walkthroughs, quizzes, 5 milestone tests, and an in-browser Coding Lab.',
        '/'
      );
      renderHome(main);
    } else if (currentView.type === 'chapter') {
      const ch = CHAPTERS.find((c) => c.id === currentView.id) || CHAPTERS[0];
      const canonicalPath = `/chapter/${ch.id}`;
      updateSeoMeta(
        `Ch. ${ch.id}: ${ch.title} — LearnRust`,
        `${ch.subtitle}. Interactive Rust lesson, reinforcement quiz, and Coding Lab exercises.`,
        canonicalPath
      );
      renderChapter(main, ch, currentView.tab || 'lesson');
    } else if (currentView.type === 'test') {
      const t = TESTS.find((x) => x.id === currentView.id);
      if (t) {
        updateSeoMeta(`${t.title} — LearnRust`, t.subtitle, `/test/${t.id}`);
        renderTest(main, t);
      } else {
        updateSeoMeta('LearnRust — Interactive Rust Learning & Coding Lab', 'Free interactive Rust learning platform.', '/');
        renderHome(main);
      }
    } else if (currentView.type === 'scratchpad') {
      updateSeoMeta(
        'Rust Scratchpad — LearnRust',
        'Run and test Rust snippets directly in your browser using rustc or the Rust Playground API.',
        '/scratchpad'
      );
      renderScratchpad(main);
    } else if (currentView.type === 'reference') {
      updateSeoMeta(
        'Reference & Cheatsheet — LearnRust',
        'Quick lookup for Rust derivable traits, smart pointers, interactive compiler error decoder, and modern 2021–2023 idioms.',
        '/reference'
      );
      renderReference(main);
    } else if (currentView.type === 'map') {
      updateSeoMeta(
        'Rust Skill Tree Map — LearnRust',
        'Visual progress map across all 5 Rust learning tracks, 21 chapters, and 5 Milestone Tests.',
        '/map'
      );
      renderSkillTree(main);
    } else if (currentView.type === 'daily') {
      updateSeoMeta(
        'Daily Rust Challenge & Leaderboard — LearnRust',
        'Solve today’s daily Rust coding challenge scored on correctness, attempts, and speed — and climb the Top 10 leaderboard.',
        '/daily'
      );
      renderDaily(main);
    } else if (currentView.type === 'impressum') {
      updateSeoMeta('Impressum — LearnRust', 'Legal notice (Impressum) for LearnRust.', '/impressum');
      renderImpressum(main);
    } else if (currentView.type === 'privacy') {
      updateSeoMeta('Datenschutz / Privacy — LearnRust', 'Privacy policy (Datenschutzerklärung) for LearnRust.', '/privacy');
      renderPrivacy(main);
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
            <button class="btn btn-sm ghost-btn danger" id="deleteAccountBtn">Delete Account</button>
          </div>
        </div>`;
    } else {
      accountHtml = `
        <div class="sync-section">
          <h3>Cross-Device Account Sync <span class="bonus-tag">Optional</span></h3>
          <p class="modal-sub">No account is required. Create a lightweight account or sign in to keep progress synced across devices (existing device progress is merged automatically).</p>
          <div class="sync-form">
            <input id="syncUser" type="text" placeholder="Username (3–24 chars)" autocomplete="username" />
            <input id="syncPass" type="password" placeholder="Password (8+ chars)" autocomplete="current-password" />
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

    const deleteAccount = document.getElementById('deleteAccountBtn');
    if (deleteAccount) {
      deleteAccount.addEventListener('click', async () => {
        if (!confirm(`Permanently delete @${session.username} and all synced server data? Your local device progress will remain.`)) {
          return;
        }
        try {
          const res = await fetch('/api/auth/account', {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${session.token}` },
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) return renderSyncModal(data.error || 'Could not delete account.', 'err');
          saveSession(null);
          renderSyncModal('Account and synced data deleted. Local progress remains on this device.', 'ok');
        } catch (err) {
          renderSyncModal(`Delete failed: ${err.message}`, 'err');
        }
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('syncModal');
      if (modal && !modal.hidden) closeSyncModal();
    }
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
  document.getElementById('openDailyBtn').addEventListener('click', () => {
    navigate({ type: 'daily' });
    closeMobileSidebar();
  });
  document.getElementById('railDailyBtn').addEventListener('click', () => {
    navigate({ type: 'daily' });
    closeMobileSidebar();
  });
  document.getElementById('openMapBtn').addEventListener('click', () => {
    navigate({ type: 'map' });
    closeMobileSidebar();
  });
  document.getElementById('railMapBtn').addEventListener('click', () => {
    navigate({ type: 'map' });
    closeMobileSidebar();
  });
  document.getElementById('openReferenceBtn').addEventListener('click', () => {
    navigate({ type: 'reference' });
    closeMobileSidebar();
  });
  document.getElementById('openScratchpadBtn').addEventListener('click', () => {
    navigate({ type: 'scratchpad' });
    closeMobileSidebar();
  });
  document.getElementById('railReferenceBtn').addEventListener('click', () => {
    navigate({ type: 'reference' });
  });
  document.getElementById('railScratchpadBtn').addEventListener('click', () => {
    navigate({ type: 'scratchpad' });
  });
  document.getElementById('resetProgressBtn').addEventListener('click', () => {
    if (confirm('Reset all lesson, quiz, IDE, and test progress?')) {
      const keepTheme = state.theme;
      const keepBeginnerOpen = state.beginnerNotesOpen;
      const keepSidebar = state.sidebarCollapsed;
      state = defaultState();
      state.theme = keepTheme;
      state.beginnerNotesOpen = keepBeginnerOpen;
      state.sidebarCollapsed = keepSidebar;
      saveState();
      render();
    }
  });
  document.getElementById('menuToggle').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarBackdrop').classList.toggle('open');
  });
  document.getElementById('sidebarCollapseBtn').addEventListener('click', () => {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    applySidebarState();
    saveStateLocalOnly();
  });
  document.querySelectorAll('[data-nav-path]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(parseRouteString(a.dataset.navPath));
      closeMobileSidebar();
    });
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);
  window.addEventListener('popstate', () => {
    currentView = parseHash();
    render();
  });
  window.addEventListener('hashchange', () => {
    currentView = parseHash();
    render();
  });

  // Boot
  applyTheme();
  applySidebarState();
  updateSyncPill();
  updateGlobalProgress();
  currentView = parseHash();
  render();
  checkHealth();
})();
