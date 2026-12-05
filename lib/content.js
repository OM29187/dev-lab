'use strict';
// Reads lessons and exercises from the content/ folder.
// Content is re-read on every request, so you can edit lessons while the server runs.

const fs = require('node:fs');
const path = require('node:path');
const { HttpError } = require('./http-error');

const CONTENT_DIR = path.join(__dirname, '..', 'content');
const SAFE_ID = /^[a-z0-9][a-z0-9-]*$/i;
const SAFE_FILE = /^[\w][\w.-]*$/;

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') throw new HttpError(404, `Missing file: ${path.relative(CONTENT_DIR, file)}`);
    throw new HttpError(500, `Could not parse ${path.relative(CONTENT_DIR, file)}: ${err.message}`);
  }
}

function lessonDir(track, lesson) {
  if (!SAFE_ID.test(track) || !SAFE_ID.test(lesson)) throw new HttpError(400, 'Bad lesson id');
  return path.join(CONTENT_DIR, track, lesson);
}

function readLessonFile(track, lesson, name) {
  if (!name || !SAFE_FILE.test(name)) throw new HttpError(500, `Bad file name in ${track}/${lesson}: ${name}`);
  const file = path.join(lessonDir(track, lesson), name);
  try {
    return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  } catch {
    throw new HttpError(500, `Missing file: content/${track}/${lesson}/${name}`);
  }
}

function lessonTitle(track, lesson) {
  const md = readLessonFile(track, lesson, 'lesson.md');
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : lesson;
}

function loadExercises(track, lesson) {
  const file = path.join(lessonDir(track, lesson), 'exercises.json');
  return fs.existsSync(file) ? readJson(file) : [];
}

function loadTracks() {
  const tracks = readJson(path.join(CONTENT_DIR, 'tracks.json'));
  return tracks.map(t => ({
    ...t,
    lessons: t.lessons.map(id => ({
      id,
      title: lessonTitle(t.id, id),
      exercises: loadExercises(t.id, id).map(e => e.id),
    })),
  }));
}

function loadRoadmap() {
  return readJson(path.join(CONTENT_DIR, 'roadmap.json'));
}

function loadFlashcards() {
  return readJson(path.join(CONTENT_DIR, 'flashcards.json'));
}

// What the browser is allowed to see: never the answers or solutions.
function publicExercise(track, lesson, ex) {
  const out = {
    id: ex.id,
    type: ex.type,
    title: ex.title,
    prompt: ex.prompt || '',
    hints: ex.hints || [],
  };
  if (ex.type === 'predict') out.code = readLessonFile(track, lesson, ex.file);
  if (ex.type === 'java') out.starter = readLessonFile(track, lesson, ex.file);
  if (ex.type === 'sql') out.starter = ex.starter || '';
  if (ex.type === 'quiz') out.options = ex.options || [];
  return out;
}

function loadLesson(track, lesson) {
  const tracks = readJson(path.join(CONTENT_DIR, 'tracks.json'));
  const t = tracks.find(x => x.id === track);
  if (!t || !t.lessons.includes(lesson)) throw new HttpError(404, `No lesson ${track}/${lesson}`);
  return {
    track,
    lesson,
    trackTitle: t.title,
    markdown: readLessonFile(track, lesson, 'lesson.md'),
    exercises: loadExercises(track, lesson).map(ex => publicExercise(track, lesson, ex)),
  };
}

module.exports = {
  CONTENT_DIR,
  loadTracks,
  loadRoadmap,
  loadFlashcards,
  loadLesson,
  loadExercises,
  readLessonFile,
};
