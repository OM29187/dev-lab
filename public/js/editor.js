// A small code editor: a <textarea> layered over a syntax-highlighted <pre>.
// Keys: Tab / Shift+Tab indent, Enter keeps indentation, Ctrl+Enter runs,
// Ctrl+/ toggles a comment.

import { highlight } from './markdown.js';

const INDENT = '    ';

export function createEditor({ value = '', lang = 'java', readOnly = false, minLines = 6, maxLines = 32, onChange, onRun } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'editor' + (readOnly ? ' readonly' : '');

  const gutter = document.createElement('pre');
  gutter.className = 'gutter';
  gutter.setAttribute('aria-hidden', 'true');

  const area = document.createElement('div');
  area.className = 'editor-area';

  const pre = document.createElement('pre');
  pre.className = 'editor-highlight';
  pre.setAttribute('aria-hidden', 'true');
  const code = document.createElement('code');
  pre.appendChild(code);

  const ta = document.createElement('textarea');
  ta.className = 'editor-input';
  ta.spellcheck = false;
  ta.wrap = 'off';
  ta.setAttribute('autocapitalize', 'off');
  ta.setAttribute('autocomplete', 'off');
  ta.setAttribute('aria-label', `${lang} code editor`);
  ta.readOnly = readOnly;
  ta.value = value;

  area.append(pre, ta);
  wrap.append(gutter, area);

  function render() {
    const text = ta.value;
    // Trailing newline keeps the highlight layer the same height as the textarea.
    code.innerHTML = highlight(text, lang) + '\n';
    const count = text.split('\n').length;
    const shown = Math.max(count, minLines);
    gutter.textContent = Array.from({ length: shown }, (_, i) => i + 1).join('\n');
    const visible = Math.min(Math.max(count, minLines), maxLines);
    area.style.height = `calc(${visible} * var(--code-line) + 2 * var(--code-pad))`;
    gutter.style.height = area.style.height;
  }

  function sync() {
    pre.scrollTop = ta.scrollTop;
    pre.scrollLeft = ta.scrollLeft;
    gutter.scrollTop = ta.scrollTop;
  }

  function replaceRange(start, end, text, selStart, selEnd) {
    ta.setSelectionRange(start, end);
    // execCommand keeps the browser's undo history working.
    if (!document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, start, end, 'end');
    }
    if (selStart != null) ta.setSelectionRange(selStart, selEnd ?? selStart);
    changed();
  }

  function lineBounds(pos) {
    const start = ta.value.lastIndexOf('\n', pos - 1) + 1;
    let end = ta.value.indexOf('\n', pos);
    if (end === -1) end = ta.value.length;
    return [start, end];
  }

  function changed() {
    render();
    sync();
    onChange?.(ta.value);
  }

  ta.addEventListener('input', changed);
  ta.addEventListener('scroll', sync);

  ta.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (readOnly) return;
    const { selectionStart: s, selectionEnd: en, value: v } = ta;

    if (e.key === 'Tab') {
      e.preventDefault();
      const [ls] = lineBounds(s);
      const [, le] = lineBounds(en);
      if (s === en && !e.shiftKey) { replaceRange(s, en, INDENT); return; }
      const block = v.slice(ls, le);
      const lines = block.split('\n');
      const next = e.shiftKey
        ? lines.map(l => l.replace(/^ {1,4}|^\t/, ''))
        : lines.map(l => INDENT + l);
      const text = next.join('\n');
      replaceRange(ls, le, text, ls, ls + text.length);
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const [ls] = lineBounds(s);
      const before = v.slice(ls, s);
      let indent = before.match(/^\s*/)[0];
      const prevChar = before.trimEnd().slice(-1);
      const nextChar = v.slice(en).match(/^[ \t]*([^\s])/)?.[1]; // same line only
      if (prevChar === '{' || prevChar === '(' || prevChar === '[') {
        if ((prevChar === '{' && nextChar === '}') || (prevChar === '(' && nextChar === ')')) {
          const text = '\n' + indent + INDENT + '\n' + indent;
          replaceRange(s, en, text, s + 1 + indent.length + INDENT.length);
          return;
        }
        indent += INDENT;
      }
      replaceRange(s, en, '\n' + indent);
      return;
    }

    if (e.key === '}' && s === en) {
      const [ls] = lineBounds(s);
      const before = v.slice(ls, s);
      if (/^\s+$/.test(before) && before.length >= INDENT.length) {
        e.preventDefault();
        replaceRange(s - INDENT.length, s, '}');
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      const mark = lang === 'sql' ? '-- ' : '// ';
      const [ls] = lineBounds(s);
      const [, le] = lineBounds(en);
      const lines = v.slice(ls, le).split('\n');
      const allCommented = lines.every(l => !l.trim() || l.trimStart().startsWith(mark.trim()));
      const next = lines.map(l => {
        if (!l.trim()) return l;
        if (allCommented) return l.replace(new RegExp('^(\\s*)' + mark.trim().replace(/\//g, '\\/') + ' ?'), '$1');
        return l.replace(/^(\s*)/, `$1${mark}`);
      });
      const text = next.join('\n');
      replaceRange(ls, le, text, ls, ls + text.length);
    }
  });

  render();

  return {
    el: wrap,
    getValue: () => ta.value,
    setValue(v) { ta.value = v; render(); sync(); },
    focus: () => ta.focus(),
  };
}

// Read-only highlighted code block (for "predict the output" exercises).
export function codeBlock(text, lang = 'java') {
  const pre = document.createElement('pre');
  pre.className = 'code';
  pre.innerHTML = `<code>${highlight(text, lang)}</code>`;
  return pre;
}
