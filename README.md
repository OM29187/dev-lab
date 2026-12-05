# Dev Lab

A local learning lab to build strong basics for Java, DSA, SQL, HTTP, Spring Boot and Angular, and to prepare for interviews.

- **Lessons** in plain language, with interview tips
- **Exercises** that check themselves:
  - *Predict the output*: read Java code, guess the output, get line-by-line feedback
  - *Write Java*: real Java runs on your machine and is compared with the expected output
  - *Write SQL*: queries run against a sample HR database (employees, departments, projects)
  - *Quizzes* with explanations
- **Hints** that unlock one at a time, then the solution
- **Playground** for any Java code or SQL
- **Flashcards** with 42 common interview questions
- **My notes** box on every lesson
- Progress, code and notes are saved as files in `my-work/`, so you can commit them to git

## Requirements

- **Node.js 22.13 or newer** (uses the built-in `node:sqlite`, so there's nothing to `npm install`)
- **A JDK, Java 17 or newer**, on your PATH (`java -version` should work)

## Run it

```powershell
npm start
```

Then open **http://localhost:4567**. Stop with `Ctrl+C`.

The server only listens on your own machine (127.0.0.1), because it runs the code you type.

## Daily routine

1. Read one lesson and type the examples yourself.
2. Solve its exercises. Use hints before the solution.
3. Write a few lines in **My notes**, as if explaining to a junior.
4. Revise about 10 flashcards.
5. Commit:

```powershell
git add -A
git commit -m "Day 3: Strings and the String pool"
```

## Project layout

```
server.js            HTTP server and API (no dependencies)
lib/
  content.js         reads lessons and exercises from content/
  runner.js          runs Java (java Main.java) and SQL (in-memory SQLite), checks answers
  store.js           saves progress, code and notes into my-work/
public/              the web app (plain HTML, CSS and JavaScript modules)
content/
  tracks.json        tracks and the order of their lessons
  roadmap.json       the 16-week plan on the home page
  flashcards.json    flashcard decks
  sql/seed.sql       the sample HR database
  <track>/<lesson>/
    lesson.md        the lesson (first "# " line is the title)
    exercises.json   the exercises
    *.java           starter code, solutions, and code for "predict" exercises
my-work/             YOUR progress, code and notes (commit this)
scripts/verify.js    checks every exercise works: npm run verify
```

## Adding your own lessons

1. Create `content/<track>/<lesson-id>/lesson.md`, starting with `# Title`.
2. Add `exercises.json` next to it (see the types below).
3. Add the lesson id to its track in `content/tracks.json`.
4. Run `npm run verify`.
5. Refresh the browser. Content is re-read on every request, so there's no need to restart.

### Exercise types

```json
[
  { "id": "ex1", "type": "quiz", "title": "...", "prompt": "markdown",
    "options": ["A", "B", "C"], "answer": 1, "explanation": "markdown" },

  { "id": "ex2", "type": "predict", "title": "...", "prompt": "...",
    "file": "ex2.java", "hints": ["..."], "explanation": "..." },

  { "id": "ex3", "type": "java", "title": "...", "prompt": "...",
    "file": "ex3.java", "solution": "ex3.solution.java", "hints": ["..."], "explanation": "..." },

  { "id": "ex4", "type": "sql", "title": "...", "prompt": "...",
    "starter": "SELECT ...", "solution": "SELECT ...", "ordered": true,
    "hints": ["..."], "explanation": "..." }
]
```

- **java:** the answer is correct when the user's program prints the same output as `solution`. Put test calls in `main`.
- **predict:** the expected output is whatever `file` prints.
- **sql:** the result rows are compared with the solution's rows. Set `"ordered": true` when ORDER BY matters.
- In Java files, the **first class must contain `main`**. Other classes go below it, without `public`.

Lesson Markdown supports headings, lists, tables, code blocks (`java`, `sql`, `ts`) and callouts:
`> **Tip:**`, `> **Note:**`, `> **Warning:**`, `> **Interview:**`, `> **Remember:**`.

## Notes on SQL

Exercises run on SQLite (built into Node), not Oracle. Most SQL is identical. Differences:
use `LIMIT n` instead of `FETCH FIRST n ROWS ONLY`, and dates are stored as `'YYYY-MM-DD'` text.
`NVL`, `NVL2` and `FROM dual` are added so Oracle habits still work.
