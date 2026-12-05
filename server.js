'use strict';
// Dev Lab — a local learning lab. Zero dependencies: needs Node 22.13+ and a JDK (Java 17+).
// Start with:  npm start   (or: node server.js)   then open http://localhost:4567

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const content = require('./lib/content');
const runner = require('./lib/runner');
const store = require('./lib/store');
const { HttpError } = require('./lib/http-error');

const PORT = Number(process.env.PORT) || 4567;
const HOST = '127.0.0.1'; // local only: this server runs code you type, never expose it
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};


function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new HttpError(413, 'Request too large');
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'Invalid JSON body'); }
}

function findExercise(track, lesson, exerciseId) {
  const ex = content.loadExercises(track, lesson).find(e => e.id === exerciseId);
  if (!ex) throw new HttpError(404, `No exercise ${track}/${lesson}/${exerciseId}`);
  return ex;
}

// ---------- API routes ----------
const routes = [
  ['GET', /^\/api\/tracks$/, async () => {
    return { tracks: content.loadTracks(), roadmap: content.loadRoadmap() };
  }],

  ['GET', /^\/api\/lessons\/([\w-]+)\/([\w-]+)$/, async (req, [track, lesson]) => {
    return content.loadLesson(track, lesson);
  }],

  ['POST', /^\/api\/run\/java$/, async (req) => {
    const { code, stdin } = await readBody(req);
    if (typeof code !== 'string' || !code.trim()) throw new HttpError(400, 'No code to run');
    return runner.runJava(code, typeof stdin === 'string' ? stdin : '');
  }],

  ['POST', /^\/api\/run\/sql$/, async (req) => {
    const { sql } = await readBody(req);
    if (typeof sql !== 'string' || !sql.trim()) throw new HttpError(400, 'No SQL to run');
    return runner.runSql(sql);
  }],

  ['GET', /^\/api\/sql\/schema$/, async () => runner.sqlSchema()],

  ['POST', /^\/api\/check\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, async (req, [track, lesson, exId]) => {
    const ex = findExercise(track, lesson, exId);
    const body = await readBody(req);
    const result = await runner.checkExercise(track, lesson, ex, body);
    if (result.correct) store.markCompleted(`${track}/${lesson}/${exId}`);
    return result;
  }],

  ['GET', /^\/api\/solution\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, async (req, [track, lesson, exId]) => {
    const ex = findExercise(track, lesson, exId);
    return runner.solutionFor(track, lesson, ex);
  }],

  ['GET', /^\/api\/progress$/, async () => store.getProgress()],

  ['PUT', /^\/api\/progress\/last$/, async (req) => {
    const { key } = await readBody(req);
    store.setLastVisited(String(key || ''));
    return { ok: true };
  }],

  ['PUT', /^\/api\/progress\/flashcard$/, async (req) => {
    const { id, known } = await readBody(req);
    store.setFlashcard(String(id || ''), Boolean(known));
    return { ok: true };
  }],

  ['DELETE', /^\/api\/progress\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, async (req, [track, lesson, exId]) => {
    store.unmarkCompleted(`${track}/${lesson}/${exId}`);
    return { ok: true };
  }],

  ['GET', /^\/api\/work\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, async (req, parts) => {
    return { code: store.readWork(...parts) };
  }],

  ['PUT', /^\/api\/work\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, async (req, parts) => {
    const { code, ext } = await readBody(req);
    store.writeWork(...parts, String(code ?? ''), ext);
    return { ok: true };
  }],

  ['DELETE', /^\/api\/work\/([\w-]+)\/([\w-]+)\/([\w-]+)$/, async (req, parts) => {
    store.deleteWork(...parts);
    return { ok: true };
  }],

  ['GET', /^\/api\/notes\/([\w-]+)\/([\w-]+)$/, async (req, [track, lesson]) => {
    return { text: store.readNotes(track, lesson) };
  }],

  ['PUT', /^\/api\/notes\/([\w-]+)\/([\w-]+)$/, async (req, [track, lesson]) => {
    const { text } = await readBody(req);
    store.writeNotes(track, lesson, String(text ?? ''));
    return { ok: true };
  }],

  ['GET', /^\/api\/flashcards$/, async () => content.loadFlashcards()],
];

async function handleApi(req, res, pathname) {
  for (const [method, pattern, handler] of routes) {
    if (req.method !== method) continue;
    const m = pathname.match(pattern);
    if (!m) continue;
    const data = await handler(req, m.slice(1));
    return sendJson(res, 200, data);
  }
  throw new HttpError(404, `No API route for ${req.method} ${pathname}`);
}

function serveStatic(req, res, pathname) {
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.normalize(path.join(PUBLIC_DIR, decodeURIComponent(pathname)));
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) throw new HttpError(403, 'Forbidden');
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Single-page app: unknown paths fall back to index.html
      return fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (e2, html) => {
        if (e2) { res.writeHead(500); return res.end('index.html missing'); }
        res.writeHead(200, { 'Content-Type': MIME['.html'] });
        res.end(html);
      });
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (pathname.startsWith('/api/')) await handleApi(req, res, pathname);
    else serveStatic(req, res, pathname);
  } catch (err) {
    const status = err.status || (err.code === 'ENOENT' ? 404 : 500);
    if (status === 500) console.error(err);
    sendJson(res, status, { error: err.message || 'Server error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  Dev Lab is running');
  console.log(`  Open  http://localhost:${PORT}`);
  console.log('  Stop  Ctrl+C');
  console.log('');
  runner.checkJava().then(info => {
    if (!info.ok) console.warn('  Warning: Java was not found on PATH. Java exercises will not run.\n  Install a JDK (17+) and restart.\n');
    else console.log(`  Java: ${info.version}\n`);
  });
});
