'use strict';
// Runs Java and SQL, and checks exercise answers.

const fs = require('node:fs');
const fsp = fs.promises;
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const content = require('./content');
const { HttpError } = require('./http-error');

const JAVA_TIMEOUT_MS = 10_000;
const MAX_OUTPUT = 64 * 1024;
const MAX_SQL_ROWS = 500;
const SEED_FILE = path.join(content.CONTENT_DIR, 'sql', 'seed.sql');

// ---------------- Java ----------------

function checkJava() {
  return new Promise(resolve => {
    const child = spawn('java', ['-version'], { windowsHide: true });
    let out = '';
    child.stderr.on('data', c => { out += c; });
    child.stdout.on('data', c => { out += c; });
    child.on('error', () => resolve({ ok: false }));
    child.on('close', code => resolve({ ok: code === 0, version: out.split('\n')[0].trim() }));
  });
}

// Runs a single-file Java program with the JDK "source launcher" (java Main.java).
// The first class in the file must contain main(). No separate javac step needed.
async function runJava(code, stdin = '') {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'devlab-java-'));
  await fsp.writeFile(path.join(dir, 'Main.java'), code, 'utf8');
  const started = Date.now();
  try {
    return await new Promise(resolve => {
      const child = spawn('java', [
        '-Xmx256m',
        '-XX:TieredStopAtLevel=1',
        '-Dfile.encoding=UTF-8',
        '-Dstdout.encoding=UTF-8',
        '-Dstderr.encoding=UTF-8',
        'Main.java',
      ], { cwd: dir, windowsHide: true });

      let stdout = '';
      let stderr = '';
      let truncated = false;
      let timedOut = false;

      child.stdout.on('data', c => {
        if (stdout.length < MAX_OUTPUT) stdout += c; else truncated = true;
      });
      child.stderr.on('data', c => {
        if (stderr.length < MAX_OUTPUT) stderr += c; else truncated = true;
      });

      const timer = setTimeout(() => { timedOut = true; child.kill(); }, JAVA_TIMEOUT_MS);

      const clean = s => s.split(dir + path.sep).join('').replace(/\r\n/g, '\n');
      child.on('error', err => {
        clearTimeout(timer);
        resolve({
          stdout: '', exitCode: -1, timedOut: false, truncated: false, ms: Date.now() - started,
          stderr: `Could not start Java (${err.code || err.message}). Is a JDK installed and on PATH?`,
        });
      });
      child.on('close', exitCode => {
        clearTimeout(timer);
        resolve({
          stdout: clean(stdout),
          stderr: clean(stderr) + (timedOut ? `\n[Stopped: took longer than ${JAVA_TIMEOUT_MS / 1000}s. Infinite loop?]` : ''),
          exitCode: timedOut ? -1 : exitCode,
          timedOut,
          truncated,
          ms: Date.now() - started,
        });
      });
      child.stdin.on('error', () => {});
      child.stdin.end(stdin);
    });
  } finally {
    fsp.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

// ---------------- SQL ----------------

function freshDb() {
  const db = new DatabaseSync(':memory:');
  // A few Oracle functions so Oracle habits keep working on SQLite.
  db.function('nvl', (a, b) => (a === null ? b : a));
  db.function('nvl2', (a, b, c) => (a === null ? c : b));
  db.exec(fs.readFileSync(SEED_FILE, 'utf8'));
  return db;
}

// Splits on ; while respecting quotes and comments.
function splitSql(sql) {
  const out = [];
  let cur = '';
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (ch === '-' && next === '-') {
      const end = sql.indexOf('\n', i);
      const stop = end === -1 ? sql.length : end;
      cur += sql.slice(i, stop);
      i = stop - 1;
    } else if (ch === '/' && next === '*') {
      const end = sql.indexOf('*/', i + 2);
      const stop = end === -1 ? sql.length : end + 2;
      cur += sql.slice(i, stop);
      i = stop - 1;
    } else if (ch === "'" || ch === '"') {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === ch && sql[j + 1] === ch) { j += 2; continue; }
        if (sql[j] === ch) break;
        j++;
      }
      cur += sql.slice(i, j + 1);
      i = j;
    } else if (ch === ';') {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  const meaningful = s => s.replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
  return out.filter(s => meaningful(s));
}

// Runs every statement on a fresh copy of the sample database.
// Returns the result of the last statement that produced rows.
function execSql(sql) {
  const db = freshDb();
  try {
    const statements = splitSql(sql);
    if (!statements.length) throw new Error('No SQL statement found');
    let result = null;
    const messages = [];
    for (const st of statements) {
      const stmt = db.prepare(st);
      const cols = stmt.columns();
      if (cols.length) {
        stmt.setReturnArrays(true);
        const rows = stmt.all();
        result = { columns: cols.map(c => c.name), rows };
      } else {
        const info = stmt.run();
        messages.push(`${firstWord(st)}: ${info.changes} row(s) affected`);
      }
    }
    return { result, messages };
  } finally {
    db.close();
  }
}

function firstWord(st) {
  const w = st.replace(/--[^\n]*/g, '').trim().split(/\s+/)[0] || '';
  return w.toUpperCase();
}

