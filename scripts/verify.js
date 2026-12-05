'use strict';
// Checks every lesson and exercise: files exist, solutions run, starters compile
// and don't already pass, SQL solutions work, quiz answers are valid.
// Run it after adding or editing lessons:  npm run verify

const content = require('../lib/content');
const runner = require('../lib/runner');

const norm = s => String(s).replace(/\r\n/g, '\n').split('\n').map(l => l.trim()).join('\n').trim();

async function main() {
  const java = await runner.checkJava();
  if (!java.ok) {
    console.error('Java not found on PATH; cannot verify Java exercises.');
    process.exit(1);
  }

  let problems = 0;
  let checked = 0;
  const fail = (where, msg) => { problems++; console.log(`  ✗ ${where}: ${msg}`); };

  const tracks = content.loadTracks();
  for (const track of tracks) {
    for (const lesson of track.lessons) {
      const where = `${track.id}/${lesson.id}`;
      let data;
      try { data = content.loadLesson(track.id, lesson.id); } catch (e) { fail(where, e.message); continue; }
      if (!/^#\s+/m.test(data.markdown)) fail(where, 'lesson.md has no "# Title" line');

      const raw = content.loadExercises(track.id, lesson.id);
      const ids = new Set();
      for (const ex of raw) {
        const w = `${where}/${ex.id}`;
        checked++;
        if (ids.has(ex.id)) fail(w, 'duplicate exercise id');
        ids.add(ex.id);
        try {
          if (ex.type === 'quiz') {
            if (!Array.isArray(ex.options) || ex.options.length < 2) fail(w, 'quiz needs at least 2 options');
            if (!Number.isInteger(ex.answer) || ex.answer < 0 || ex.answer >= ex.options.length) fail(w, 'quiz answer index out of range');
          } else if (ex.type === 'predict') {
            const r = await runner.runJava(content.readLessonFile(track.id, lesson.id, ex.file));
            if (r.exitCode !== 0) fail(w, `code does not run:\n${r.stderr}`);
          } else if (ex.type === 'java') {
            const [sol, start] = await Promise.all([
              runner.runJava(content.readLessonFile(track.id, lesson.id, ex.solution)),
              runner.runJava(content.readLessonFile(track.id, lesson.id, ex.file)),
            ]);
            if (sol.exitCode !== 0) fail(w, `solution does not run:\n${sol.stderr}`);
            if (start.exitCode !== 0 && /error:/.test(start.stderr)) fail(w, `starter does not compile:\n${start.stderr}`);
            if (sol.exitCode === 0 && start.exitCode === 0 && norm(sol.stdout) === norm(start.stdout)) fail(w, 'starter already produces the expected output');
          } else if (ex.type === 'sql') {
            const sol = runner.runSql(ex.solution);
            if (!sol.ok) fail(w, `solution SQL fails: ${sol.error}`);
            else if (!sol.columns) fail(w, 'solution SQL returns no rows');
          } else {
            fail(w, `unknown type "${ex.type}"`);
          }
        } catch (e) {
          fail(w, e.message);
        }
      }
      console.log(`${problems ? '…' : '✓'} ${where} (${raw.length} exercises)`);
    }
  }

  try { content.loadFlashcards(); } catch (e) { fail('flashcards.json', e.message); }

  console.log(`\nChecked ${checked} exercises. ${problems ? `${problems} problem(s) found.` : 'All good.'}`);
  process.exit(problems ? 1 : 0);
}

main();
