// The folder layout on a course page as a clickable explorer: the tree on the left, a plain-words note on the right.
// The words are in the course folder's tree.json; the original text layout stays on the page, in a drawer.
import fs from 'node:fs';
import { esc } from './pages.mjs';

const root = new URL('../', import.meta.url);

const KINDS = {
  o: ['FOLDER', 'A drawer that holds other things'],
  c: ['FOLDER', 'A drawer that holds other things'],
  yml: ['YAML FILE', 'A plain list of settings and steps'],
  ts: ['TYPESCRIPT FILE', 'Code a computer can run'],
};
const isFolder = (k) => k === 'o' || k === 'c';

// Checks the nodes and adds each one's path, so a wrong depth or a missing line stops the build.
export function treeNodes(list, where) {
  const parents = [];
  let last = -1;
  return list.map((n) => {
    if (!Number.isInteger(n.depth) || n.depth < 0 || n.depth > last + 1) throw new Error(`${where}: ${n.name}: depth must follow its parent's`);
    last = n.depth;
    for (const k of ['name', 'title', 'text', 'like']) if (typeof n[k] !== 'string' || !n[k].trim()) throw new Error(`${where}: ${n.name || 'a node'} needs ${k}`);
    if (!KINDS[n.kind]) throw new Error(`${where}: ${n.name}: kind must be one of ${Object.keys(KINDS).join(', ')}`);
    parents[n.depth] = n.name;
    return { ...n, path: parents.slice(0, n.depth + 1).join(' / ') };
  });
}

const info = (n, i, total) => `<div class="kind">${KINDS[n.kind][0]}</div><div class="what">${esc(KINDS[n.kind][1])}</div><div class="path">${esc(n.path)}</div><div class="ttitle">${esc(n.title)}</div><p>${esc(n.text)}</p><p class="like">${esc(n.like)}</p>${n.inside ? `<div class="inside">${esc(n.inside)}</div>` : ''}<div class="nav"><span>${i + 1} of ${total}</span><button type="button" data-next hidden>Next</button></div>`;

export function treeHtml(nodes) {
  const rows = nodes.map((n, i) => {
    const icon = isFolder(n.kind) ? `<span class="c" aria-hidden="true">${n.kind === 'c' ? '&#9656;' : '&#9662;'}</span><span class="f" aria-hidden="true"></span>` : `<span class="ic ${n.kind}" aria-hidden="true">${n.kind.toUpperCase()}</span>`;
    return `<button type="button" class="tr${i === 0 ? ' on' : ''}" style="--d:${n.depth}" data-i="${i}" aria-pressed="${i === 0}">${icon}<span class="nm">${esc(n.name)}</span></button>`;
  }).join('');
  const data = esc(JSON.stringify(nodes.map((n) => [n.kind, n.path, n.title, n.text, n.like, n.inside ?? '', n.name])));
  const kinds = esc(JSON.stringify(KINDS));
  return `<div class="tw" data-tree data-nodes="${data}" data-kinds="${kinds}"><div class="ex"><div class="tw-hd">EXPLORER</div><div class="rows">${rows}</div></div><div class="info k-${nodes[0].kind}" aria-live="polite">${info(nodes[0], 0, nodes.length)}</div></div>`;
}

// Puts the explorer where the course page has its text version of the folder layout.
export function withTree(html, course) {
  const file = new URL(`content/training/${course}/tree.json`, root);
  if (!fs.existsSync(file)) return html;
  const nodes = treeNodes(JSON.parse(fs.readFileSync(file, 'utf8')).nodes, `${course}/tree.json`);
  const re = new RegExp(`<pre tabindex="0"><code class="language-text">${esc(nodes[0].name)}/[\\s\\S]*?</code></pre>`);
  const m = html.match(re);
  if (!m) throw new Error(`${course}: tree.json is there, but the page has no text layout starting with ${nodes[0].name}/`);
  return html.replace(re, () => `${treeHtml(nodes)}<details class="tree-text"><summary>The same layout as text</summary>${m[0]}</details>`);
}
