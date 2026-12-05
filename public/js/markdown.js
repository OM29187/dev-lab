// Tiny Markdown renderer + syntax highlighter (no dependencies).
// Supports: headings, paragraphs, **bold**, *italic*, `code`, links, lists,
// tables, > quotes / callouts, --- rules and ```lang fenced code.

export const esc = s => String(s).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

const KEYWORDS = {
  java: `abstract assert boolean break byte case catch char class const continue default do double else enum extends
    final finally float for if implements import instanceof int interface long native new package private protected
    public return short static super switch synchronized this throw throws transient try void volatile while var
    record yield sealed permits true false null`,
  sql: `select from where and or not in is null as join left right inner outer full cross on group by having order asc desc
    insert into values update set delete create table view index primary key foreign references distinct count sum
    avg min max case when then else end limit offset like between exists union all with over partition row_number rank
    dense_rank nvl nvl2 coalesce varchar2 number date integer text real round upper lower length substr fetch first rows
    only alter drop add constraint unique default check commit rollback`,
  ts: `import export from class constructor private public protected readonly let const var function return if else for
    of in new this interface type implements extends async await true false null undefined string number boolean any
    void switch case break default try catch throw`,
};
KEYWORDS.js = KEYWORDS.ts;
KEYWORDS.typescript = KEYWORDS.ts;
KEYWORDS.html = '';
const KW_SETS = Object.fromEntries(Object.entries(KEYWORDS).map(([k, v]) => [k, new Set(v.split(/\s+/).filter(Boolean))]));

const CODE_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?[LlFfDd]?\b)|(@?[A-Za-z_$][\w$]*)/g;
const SQL_RE = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w$]*)/g;

export function highlight(code, lang) {
  lang = (lang || '').toLowerCase();
  const kw = KW_SETS[lang];
  if (!kw) return esc(code);
  const isSql = lang === 'sql';
  const re = new RegExp((isSql ? SQL_RE : CODE_RE).source, 'g');
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const t = m[0];
    if (m[1]) out += `<span class="tok-com">${esc(t)}</span>`;
    else if (m[2]) out += `<span class="tok-str">${esc(t)}</span>`;
    else if (m[3]) out += `<span class="tok-num">${esc(t)}</span>`;
    else if (t.startsWith('@')) out += `<span class="tok-ann">${esc(t)}</span>`;
    else if (kw.has(isSql ? t.toLowerCase() : t)) out += `<span class="tok-kw">${esc(t)}</span>`;
    else if (!isSql && /^[A-Z][a-z]/.test(t)) out += `<span class="tok-type">${esc(t)}</span>`;
    else out += esc(t);
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}

function inline(text) {
  const codes = [];
  text = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  text = esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s](?:[^*]*[^*\s])?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      if (!/^(https?:|#|\/)/.test(url)) return label;
      const ext = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';
      return `<a href="${url}"${ext}>${label}</a>`;
    });
  return text.replace(/\u0000(\d+)\u0000/g, (_, n) => `<code>${esc(codes[n])}</code>`);
}

const LIST_RE = /^\s*([-*]|\d+\.)\s+/;
const isTableRow = l => /^\s*\|.*\|\s*$/.test(l);
const isBlockStart = l => /^```/.test(l) || /^#{1,4}\s/.test(l) || l.startsWith('>') || LIST_RE.test(l) || isTableRow(l) || /^(-{3,}|\*{3,})\s*$/.test(l);

function splitRow(line) {
  return line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
}

export function renderMarkdown(src) {
  const lines = String(src || '').replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    let m;

    if ((m = line.match(/^```\s*([\w+-]*)\s*$/))) {
      const lang = m[1];
      const buf = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      html += `<pre class="code"><code>${highlight(buf.join('\n'), lang)}</code></pre>`;
      continue;
    }
    if (!line.trim()) { i++; continue; }

    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      const n = m[1].length;
      html += `<h${n}>${inline(m[2])}</h${n}>`;
      i++;
      continue;
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { html += '<hr>'; i++; continue; }

    if (line.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      const first = buf[0] || '';
      const kind = (first.match(/^\*\*(Tip|Note|Warning|Interview|Remember)[:.]?\*\*/i) || [])[1];
      html += `<blockquote${kind ? ` class="callout callout-${kind.toLowerCase()}"` : ''}>${renderMarkdown(buf.join('\n'))}</blockquote>`;
      continue;
    }

    if (isTableRow(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && isTableRow(lines[i])) rows.push(splitRow(lines[i++]));
      html += '<div class="table-wrap"><table><thead><tr>' + head.map(h => `<th>${inline(h)}</th>`).join('') + '</tr></thead><tbody>'
        + rows.map(r => '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>').join('')
        + '</tbody></table></div>';
      continue;
    }

    if (LIST_RE.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && (LIST_RE.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (LIST_RE.test(lines[i])) items.push(lines[i].replace(LIST_RE, ''));
        else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      html += `<${tag}>${items.map(it => `<li>${inline(it)}</li>`).join('')}</${tag}>`;
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++]);
    html += `<p>${inline(buf.join(' '))}</p>`;
  }
  return html;
}
