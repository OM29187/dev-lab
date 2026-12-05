import { renderMarkdown, esc } from './markdown.js';
import { createEditor, codeBlock } from './editor.js';

// ---------------- helpers ----------------

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const md = text => h('div', { class: 'md', html: renderMarkdown(text) });

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

const view = document.getElementById('view');
const trackNav = document.getElementById('track-nav');

const state = {
  tracks: [],
  roadmap: [],
  progress: { completed: {}, flashcards: {}, lastVisited: '' },
  openTracks: new Set(JSON.parse(localStorage.getItem('openTracks') || '[]')),
};

const exKey = (t, l, e) => `${t}/${l}/${e}`;
const isDone = key => Boolean(state.progress.completed[key]);

function lessonStats(track, lesson) {
  const total = lesson.exercises.length;
  const done = lesson.exercises.filter(e => isDone(exKey(track.id, lesson.id, e))).length;
  return { total, done };
}

function trackStats(track) {
  let total = 0, done = 0;
  for (const l of track.lessons) {
    const s = lessonStats(track, l);
    total += s.total;
    done += s.done;
  }
  return { total, done };
}

function progressBar(done, total) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return h('div', { class: 'progress', title: `${done} of ${total} exercises` },
    h('div', { class: 'progress-fill', style: `width:${pct}%` }));
}

function findLesson(trackId, lessonId) {
  const track = state.tracks.find(t => t.id === trackId);
  const lesson = track?.lessons.find(l => l.id === lessonId);
  return { track, lesson };
}

function allLessons() {
  return state.tracks.flatMap(t => t.lessons.map(l => ({ track: t, lesson: l })));
}

function showError(err) {
  view.replaceChildren(h('div', { class: 'card error-card' },
    h('h2', {}, 'Something went wrong'),
    h('pre', { class: 'output error' }, err.message || String(err))));
}

// ---------------- sidebar ----------------

function renderSidebar() {
  const current = location.hash;
  document.querySelectorAll('[data-nav]').forEach(a => {
    const nav = a.dataset.nav;
    const active = nav === 'home' ? (current === '' || current === '#/' || current === '#') : current.startsWith(`#/${nav}`);
    a.classList.toggle('active', active);
  });

  trackNav.replaceChildren(...state.tracks.map(track => {
    const s = trackStats(track);
    const open = state.openTracks.has(track.id) || current.startsWith(`#/lesson/${track.id}/`);
    const header = h('button', {
      class: 'track-toggle' + (open ? ' open' : ''),
      onclick: () => {
        if (state.openTracks.has(track.id)) state.openTracks.delete(track.id);
        else state.openTracks.add(track.id);
        localStorage.setItem('openTracks', JSON.stringify([...state.openTracks]));
        renderSidebar();
      },
    },
    h('span', { class: 'track-icon' }, track.icon || '•'),
    h('span', { class: 'track-name' }, track.title),
    h('span', { class: 'track-count' }, `${s.done}/${s.total}`));

    const list = open ? h('ul', { class: 'lesson-list' }, track.lessons.map(lesson => {
      const ls = lessonStats(track, lesson);
      const href = `#/lesson/${track.id}/${lesson.id}`;
      const status = ls.total && ls.done === ls.total ? 'done' : ls.done ? 'partial' : '';
      return h('li', {},
        h('a', { href, class: (current === href ? 'active ' : '') + status },
          h('span', { class: 'dot' }),
          h('span', {}, lesson.title)));
    })) : null;
    return h('div', { class: 'track-group' }, header, list);
  }));
}

// ---------------- home ----------------

