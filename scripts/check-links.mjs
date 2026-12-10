// Checks every link and image in every built page: local pages, files and anchors must exist;
// external links must answer (HEAD, then GET twice). Social sites that block robots only fail on 404.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', '.git', 'test-results', 'content', 'src'].includes(e.name)) continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name === 'index.html') pages.push(f);
  }
})(root);

const idsOf = new Map();
const ids = (file) => {
  if (!idsOf.has(file)) idsOf.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return idsOf.get(file);
};

const external = new Map();
let bad = 0;
const fail = (...a) => { console.error('FAIL', ...a); bad++; };

for (const file of pages) {
  const rel = path.relative(root, file);
  const html = fs.readFileSync(file, 'utf8');
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]).filter((h) => !h.startsWith('data:'));
  if (/(?:href|src)=""/.test(html)) fail(rel, 'empty link');
  for (const h of new Set(refs)) {
    if (/^https?:/.test(h)) { external.set(h, rel); continue; }
    const [p, hash] = h.split('#');
    const pathOnly = p.split('?')[0];
    let target = file;
    if (pathOnly) {
      target = pathOnly.startsWith('/') ? path.join(root, pathOnly) : path.join(path.dirname(file), pathOnly);
      if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
      if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) { fail(rel, 'missing file', h); continue; }
    }
    if (hash && target.endsWith('.html') && !ids(target).has(hash)) fail(rel, 'missing anchor', h);
  }
}

const social = /^https:\/\/(www\.)?(linkedin\.com|instagram\.com|x\.com)\//;
async function checkOne([h, from]) {
  let ok = false;
  for (const method of ['HEAD', 'GET', 'GET']) {
    try {
      const r = await fetch(h, { method, redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'portfolio-link-check' } });
      if (r.status < 400) { ok = true; break; }
      if (social.test(h) && r.status !== 404) { ok = true; break; }
    } catch {}
  }
  if (!ok) fail(from, 'unreachable', h);
}
const queue = [...external];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await checkOne(queue.shift()); }));
if (bad) process.exit(1);
console.log('links ok:', pages.length, 'pages,', external.size, 'external links');
