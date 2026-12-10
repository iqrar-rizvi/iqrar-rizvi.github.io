// Fails if any published file names the employer, its products or its clients.
// Same pattern as portfolio-tools/ship.ps1.
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
const root = path.resolve(import.meta.dirname, '..');
const bad = /jonas|providex|\bpvx\b|drawing ?control|\bjdc\b|\bjdoc\b|jonasconstruction/i;
const skip = new Set(['node_modules', '.git', 'test-results', 'playwright-report']);
let hits = 0;
const words = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (e.name === 'package-lock.json' || e.name === 'scan-names.mjs') continue;
    if (e.name.endsWith('.docx')) { words.push(f); continue; }
    const m = fs.readFileSync(f, 'utf8').match(bad);
    if (m) { console.error('FAIL', path.relative(root, f), 'contains', m[0]); hits++; }
  }
})(root);
// A .docx is a zip, so its text, comments and metadata must be unpacked before matching.
for (const f of words) {
  const zip = await JSZip.loadAsync(fs.readFileSync(f));
  for (const [name, entry] of Object.entries(zip.files)) {
    if (!/\.(xml|rels)$/.test(name)) continue;
    const text = await entry.async('string');
    const m = text.match(bad) || text.replace(/<[^>]+>/g, '').match(bad);
    if (m) { console.error('FAIL', path.relative(root, f), name, 'contains', m[0]); hits++; }
  }
}
if (hits) process.exit(1);
console.log('names scan: clean');
