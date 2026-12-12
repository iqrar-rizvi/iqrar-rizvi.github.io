// Colours for the code blocks, in the VS Code Dark+ palette the old training portfolio used.
// Each language gets a small tokenizer; anything else (plain text, prompts, markdown) stays one colour.
import { esc } from './pages.mjs';

const TS_WORDS = new Set(['import', 'from', 'export', 'await', 'async', 'const', 'let', 'var', 'return', 'function', 'if', 'else', 'new', 'class', 'for', 'of']);

const span = (cls, text) => (cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text));

// One line of TypeScript or JavaScript: comments, strings, keywords and names that are called.
export function tsLine(line) {
  let out = '';
  for (const m of line.matchAll(/(\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|([A-Za-z_$][\w$]*)(?=\()|([A-Za-z_$][\w$]*)|(\s+|[^\sA-Za-z_$'"`/]+|\/)/g)) {
    if (m[1]) out += span('tk-com', m[1]);
    else if (m[2]) out += span('tk-str', m[2]);
    else if (m[3]) out += span(TS_WORDS.has(m[3]) ? 'tk-kw' : 'tk-fn', m[3]);
    else if (m[4]) out += span(TS_WORDS.has(m[4]) ? 'tk-kw' : '', m[4]);
    else out += span('', m[5]);
  }
  return out;
}

// One line of a terminal: the prompt sign, the command, flags, strings and comments.
export function bashLine(line) {
  let out = '';
  let command = false;
  for (const m of line.matchAll(/(#.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|(\s+)|(\S+)/g)) {
    if (m[1]) out += span('tk-com', m[1]);
    else if (m[2]) out += span('tk-str', m[2]);
    else if (m[3]) out += esc(m[3]);
    else if (m[4] === '$') out += span('tk-mute', m[4]);
    else if (!command) { command = true; out += span('tk-fn', m[4]); }
    else if (/^--?[\w-]+/.test(m[4])) out += span('tk-flag', m[4]);
    else out += esc(m[4]);
  }
  return out;
}

// One line of YAML: comments, keys and quoted values.
export function yamlLine(line) {
  const c = line.match(/^(.*?)(\s+#.*|^#.*)$/);
  const body = c ? c[1] : line;
  const com = c ? c[2] : '';
  const kv = body.match(/^(\s*(?:- )?)([\w.\/-]+)(:)(.*)$/);
  let out;
  if (kv) {
    const val = kv[4].replace(/^(\s*)('(?:[^']|'')*'|"(?:[^"\\]|\\.)*")/, (_, sp, s) => `\u0000${sp}\u0001${s}\u0002`);
    out = esc(kv[1]) + span('tk-flag', kv[2]) + esc(kv[3]);
    out += esc(val).replace(/\u0000([^\u0001]*)\u0001([^\u0002]*)\u0002/g, (_, sp, s) => sp + `<span class="tk-str">${s}</span>`);
  } else out = esc(body);
  return out + (com ? span('tk-com', com) : '');
}

const LANGS = { ts: tsLine, typescript: tsLine, js: tsLine, javascript: tsLine, bash: bashLine, sh: bashLine, yaml: yamlLine, yml: yamlLine };

// The text of a code block as coloured HTML, or null when the language has no colours.
export function highlight(text, lang) {
  const f = LANGS[lang];
  return f ? text.split('\n').map(f).join('\n') : null;
}