function runSql(sql) {
  const started = Date.now();
  try {
    const { result, messages } = execSql(sql);
    let truncated = false;
    if (result && result.rows.length > MAX_SQL_ROWS) {
      result.rows = result.rows.slice(0, MAX_SQL_ROWS);
      truncated = true;
    }
    return { ok: true, ...(result || {}), messages, truncated, ms: Date.now() - started };
  } catch (err) {
    return { ok: false, error: err.message, ms: Date.now() - started };
  }
}

function sqlSchema() {
  const db = freshDb();
  try {
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name"
    ).all();
    return {
      tables: tables.map(({ name }) => ({
        name,
        rowCount: db.prepare(`SELECT COUNT(*) AS n FROM "${name}"`).get().n,
        columns: db.prepare(`PRAGMA table_info("${name}")`).all().map(c => ({
          name: c.name, type: c.type, pk: Boolean(c.pk), notNull: Boolean(c.notnull),
        })),
      })),
    };
  } finally {
    db.close();
  }
}

// ---------------- Checking ----------------

const expectedCache = new Map();

async function expectedJavaOutput(track, lesson, ex) {
  const file = ex.type === 'predict' ? ex.file : ex.solution;
  const code = content.readLessonFile(track, lesson, file);
  const key = `${track}/${lesson}/${ex.id}`;
  const cached = expectedCache.get(key);
  if (cached && cached.code === code) return cached.output;
  const r = await runJava(code);
  if (r.exitCode !== 0) throw new HttpError(500, `The reference solution for ${key} failed:\n${r.stderr}`);
  expectedCache.set(key, { code, output: r.stdout });
  return r.stdout;
}

const normLines = s => String(s ?? '').replace(/\r\n/g, '\n').split('\n').map(l => l.trim()).join('\n').trim().split('\n');

function roundCell(v) {
  if (typeof v === 'number') return Math.round(v * 1e4) / 1e4;
  if (typeof v === 'bigint') return Number(v);
  return v;
}

function sameRows(actual, expected, ordered) {
  const enc = rows => rows.map(r => JSON.stringify(r.map(roundCell)));
  const a = enc(actual);
  const b = enc(expected);
  if (!ordered) { a.sort(); b.sort(); }
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

async function checkExercise(track, lesson, ex, body) {
  switch (ex.type) {
    case 'quiz': {
      const correct = Number(body.answer) === ex.answer;
      return { correct, explanation: correct ? ex.explanation || '' : '' };
    }

    case 'predict': {
      const expected = normLines(await expectedJavaOutput(track, lesson, ex));
      const got = normLines(body.answer);
      const lines = expected.map((line, i) => got[i] === line);
      const correct = got.length === expected.length && lines.every(Boolean);
      return {
        correct,
        lineResults: lines,
        expectedLineCount: expected.length,
        gotLineCount: got.length,
        explanation: correct ? ex.explanation || '' : '',
      };
    }

    case 'java': {
      if (typeof body.code !== 'string') throw new HttpError(400, 'No code');
      const [expected, run] = await Promise.all([expectedJavaOutput(track, lesson, ex), runJava(body.code)]);
      const correct = run.exitCode === 0 && normLines(run.stdout).join('\n') === normLines(expected).join('\n');
      return { correct, run, expected, explanation: correct ? ex.explanation || '' : '' };
    }

    case 'sql': {
      if (typeof body.code !== 'string') throw new HttpError(400, 'No SQL');
      const mine = runSql(body.code);
      const ref = runSql(ex.solution);
      if (!ref.ok) throw new HttpError(500, `Reference SQL failed: ${ref.error}`);
      let correct = false;
      let reason = '';
      if (!mine.ok) reason = 'Your query has an error.';
      else if (!mine.columns) reason = 'Your SQL did not return any rows. End with a SELECT.';
      else if (mine.columns.length !== ref.columns.length) reason = `Expected ${ref.columns.length} column(s), got ${mine.columns.length}.`;
      else if (mine.rows.length !== ref.rows.length) reason = `Expected ${ref.rows.length} row(s), got ${mine.rows.length}.`;
      else if (!sameRows(mine.rows, ref.rows, Boolean(ex.ordered))) {
        reason = sameRows(mine.rows, ref.rows, false) ? 'Right rows, wrong order. Check ORDER BY.' : 'The values do not match.';
      } else correct = true;
      return {
        correct,
        reason,
        run: mine,
        expected: { columns: ref.columns, rows: ref.rows },
        explanation: correct ? ex.explanation || '' : '',
      };
    }

    default:
      throw new HttpError(500, `Unknown exercise type: ${ex.type}`);
  }
}

async function solutionFor(track, lesson, ex) {
  const s = { explanation: ex.explanation || '' };
  if (ex.type === 'java') s.code = content.readLessonFile(track, lesson, ex.solution);
  if (ex.type === 'predict') s.output = await expectedJavaOutput(track, lesson, ex);
  if (ex.type === 'sql') s.code = ex.solution;
  if (ex.type === 'quiz') s.answer = ex.answer;
  return s;
}

module.exports = { checkJava, runJava, runSql, sqlSchema, checkExercise, solutionFor, splitSql };