function viewHome() {
  let total = 0, done = 0;
  for (const t of state.tracks) { const s = trackStats(t); total += s.total; done += s.done; }

  const last = state.progress.lastVisited;
  let next = null;
  if (last) {
    const [t, l] = last.split('/');
    const found = findLesson(t, l);
    if (found.lesson) next = found;
  }
  if (!next) next = allLessons().find(({ track, lesson }) => { const s = lessonStats(track, lesson); return s.done < s.total; }) || allLessons()[0];

  const hero = h('section', { class: 'hero' },
    h('div', {},
      h('h1', {}, 'Build strong basics, one lesson a day'),
      h('p', { class: 'muted' }, 'Read the lesson, solve the exercises, write a short note in your own words, then commit to git.'),
      next ? h('a', { class: 'btn primary', href: `#/lesson/${next.track.id}/${next.lesson.id}` },
        last ? 'Continue: ' : 'Start: ', next.lesson.title) : null),
    h('div', { class: 'hero-stat' },
      h('div', { class: 'big-number' }, `${done}`, h('span', {}, ` / ${total}`)),
      h('div', { class: 'muted' }, 'exercises solved'),
      progressBar(done, total)));

  const cards = h('section', { class: 'track-grid' }, state.tracks.map(track => {
    const s = trackStats(track);
    const firstOpen = track.lessons.find(l => { const ls = lessonStats(track, l); return ls.done < ls.total; }) || track.lessons[0];
    return h('a', { class: 'track-card', href: `#/lesson/${track.id}/${firstOpen.id}` },
      h('div', { class: 'track-card-head' },
        h('span', { class: 'track-icon big' }, track.icon || '•'),
        h('div', {}, h('h3', {}, track.title), h('div', { class: 'muted small' }, `${track.lessons.length} lesson${track.lessons.length === 1 ? '' : 's'} · ${s.done}/${s.total} done`))),
      h('p', { class: 'muted' }, track.description || ''),
      progressBar(s.done, s.total));
  }));

  const roadmap = h('section', { class: 'card' },
    h('h2', {}, '16-week roadmap'),
    h('p', { class: 'muted' }, 'About 11 hours a week: 1 hour on weekdays, 3 hours on each weekend day.'),
    h('div', { class: 'table-wrap' }, h('table', { class: 'roadmap' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Weeks'), h('th', {}, 'Focus'), h('th', {}, 'In this lab'))),
      h('tbody', {}, state.roadmap.map(row => h('tr', {},
        h('td', { class: 'nowrap' }, row.weeks),
        h('td', {}, row.focus),
        h('td', {}, row.lessons?.length
          ? h('div', { class: 'chips' }, row.lessons.map(key => {
            const [t, l] = key.split('/');
            const f = findLesson(t, l);
            if (!f.lesson) return null;
            const s = lessonStats(f.track, f.lesson);
            const cls = 'chip' + (s.total && s.done === s.total ? ' done' : '');
            return h('a', { class: cls, href: `#/lesson/${t}/${l}` }, f.lesson.title);
          }))
          : h('span', { class: 'muted small' }, row.note || 'Coming soon: add your own lessons'))))))));

  const routine = h('section', { class: 'card' },
    h('h2', {}, 'Daily routine'),
    md([
      '1. **Read** one lesson (15–20 min). Type the code examples yourself rather than copying them.',
      '2. **Solve** its exercises. Try for 15 minutes before opening a hint, and use hints before the solution.',
      '3. **Explain** it in the *My notes* box at the bottom of the lesson, in your own words, as if to a junior. This is what interviews test.',
      '4. **Revise** 10 cards in Flashcards.',
      '5. **Commit** your work: `git add -A` then `git commit -m "Day 5: strings"`. Your code, notes and progress are saved in `my-work/`.',
    ].join('\n')));

  view.replaceChildren(hero, cards, roadmap, routine);
}

// ---------------- lesson ----------------

async function viewLesson(trackId, lessonId) {
  const data = await api(`/api/lessons/${trackId}/${lessonId}`);
  api('/api/progress/last', { method: 'PUT', body: { key: `${trackId}/${lessonId}` } }).catch(() => {});
  state.progress.lastVisited = `${trackId}/${lessonId}`;

  const lessons = allLessons();
  const idx = lessons.findIndex(x => x.track.id === trackId && x.lesson.id === lessonId);
  const prev = lessons[idx - 1];
  const next = lessons[idx + 1];

  const header = h('div', { class: 'lesson-header' },
    h('div', { class: 'crumbs' }, h('a', { href: '#/' }, 'Home'), ' / ', data.trackTitle));

  const body = h('article', { class: 'lesson-body md', html: renderMarkdown(data.markdown) });

  const exercises = h('section', { class: 'exercises' },
    data.exercises.length ? h('h2', { class: 'section-title' }, `Practice (${data.exercises.length})`) : null,
    data.exercises.map((ex, i) => exerciseCard(trackId, lessonId, ex, i + 1)));

  const notes = await notesCard(trackId, lessonId);

  const nav = h('div', { class: 'lesson-nav' },
    prev ? h('a', { class: 'btn', href: `#/lesson/${prev.track.id}/${prev.lesson.id}` }, '← ', prev.lesson.title) : h('span'),
    next ? h('a', { class: 'btn', href: `#/lesson/${next.track.id}/${next.lesson.id}` }, next.lesson.title, ' →') : h('span'));

  view.replaceChildren(header, body, exercises, notes, nav);
  view.scrollTop = 0;
  window.scrollTo(0, 0);
}

async function notesCard(trackId, lessonId) {
  const { text } = await api(`/api/notes/${trackId}/${lessonId}`);
  const status = h('span', { class: 'muted small' }, text ? 'Saved' : '');
  const save = debounce(async value => {
    status.textContent = 'Saving…';
    try {
      await api(`/api/notes/${trackId}/${lessonId}`, { method: 'PUT', body: { text: value } });
      status.textContent = 'Saved to my-work/notes';
    } catch (e) { status.textContent = 'Save failed: ' + e.message; }
  }, 700);
  const ta = h('textarea', {
    class: 'notes',
    rows: 6,
    placeholder: 'Explain this lesson in your own words, as if to a junior. Where would you use it at work? What would you say if an interviewer asked about it?',
    oninput: e => save(e.target.value),
  });
  ta.value = text;
  return h('section', { class: 'card notes-card' },
    h('div', { class: 'row-between' }, h('h2', {}, 'My notes'), status),
    ta);
}

// ---------------- exercises ----------------

const TYPE_LABEL = { quiz: 'Quiz', predict: 'Predict the output', java: 'Write Java', sql: 'Write SQL' };

function exerciseCard(trackId, lessonId, ex, number) {
  const key = exKey(trackId, lessonId, ex.id);
  const badge = h('span', { class: 'status-badge' + (isDone(key) ? ' done' : '') }, isDone(key) ? 'Solved' : 'Not solved');
  const card = h('div', { class: 'card exercise', id: `ex-${ex.id}` },
    h('div', { class: 'exercise-head' },
      h('div', {},
        h('div', { class: 'ex-type' }, `${number}. ${TYPE_LABEL[ex.type] || ex.type}`),
        h('h3', {}, ex.title)),
      badge),
    ex.prompt ? md(ex.prompt) : null);

  const feedback = h('div', { class: 'feedback' });
  const hintsBox = h('div', { class: 'hints' });
  let hintIndex = 0;

  const ctx = {
    trackId, lessonId, ex, card, feedback,
    markSolved() {
      state.progress.completed[key] = new Date().toISOString().slice(0, 10);
      badge.textContent = 'Solved';
      badge.classList.add('done');
      renderSidebar();
    },
    hintButton() {
      if (!ex.hints.length) return null;
      const btn = h('button', {
        class: 'btn ghost',
        onclick: () => {
          if (hintIndex >= ex.hints.length) return;
          hintsBox.append(h('div', { class: 'hint' }, h('strong', {}, `Hint ${hintIndex + 1}: `), h('span', { html: renderMarkdown(ex.hints[hintIndex]).replace(/^<p>|<\/p>$/g, '') })));
          hintIndex++;
          btn.textContent = hintIndex < ex.hints.length ? `Hint (${ex.hints.length - hintIndex} left)` : 'No more hints';
          btn.disabled = hintIndex >= ex.hints.length;
        },
      }, `Hint (${ex.hints.length})`);
      return btn;
    },
    solutionButton(onSolution) {
      return h('button', {
        class: 'btn ghost',
        onclick: async () => {
          if (!confirm('Show the solution? You learn more by trying first. Use the hints before this.')) return;
          try { onSolution(await api(`/api/solution/${trackId}/${lessonId}/${ex.id}`)); }
          catch (e) { feedback.replaceChildren(errorBox(e.message)); }
        },
      }, 'Solution');
    },
    hintsBox,
  };

  const builders = { quiz: quizBody, predict: predictBody, java: javaBody, sql: sqlBody };
  const build = builders[ex.type];
  if (build) build(ctx);
  else card.append(errorBox(`Unknown exercise type "${ex.type}"`));
  card.append(hintsBox, feedback);
  return card;
}

function errorBox(msg) {
  return h('pre', { class: 'output error' }, msg);
}

function successBox(title, explanation) {
  return h('div', { class: 'result success' },
    h('strong', {}, title),
    explanation ? md(explanation) : null);
}

function failBox(title, extra) {
  return h('div', { class: 'result fail' }, h('strong', {}, title), extra || null);
}

function quizBody(ctx) {
  const { ex, card, feedback } = ctx;
  const name = `quiz-${ctx.trackId}-${ctx.lessonId}-${ex.id}`;
  const options = h('div', { class: 'options' }, ex.options.map((opt, i) =>
    h('label', { class: 'option' },
      h('input', { type: 'radio', name, value: i }),
      h('span', { html: renderMarkdown(opt).replace(/^<p>|<\/p>$/g, '') }))));
  const check = h('button', {
    class: 'btn primary',
    onclick: async () => {
      const picked = options.querySelector('input:checked');
      if (!picked) { feedback.replaceChildren(failBox('Pick an option first.')); return; }
      options.querySelectorAll('.option').forEach(o => o.classList.remove('right', 'wrong'));
      const r = await api(`/api/check/${ctx.trackId}/${ctx.lessonId}/${ex.id}`, { method: 'POST', body: { answer: Number(picked.value) } });
      picked.closest('.option').classList.add(r.correct ? 'right' : 'wrong');
      if (r.correct) { feedback.replaceChildren(successBox('Correct!', r.explanation)); ctx.markSolved(); }
      else feedback.replaceChildren(failBox('Not quite. Think again, or take a hint.'));
    },
  }, 'Check');
  const solution = ctx.solutionButton(s => {
    options.querySelectorAll('.option').forEach((o, i) => o.classList.toggle('right', i === s.answer));
    feedback.replaceChildren(h('div', { class: 'result info' }, h('strong', {}, 'Answer shown above.'), s.explanation ? md(s.explanation) : null));
  });
  card.append(options, h('div', { class: 'actions' }, check, ctx.hintButton(), solution));
}

async function loadWork(ctx) {
  try { return (await api(`/api/work/${ctx.trackId}/${ctx.lessonId}/${ctx.ex.id}`)).code; }
  catch { return null; }
}

function workSaver(ctx, ext, statusEl) {
  return debounce(async code => {
    try {
      await api(`/api/work/${ctx.trackId}/${ctx.lessonId}/${ctx.ex.id}`, { method: 'PUT', body: { code, ext } });
      statusEl.textContent = 'Saved';
    } catch { statusEl.textContent = 'Not saved'; }
  }, 800);
}

function predictBody(ctx) {
  const { ex, card, feedback } = ctx;
  const answer = h('textarea', { class: 'answer', rows: 4, placeholder: 'Type the exact output, one line per println…', spellcheck: 'false' });
  const saveStatus = h('span', { class: 'muted small' });
  const save = workSaver(ctx, 'txt', saveStatus);
  answer.addEventListener('input', () => { saveStatus.textContent = '…'; save(answer.value); });
  loadWork(ctx).then(v => { if (v != null && !answer.value) answer.value = v; });

  const runBtn = h('button', {
    class: 'btn ghost', disabled: true, title: 'Make a guess first',
    onclick: async () => {
      runBtn.disabled = true;
      const r = await api('/api/run/java', { method: 'POST', body: { code: ex.code } });
      feedback.append(runOutput(r, 'Actual output'));
    },
  }, 'Run it');

  const check = h('button', {
    class: 'btn primary',
    onclick: async () => {
      if (!answer.value.trim()) { feedback.replaceChildren(failBox('Write your prediction first.')); return; }
      check.disabled = true;
      check.textContent = 'Checking…';
      try {
        const r = await api(`/api/check/${ctx.trackId}/${ctx.lessonId}/${ex.id}`, { method: 'POST', body: { answer: answer.value } });
        runBtn.disabled = false;
        runBtn.title = '';
        if (r.correct) { feedback.replaceChildren(successBox('Correct! Every line matches.', r.explanation)); ctx.markSolved(); }
        else {
          const lines = answer.value.replace(/\r\n/g, '\n').trim().split('\n');
          const list = h('ol', { class: 'line-results' }, r.lineResults.map((ok, i) =>
            h('li', { class: ok ? 'ok' : 'bad' }, h('code', {}, lines[i] ?? '(missing line)'), ok ? ' ✓' : ' ✗')));
          const countMsg = r.gotLineCount !== r.expectedLineCount ? `The output has ${r.expectedLineCount} line(s), you wrote ${r.gotLineCount}.` : '';
          feedback.replaceChildren(failBox('Not quite. Check the lines marked ✗.', h('div', {}, list, countMsg ? h('p', { class: 'muted' }, countMsg) : null)));
        }
      } catch (e) { feedback.replaceChildren(errorBox(e.message)); }
      check.disabled = false;
      check.textContent = 'Check';
    },
  }, 'Check');

  const solution = ctx.solutionButton(s => {
    feedback.replaceChildren(h('div', { class: 'result info' },
      h('strong', {}, 'Output'), h('pre', { class: 'output' }, s.output), s.explanation ? md(s.explanation) : null));
  });

  card.append(codeBlock(ex.code, 'java'), h('label', { class: 'field-label' }, 'Your prediction'), answer,
    h('div', { class: 'actions' }, check, runBtn, ctx.hintButton(), solution, h('span', { class: 'spacer' }), saveStatus));
}

function runOutput(r, title = 'Output') {
  const box = h('div', { class: 'run-output' });
  const meta = r.timedOut ? 'timed out' : `exit ${r.exitCode} · ${r.ms} ms`;
  box.append(h('div', { class: 'output-title' }, h('span', {}, title), h('span', { class: 'muted small' }, meta)));
  if (r.stdout) box.append(h('pre', { class: 'output' }, r.stdout));
  if (r.stderr) box.append(h('pre', { class: 'output error' }, r.stderr));
  if (!r.stdout && !r.stderr) box.append(h('pre', { class: 'output muted' }, '(no output)'));
  return box;
}

async function javaBody(ctx) {
  const { ex, card, feedback } = ctx;
  const saveStatus = h('span', { class: 'muted small' });
  const save = workSaver(ctx, 'java', saveStatus);
  const editor = createEditor({
    value: ex.starter, lang: 'java',
    onChange: v => { saveStatus.textContent = '…'; save(v); },
    onRun: () => run(),
  });

  async function busy(btn, label, fn) {
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = label;
    try { await fn(); } catch (e) { feedback.replaceChildren(errorBox(e.message)); }
    btn.disabled = false;
    btn.textContent = old;
  }

  const runBtn = h('button', { class: 'btn', title: 'Ctrl+Enter', onclick: () => run() }, '▶ Run');
  const run = () => busy(runBtn, 'Running…', async () => {
    const r = await api('/api/run/java', { method: 'POST', body: { code: editor.getValue() } });
    feedback.replaceChildren(runOutput(r));
  });

  const checkBtn = h('button', {
    class: 'btn primary',
    onclick: () => busy(checkBtn, 'Checking…', async () => {
      const r = await api(`/api/check/${ctx.trackId}/${ctx.lessonId}/${ex.id}`, { method: 'POST', body: { code: editor.getValue() } });
      if (r.correct) {
        feedback.replaceChildren(successBox('All tests passed!', r.explanation), runOutput(r.run));
        ctx.markSolved();
      } else {
        const why = r.run.exitCode !== 0 ? 'Your code did not run successfully. Read the error below.' : 'The output does not match yet.';
        feedback.replaceChildren(
          failBox(why),
          h('div', { class: 'compare' },
            runOutput(r.run, 'Your output'),
            h('div', { class: 'run-output' }, h('div', { class: 'output-title' }, 'Expected output'), h('pre', { class: 'output' }, r.expected))));
      }
    }),
  }, '✓ Check');

  const reset = h('button', {
    class: 'btn ghost',
    onclick: async () => {
      if (!confirm('Reset to the starter code? Your current code will be lost.')) return;
      editor.setValue(ex.starter);
      await api(`/api/work/${ctx.trackId}/${ctx.lessonId}/${ex.id}`, { method: 'DELETE' }).catch(() => {});
      saveStatus.textContent = '';
    },
  }, 'Reset');

  const solution = ctx.solutionButton(s => {
    feedback.replaceChildren(h('div', { class: 'result info' },
      h('div', { class: 'row-between' }, h('strong', {}, 'Reference solution'),
        h('button', { class: 'btn small', onclick: () => { editor.setValue(s.code); save(s.code); } }, 'Copy into editor')),
      codeBlock(s.code, 'java'),
      s.explanation ? md(s.explanation) : null));
  });

  card.append(editor.el, h('div', { class: 'actions' }, runBtn, checkBtn, ctx.hintButton(), solution, reset,
    h('span', { class: 'spacer' }), saveStatus));

  const saved = await loadWork(ctx);
  if (saved != null) { editor.setValue(saved); saveStatus.textContent = 'Restored your saved code'; }
}

function resultTable(r) {
  if (!r.columns) return h('div', { class: 'muted small' }, 'No rows returned.');
  return h('div', { class: 'table-wrap result-table' }, h('table', {},
    h('thead', {}, h('tr', {}, r.columns.map(c => h('th', {}, c)))),
    h('tbody', {}, r.rows.length
      ? r.rows.map(row => h('tr', {}, row.map(v => h('td', { class: v === null ? 'null' : '' }, v === null ? 'NULL' : String(v)))))
      : h('tr', {}, h('td', { colspan: r.columns.length, class: 'muted' }, '(0 rows)')))));
}

function sqlRunOutput(r, title = 'Result') {
  const box = h('div', { class: 'run-output' });
  if (!r.ok) {
    box.append(h('div', { class: 'output-title' }, title), h('pre', { class: 'output error' }, r.error));
    return box;
  }
  const count = r.columns ? `${r.rows.length} row(s)${r.truncated ? ' (first 500 shown)' : ''}` : '';
  box.append(h('div', { class: 'output-title' }, h('span', {}, title), h('span', { class: 'muted small' }, `${count} · ${r.ms} ms`)));
  for (const m of r.messages || []) box.append(h('div', { class: 'muted small' }, m));
  box.append(resultTable(r));
  return box;
}

let schemaCache = null;
async function schemaPanel() {
  schemaCache ||= await api('/api/sql/schema');
  return h('div', { class: 'schema' }, schemaCache.tables.map(t =>
    h('div', { class: 'schema-table' },
      h('div', { class: 'schema-name' }, t.name, h('span', { class: 'muted small' }, ` ${t.rowCount} rows`)),
      h('ul', {}, t.columns.map(c => h('li', {},
        h('code', {}, c.name), ' ', h('span', { class: 'muted small' }, (c.type || '').toLowerCase() + (c.pk ? ' · PK' : ''))))))));
}

async function sqlBody(ctx) {
  const { ex, card, feedback } = ctx;
  const saveStatus = h('span', { class: 'muted small' });
  const save = workSaver(ctx, 'sql', saveStatus);
  const editor = createEditor({
    value: ex.starter, lang: 'sql', minLines: 5,
    onChange: v => { saveStatus.textContent = '…'; save(v); },
    onRun: () => run(),
  });

  const schemaBox = h('div');
  const schemaBtn = h('button', {
    class: 'btn ghost',
    onclick: async () => {
      if (schemaBox.firstChild) { schemaBox.replaceChildren(); schemaBtn.textContent = 'Show tables'; return; }
      schemaBox.replaceChildren(await schemaPanel());
      schemaBtn.textContent = 'Hide tables';
    },
  }, 'Show tables');

  const runBtn = h('button', { class: 'btn', title: 'Ctrl+Enter', onclick: () => run() }, '▶ Run');
  async function run() {
    const r = await api('/api/run/sql', { method: 'POST', body: { sql: editor.getValue() } });
    feedback.replaceChildren(sqlRunOutput(r));
  }

  const checkBtn = h('button', {
    class: 'btn primary',
    onclick: async () => {
      try {
        const r = await api(`/api/check/${ctx.trackId}/${ctx.lessonId}/${ex.id}`, { method: 'POST', body: { code: editor.getValue() } });
        if (r.correct) { feedback.replaceChildren(successBox('Correct! Your result matches.', r.explanation), sqlRunOutput(r.run, 'Your result')); ctx.markSolved(); }
        else feedback.replaceChildren(failBox(r.reason), h('div', { class: 'compare' },
          sqlRunOutput(r.run, 'Your result'),
          sqlRunOutput({ ok: true, ...r.expected, ms: 0 }, 'Expected result')));
      } catch (e) { feedback.replaceChildren(errorBox(e.message)); }
    },
  }, '✓ Check');

  const solution = ctx.solutionButton(s => {
    feedback.replaceChildren(h('div', { class: 'result info' },
      h('div', { class: 'row-between' }, h('strong', {}, 'Reference solution'),
        h('button', { class: 'btn small', onclick: () => { editor.setValue(s.code); save(s.code); } }, 'Copy into editor')),
      codeBlock(s.code, 'sql'), s.explanation ? md(s.explanation) : null));
  });

  card.append(editor.el, h('div', { class: 'actions' }, runBtn, checkBtn, ctx.hintButton(), solution, schemaBtn,
    h('span', { class: 'spacer' }), saveStatus), schemaBox);

  const saved = await loadWork(ctx);
  if (saved != null) { editor.setValue(saved); saveStatus.textContent = 'Restored your saved SQL'; }
}

// ---------------- playground ----------------

const JAVA_TEMPLATE = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Dev Lab!");
    }
}
`;

const SQL_TEMPLATE = `-- Sample HR database (works like Oracle's HR schema)
SELECT e.name, e.job_title, d.name AS department, e.salary
FROM employees e
LEFT JOIN departments d ON d.dept_id = e.dept_id
ORDER BY e.salary DESC;
`;

async function viewPlayground(tab = 'java') {
  const tabs = h('div', { class: 'tabs' },
    h('a', { href: '#/playground/java', class: 'tab' + (tab === 'java' ? ' active' : '') }, 'Java'),
    h('a', { href: '#/playground/sql', class: 'tab' + (tab === 'sql' ? ' active' : '') }, 'SQL'));
  const intro = h('div', {},
    h('h1', {}, 'Playground'),
    h('p', { class: 'muted' }, tab === 'java'
      ? 'Try any Java here. The first class in the file must have a main method. Press Ctrl+Enter to run. Your code is saved in my-work/playground/.'
      : 'Run any SQL against the sample HR database. Each run starts from a fresh copy, so INSERT, UPDATE and DELETE are safe to try.'));

  const ctx = { trackId: 'playground', lessonId: tab, ex: { id: 'scratch' } };
  const saveStatus = h('span', { class: 'muted small' });
  const save = workSaver(ctx, tab === 'java' ? 'java' : 'sql', saveStatus);
  const out = h('div', { class: 'feedback' });
  const saved = await loadWork(ctx);

  if (tab === 'java') {
    const stdin = h('textarea', { class: 'answer', rows: 2, placeholder: 'Input for Scanner(System.in), optional' });
    const editor = createEditor({
      value: saved ?? JAVA_TEMPLATE, lang: 'java', minLines: 16, maxLines: 40,
      onChange: v => { saveStatus.textContent = '…'; save(v); }, onRun: () => run(),
    });
    const runBtn = h('button', { class: 'btn primary', title: 'Ctrl+Enter', onclick: () => run() }, '▶ Run');
    async function run() {
      runBtn.disabled = true;
      runBtn.textContent = 'Running…';
      try {
        const r = await api('/api/run/java', { method: 'POST', body: { code: editor.getValue(), stdin: stdin.value } });
        out.replaceChildren(runOutput(r));
      } catch (e) { out.replaceChildren(errorBox(e.message)); }
      runBtn.disabled = false;
      runBtn.textContent = '▶ Run';
    }
    view.replaceChildren(intro, tabs, h('div', { class: 'card' }, editor.el,
      h('details', { class: 'stdin' }, h('summary', {}, 'Program input (stdin)'), stdin),
      h('div', { class: 'actions' }, runBtn,
        h('button', { class: 'btn ghost', onclick: () => { if (confirm('Replace your code with the template?')) { editor.setValue(JAVA_TEMPLATE); save(JAVA_TEMPLATE); } } }, 'Reset'),
        h('span', { class: 'spacer' }), saveStatus), out));
  } else {
    const editor = createEditor({
      value: saved ?? SQL_TEMPLATE, lang: 'sql', minLines: 10, maxLines: 30,
      onChange: v => { saveStatus.textContent = '…'; save(v); }, onRun: () => run(),
    });
    const runBtn = h('button', { class: 'btn primary', title: 'Ctrl+Enter', onclick: () => run() }, '▶ Run');
    async function run() {
      try {
        const r = await api('/api/run/sql', { method: 'POST', body: { sql: editor.getValue() } });
        out.replaceChildren(sqlRunOutput(r));
      } catch (e) { out.replaceChildren(errorBox(e.message)); }
    }
    view.replaceChildren(intro, tabs, h('div', { class: 'playground-sql' },
      h('div', { class: 'card' }, editor.el, h('div', { class: 'actions' }, runBtn, h('span', { class: 'spacer' }), saveStatus), out),
      h('div', { class: 'card schema-card' }, h('h3', {}, 'Tables'), await schemaPanel())));
  }
}

// ---------------- flashcards ----------------

async function viewFlashcards(deckId) {
  const data = await api('/api/flashcards');
  const decks = data.decks;
  const deck = decks.find(d => d.id === deckId) || null;
  const pool = (deck ? [deck] : decks).flatMap(d => d.cards.map(c => ({ ...c, deck: d.title })));
  const known = state.progress.flashcards;

  let onlyUnknown = localStorage.getItem('fc-only-unknown') !== 'false';
  let queue = [];
  let current = null;

  const deckChips = h('div', { class: 'chips' },
    h('a', { class: 'chip' + (!deck ? ' active' : ''), href: '#/flashcards' }, 'All'),
    decks.map(d => {
      const k = d.cards.filter(c => known[c.id]).length;
      return h('a', { class: 'chip' + (deck?.id === d.id ? ' active' : ''), href: `#/flashcards/${d.id}` }, `${d.title} ${k}/${d.cards.length}`);
    }));

  const counter = h('span', { class: 'muted small' });
  const cardBox = h('div', { class: 'flashcard' });
  const toggle = h('label', { class: 'small' }, h('input', { type: 'checkbox', checked: onlyUnknown, onchange: e => { onlyUnknown = e.target.checked; localStorage.setItem('fc-only-unknown', onlyUnknown); refill(); } }), ' Only cards I don’t know yet');

  function refill() {
    queue = pool.filter(c => !onlyUnknown || !known[c.id]).sort(() => Math.random() - 0.5);
    showNext();
  }

  function updateCounter() {
    const k = pool.filter(c => known[c.id]).length;
    counter.textContent = `${k} of ${pool.length} known · ${queue.length} left in this round`;
  }

  function showNext() {
    current = queue.shift() || null;
    updateCounter();
    if (!current) {
      cardBox.replaceChildren(h('div', { class: 'fc-done' },
        h('h2', {}, 'Round complete 🎉'),
        h('p', { class: 'muted' }, onlyUnknown ? 'You know every card in this deck. Untick the filter to revise them all.' : 'Go again for another pass.'),
        h('button', { class: 'btn primary', onclick: refill }, 'Start again')));
      return;
    }
    const answer = h('div', { class: 'fc-answer hidden' }, md(current.a));
    const actions = h('div', { class: 'actions center' },
      h('button', {
        class: 'btn primary', onclick: e => {
          answer.classList.remove('hidden');
          e.target.replaceWith(
            h('button', { class: 'btn', onclick: () => mark(false) }, '↻ Review again'),
            h('button', { class: 'btn primary', onclick: () => mark(true) }, '✓ I knew it'));
        },
      }, 'Show answer'));
    cardBox.replaceChildren(
      h('div', { class: 'fc-deck muted small' }, current.deck),
      h('div', { class: 'fc-question' }, md(current.q)),
      h('p', { class: 'muted small center' }, 'Say the answer out loud first, as you would in an interview.'),
      answer, actions);
  }

  async function mark(isKnown) {
    await api('/api/progress/flashcard', { method: 'PUT', body: { id: current.id, known: isKnown } }).catch(() => {});
    if (isKnown) known[current.id] = true;
    else { delete known[current.id]; queue.push(current); }
    showNext();
  }

  view.replaceChildren(
    h('h1', {}, 'Flashcards'),
    h('p', { class: 'muted' }, 'Common interview questions. Revise about 10 a day.'),
    deckChips,
    h('div', { class: 'row-between fc-bar' }, toggle, counter),
    cardBox);
  refill();
}

// ---------------- router ----------------

async function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  renderSidebar();
  try {
    if (parts[0] === 'lesson' && parts[1] && parts[2]) await viewLesson(parts[1], parts[2]);
    else if (parts[0] === 'playground') await viewPlayground(parts[1] === 'sql' ? 'sql' : 'java');
    else if (parts[0] === 'flashcards') await viewFlashcards(parts[1]);
    else viewHome();
  } catch (e) { showError(e); }
  renderSidebar();
}

async function init() {
  try {
    const [{ tracks, roadmap }, progress] = await Promise.all([api('/api/tracks'), api('/api/progress')]);
    state.tracks = tracks;
    state.roadmap = roadmap;
    state.progress = progress;
  } catch (e) {
    showError(new Error(`Could not reach the Dev Lab server. Is it running? (npm start)\n\n${e.message}`));
    return;
  }
  window.addEventListener('hashchange', route);
  route();
}

init();
