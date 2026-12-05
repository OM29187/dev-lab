'use strict';
// Saves your progress, code and notes as plain files in my-work/
// so you can commit them to git and see your learning history.

const fs = require('node:fs');
const path = require('node:path');
const { HttpError } = require('./http-error');

const WORK_DIR = path.join(__dirname, '..', 'my-work');
const PROGRESS_FILE = path.join(WORK_DIR, 'progress.json');
const SAFE_ID = /^[a-z0-9][a-z0-9-]*$/i;
const EXTENSIONS = new Set(['java', 'sql', 'txt']);

function ensureId(...ids) {
  for (const id of ids) if (!SAFE_ID.test(id)) throw new HttpError(400, `Bad id: ${id}`);
}

function writeFileAtomic(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  fs.renameSync(tmp, file);
}

function getProgress() {
  try {
    const p = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
    return { completed: {}, flashcards: {}, lastVisited: '', ...p };
  } catch {
    return { completed: {}, flashcards: {}, lastVisited: '' };
  }
}

function saveProgress(p) {
  // Sorted keys keep git diffs small and readable.
  const sortObj = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
  const out = { ...p, completed: sortObj(p.completed), flashcards: sortObj(p.flashcards) };
  writeFileAtomic(PROGRESS_FILE, JSON.stringify(out, null, 2) + '\n');
}

function markCompleted(key) {
  const p = getProgress();
  if (!p.completed[key]) {
    p.completed[key] = new Date().toISOString().slice(0, 10);
    saveProgress(p);
  }
}

function unmarkCompleted(key) {
  const p = getProgress();
  if (p.completed[key]) {
    delete p.completed[key];
    saveProgress(p);
  }
}

function setLastVisited(key) {
  if (key && !/^[\w-]+\/[\w-]+$/.test(key)) return;
  const p = getProgress();
  if (p.lastVisited !== key) {
    p.lastVisited = key;
    saveProgress(p);
  }
}

function setFlashcard(id, known) {
  if (!/^[\w-]+$/.test(id)) throw new HttpError(400, 'Bad flashcard id');
  const p = getProgress();
  if (known) p.flashcards[id] = new Date().toISOString().slice(0, 10);
  else delete p.flashcards[id];
  saveProgress(p);
}

function workFile(track, lesson, exercise) {
  ensureId(track, lesson, exercise);
  const dir = path.join(WORK_DIR, track, lesson);
  if (fs.existsSync(dir)) {
    const found = fs.readdirSync(dir).find(f => f.replace(/\.[^.]+$/, '') === exercise);
    if (found) return path.join(dir, found);
  }
  return null;
}

function readWork(track, lesson, exercise) {
  const file = workFile(track, lesson, exercise);
  return file ? fs.readFileSync(file, 'utf8') : null;
}

function writeWork(track, lesson, exercise, code, ext = 'txt') {
  ensureId(track, lesson, exercise);
  if (!EXTENSIONS.has(ext)) ext = 'txt';
  const old = workFile(track, lesson, exercise);
  const file = path.join(WORK_DIR, track, lesson, `${exercise}.${ext}`);
  if (old && old !== file) fs.rmSync(old, { force: true });
  writeFileAtomic(file, code);
}

function deleteWork(track, lesson, exercise) {
  const file = workFile(track, lesson, exercise);
  if (file) fs.rmSync(file, { force: true });
}

function notesFile(track, lesson) {
  ensureId(track, lesson);
  return path.join(WORK_DIR, 'notes', track, `${lesson}.md`);
}

function readNotes(track, lesson) {
  try { return fs.readFileSync(notesFile(track, lesson), 'utf8'); } catch { return ''; }
}

function writeNotes(track, lesson, text) {
  const file = notesFile(track, lesson);
  if (!text.trim()) { fs.rmSync(file, { force: true }); return; }
  writeFileAtomic(file, text);
}

module.exports = {
  getProgress, markCompleted, unmarkCompleted, setLastVisited, setFlashcard,
  readWork, writeWork, deleteWork, readNotes, writeNotes,
};
