// Checks every link in index.html: local anchors and files must exist; external links must answer (HEAD, then GET).
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const links = [...new Set([...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]))].filter((h) => !h.startsWith('data:'));
let bad = 0;
for (const h of links) {
  if (h.startsWith('#')) { if (!ids.has(h.slice(1))) { console.error('FAIL missing anchor', h); bad++; } continue; }
  if (!/^https?:/.test(h)) { if (!fs.existsSync(new URL('../' + h, import.meta.url))) { console.error('FAIL missing file', h); bad++; } continue; }
  let ok = false;
  for (const method of ['HEAD', 'GET', 'GET']) {
    try { const r = await fetch(h, { method, redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'portfolio-link-check' } }); if (r.status < 400) { ok = true; break; } } catch {}
  }
  // Social sites refuse automated clients (999, 403, 429). Accept any answer except 404 or no answer.
  if (!ok && /^https:\/\/(www\.)?(linkedin\.com|instagram\.com|x\.com)\//.test(h)) {
    try { const r = await fetch(h, { redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'portfolio-link-check' } }); ok = r.status !== 404; } catch {}
  }
  if (!ok) { console.error('FAIL unreachable', h); bad++; }
}
if (bad) process.exit(1);
console.log('links ok:', links.length);
