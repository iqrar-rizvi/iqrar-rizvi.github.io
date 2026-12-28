// Builds the two checked-in sample reports on the Operations pages from the real JSON output of the platform packages,
// so every number in them comes from the tool and none is typed here:
//   assets/rollout-gate/sample-report.html  from  rollout-gate --scenario <name> --json  (all six seeded scenarios)
//   assets/ap-controls/sample-report.html   from  ap-controls check ... --json  (the checked-in made-up sample files)
//   assets/knowledge-base/sample-search.html  from  the playbook's own playbook/knowledge-base/search.html, with its article links pointed at GitHub (see buildKnowledgeBase)
// The other checked-in samples are plain copies of a package's own pages: assets/enablement-trackers/sample/ (examples/report/) and
// assets/schema-docs/sample-dictionary.html (examples/sample/docs/data-dictionary.html), both with line endings made LF.
// Run: npm run samples:build [rollout-gate|ap-controls|knowledge-base]   (PLATFORM_DIR points at the qa-automation-platform checkout and
// PLAYBOOK_DIR at the success-enablement-playbook checkout; the defaults are the folders next to this repository). The packages exit 1 on purpose when they find something; only exit 2 is an error.
// Each report is one self-contained page: no network, no script, no web address, light and dark themes, and every value is escaped.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLATFORM = process.env.PLATFORM_DIR ? path.resolve(process.env.PLATFORM_DIR) : path.resolve(ROOT, '..', 'qa-automation-platform');

const PLAYBOOK = process.env.PLAYBOOK_DIR ? path.resolve(process.env.PLAYBOOK_DIR) : path.resolve(ROOT, '..', 'success-enablement-playbook');

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const cents = (c) => (c === null || c === undefined ? '-' : (c / 100).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

function runJson(pkg, args) {
  const cwd = path.join(PLATFORM, 'packages', pkg);
  const r = spawnSync(process.execPath, ['src/cli.ts', ...args, '--json'], { cwd, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.status !== 0 && r.status !== 1) throw new Error(`${pkg} ${args.join(' ')} exited ${r.status}: ${r.stderr}`);
  return JSON.parse(r.stdout);
}

const CSS = `:root{color-scheme:light dark;--bg:#ffffff;--fg:#1b1b1f;--muted:#4a4d57;--card:#f3f4f8;--line:#c9ccd6;--accent:#0b57d0;--bad:#b3261e;--ok:#146c2e;--warn:#7a4b00;--focus:#0b57d0}
@media (prefers-color-scheme:dark){:root{--bg:#121316;--fg:#ececf1;--muted:#b4b7c4;--card:#1d1f26;--line:#3b3e4a;--accent:#8ab4f8;--bad:#f2b8b5;--ok:#7fd99a;--warn:#f0c674;--focus:#8ab4f8}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font-family:Roboto,"Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif;font-size:16px;line-height:1.5}
main{max-width:1040px;margin:0 auto;padding:16px}
h1{font-size:1.75rem;margin:.5rem 0}
h2{font-size:1.25rem;margin:2rem 0 .5rem}
p{margin:.4rem 0}
.muted{color:var(--muted)}
.skip{position:absolute;left:-999px;top:0;background:var(--bg);color:var(--fg);padding:12px 16px;border:2px solid var(--focus)}
.skip:focus{left:8px;top:8px;z-index:2}
a:focus-visible,button:focus-visible,[tabindex]:focus-visible,summary:focus-visible{outline:3px solid var(--focus);outline-offset:2px}
.status{padding:12px 16px;border:2px solid var(--line);border-radius:8px;background:var(--card);font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;padding:0;list-style:none;margin:0}
.card{border:2px solid var(--line);border-radius:8px;padding:12px 16px;background:var(--card)}
.card .count{font-size:2rem;font-weight:700;line-height:1.1}
.card .state{font-weight:600}
.card.bad{border-color:var(--bad)}.card.bad .state{color:var(--bad)}
.card.ok .state{color:var(--ok)}
.card.warn{border-color:var(--warn)}.card.warn .state{color:var(--warn)}
.chip{display:inline-block;padding:2px 10px;border:2px solid var(--line);border-radius:999px;font-weight:700;font-size:.85rem;white-space:nowrap}
.chip.bad{border-color:var(--bad);color:var(--bad)}
.chip.ok{border-color:var(--ok);color:var(--ok)}
.chip.warn{border-color:var(--warn);color:var(--warn)}
.chip.off{border-style:dashed;color:var(--muted)}
.box{border:2px solid var(--bad);border-radius:8px;padding:12px 16px;background:var(--card)}
.box p{margin:.3rem 0}
.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:8px}
table{border-collapse:collapse;width:100%;font-size:.9rem}
th,td{padding:8px 12px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
td.num,th.num{text-align:right;white-space:nowrap}
td.nw{white-space:nowrap}
th{background:var(--card)}
details{margin:12px 0}
summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}
footer{margin:2rem 0 1rem;color:var(--muted);font-size:.9rem}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}`;

function page({ title, sub, status, body, footer }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>
${CSS}
</style>
</head>
<body>
<a class="skip" href="#main">Skip To Main Content</a>
<main id="main">
<h1>${esc(title)}</h1>
<p class="muted">${esc(sub)}</p>
<p class="status" id="status" role="status">${esc(status)}</p>
${body}
<footer>${esc(footer)}</footer>
</main>
</body>
</html>
`;
}

// A table inside a keyboard-reachable scroll region. cols: [heading, className]; rows: arrays of ready-made (already escaped) cell html.
function table(label, cols, rows) {
  const head = cols.map(([h, c]) => `<th scope="col"${c ? ` class="${c}"` : ''}>${esc(h)}</th>`).join('');
  const trs = rows.map((r) => `<tr>${r.map((cell, i) => `<td${cols[i][1] ? ` class="${cols[i][1]}"` : ''}>${cell}</td>`).join('')}</tr>`).join('\n');
  return `<div class="scroll" role="region" aria-label="${esc(label)}" tabindex="0"><table>
<caption class="sr">${esc(label)}</caption>
<thead><tr>${head}</tr></thead>
<tbody>
${trs}
</tbody></table></div>`;
}
const SR = '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';

// ---------------------------------------------------------------- rollout-gate
const MARK = { CONTINUE: ['ok', '\u2713'], HOLD: ['warn', '!'], ROLLBACK: ['bad', '\u2715'], 'NOT REACHED': ['off', '\u2013'] };
const chip = (decision) => { const [cls, sym] = MARK[decision] ?? ['off', '?']; return `<span class="chip ${cls}"><span aria-hidden="true">${sym}</span> ${esc(decision)}</span>`; };
const OUTCOME = { completed: ['ok', '\u2713', 'Completed'], held: ['warn', '!', 'Held'], 'rolled-back': ['bad', '\u2715', 'Rolled Back'] };
const outcomeChip = (o) => { const [cls, sym, word] = OUTCOME[o]; return `<span class="chip ${cls}"><span aria-hidden="true">${sym}</span> ${word}</span>`; };
const pct = (n, d) => `${Number(((n / d) * 100).toPrecision(6))}%`;

function stageTable(label, result) {
  const rows = result.stages.map((s) => {
    const o = s.observation;
    return [esc(s.name), o ? esc(o.requests) : '-', o ? `${esc(o.errors)} (${pct(o.errors, o.requests)})` : '-', o ? `${esc(o.slow)} (${pct(o.slow, o.requests)})` : '-',
      o && o.p95Ms !== undefined && o.p95Ms !== null ? `${esc(o.p95Ms)} ms` : '-', chip(s.decision), esc(s.reason)];
  });
  return table(label, [['Stage', 'nw'], ['Requests', 'num'], ['Errors', 'num'], ['Slow', 'num'], ['p95', 'num'], ['Decision', 'nw'], ['Why', '']], rows);
}

function where(r) {
  return r.rollback ? `Rolled back at ${r.rollback.stage}` : r.outcome === 'held' ? `Held at ${r.trafficNewVersion}%` : 'Reached 100%';
}

function buildRolloutGate() {
  const file = path.join(PLATFORM, 'packages', 'rollout-gate', 'examples', 'seeded-scenarios.json');
  const scenarios = JSON.parse(fs.readFileSync(file, 'utf8')).scenarios;
  const runs = scenarios.map((s) => ({ name: s.name, about: s.description, result: runJson('rollout-gate', ['--scenario', s.name]) }));
  const shown = runs.find((r) => r.name === 'error-spike-at-25');
  if (!shown || !shown.result.rollback) throw new Error('The error-spike-at-25 scenario did not roll back.');
  const n = (o) => runs.filter((r) => r.result.outcome === o).length;
  const { service, release } = shown.result;
  const status = `${plural(runs.length, 'scenario')} run. ${n('completed')} completed, ${n('held')} held, ${n('rolled-back')} rolled back.`;
  const summary = table('The six seeded scenarios', [['Scenario', 'nw'], ['What It Shows', ''], ['Outcome', 'nw'], ['Where', 'nw'], ['New Version Traffic', 'num']],
    runs.map((r) => [`<code>${esc(r.name)}</code>`, esc(r.about), outcomeChip(r.result.outcome), esc(where(r.result)), `${esc(r.result.trafficNewVersion)}%`]));
  const rb = shown.result.rollback;
  const rollback = `<div class="box">
<p><strong>Automatic rollback at ${esc(rb.stage)}:</strong> gate ${esc(rb.gate)}, saw ${esc(rb.observed)}, limit ${esc(rb.limit)}.</p>
<p>Traffic is back to ${esc(rb.trafficPreviousVersion)}% on the previous version and ${esc(rb.trafficNewVersion)}% on the new one. No later stage can start.</p>
<p class="muted">${esc(rb.reason)}. Observations ignored for stages that were not reached: ${esc(shown.result.ignoredObservations)}.</p>
</div>`;
  const others = runs.filter((r) => r !== shown).map((r) => `<details><summary>${esc(r.name)}: ${esc(where(r.result))}</summary>
<p>${esc(r.about)}</p>
${stageTable(`Stages of ${r.name}`, r.result)}
${r.result.rollback ? `<p><strong>Automatic rollback at ${esc(r.result.rollback.stage)}:</strong> gate ${esc(r.result.rollback.gate)}, saw ${esc(r.result.rollback.observed)}, limit ${esc(r.result.rollback.limit)}.</p>` : ''}
</details>`).join('\n');
  const body = `<h2>The Six Scenarios</h2>
${summary}
<h2>The Error Spike, Stage By Stage</h2>
<p>${esc(shown.about)}</p>
${stageTable('Stages of error-spike-at-25', shown.result)}
<h2>The Rollback Line</h2>
${rollback}
<h2>The Other Five Scenarios, Stage By Stage</h2>
${others}`;
  const html = page({
    title: 'Rollout Gate Sample Report',
    sub: `${service}, release ${release} (a made-up service). Every number below is the package's own output for its seeded scenarios.`,
    status, body,
    footer: 'Made-up data only. Built from the package\'s --json output by scripts/build-samples.mjs, not typed.',
  }).replace('</style>', `${SR}\n</style>`);
  write('assets/rollout-gate/sample-report.html', html);
}

// ---------------------------------------------------------------- ap-controls
const dash = (v) => (v === '' || v === null || v === undefined ? '-' : esc(v));
const matchChip = (s) => { const m = { MATCHED: ['ok', '\u2713', 'MATCHED'], PARTIAL: ['warn', '!', 'PARTIAL'], EXCEPTION: ['bad', '\u2715', 'EXCEPTION'] }[s]; return `<span class="chip ${m[0]}"><span aria-hidden="true">${m[1]}</span> ${m[2]}</span>`; };
const poLine = (x) => (x.po ? `${esc(x.po)} line ${esc(x.line)}` : '-');

function buildApControls() {
  const dir = path.join(PLATFORM, 'packages', 'ap-controls', 'examples', 'sample');
  const f = (n) => path.join('examples', 'sample', n);
  for (const n of ['purchase-orders.csv', 'receipts.csv', 'invoices.csv', 'vendors.csv', 'ap-config.json']) if (!fs.existsSync(path.join(dir, n))) throw new Error(`Missing sample file ${n}`);
  const r = runJson('ap-controls', ['check', '--po', f('purchase-orders.csv'), '--receipts', f('receipts.csv'), '--invoices', f('invoices.csv'), '--vendors', f('vendors.csv'), '--config', f('ap-config.json'), '--as-of', '2026-03-31']);
  const { matched, partial, exceptions } = r.match;
  const lines = matched.length + partial.length + exceptions.length;
  const held = r.vendors.held, clear = r.vendors.clear, pays = r.held_payments;
  const vendorCount = held.length + clear.length;
  const status = `${plural(lines, 'line')} checked: ${matched.length} matched, ${partial.length} partial, ${exceptions.length} ${exceptions.length === 1 ? 'exception' : 'exceptions'}. ${held.length} of ${vendorCount} vendors held. ${plural(pays.count, 'invoice line')} would pay a held vendor.`;
  const cards = `<ul class="cards">
<li class="card ok"><span class="count">${matched.length}</span> <span class="name">Matched</span><br><span class="state">Clear To Pay</span></li>
<li class="card warn"><span class="count">${partial.length}</span> <span class="name">Partial</span><br><span class="state">Waiting</span></li>
<li class="card bad"><span class="count">${exceptions.length}</span> <span class="name">Exceptions</span><br><span class="state">Look Before Paying</span></li>
<li class="card bad"><span class="count">${held.length}</span> <span class="name">Vendors Held</span><br><span class="state">Of ${vendorCount}</span></li>
<li class="card bad"><span class="count">${pays.count}</span> <span class="name">Held Payments</span><br><span class="state">${esc(cents(pays.amount_cents))}</span></li>
</ul>`;
  const lineCols = [['Status', 'nw'], ['Invoice', 'nw'], ['Vendor', 'nw'], ['PO Line', 'nw'], ['Ordered', 'num'], ['Received', 'num'], ['Invoiced', 'num'], ['Amount', 'num'], ['Reason', '']];
  const lineRow = (x) => [matchChip(x.status), dash(x.invoice), dash(x.vendor), poLine(x), dash(x.qty_ordered), dash(x.qty_received), dash(x.qty_invoiced),
    esc(cents(x.invoice_amount_cents)), esc([...x.reasons, ...x.notes].join('; ') || '-')];
  const t = r.match.tolerances;
  const body = `<h2>Summary</h2>
${cards}
<p class="muted">Quantity tolerance ${esc(t.quantity_tolerance)} unit, price tolerance ${esc(t.price_tolerance_cents)} cents, insurance warning window ${esc(r.vendors.expiry_warning_days)} days, as of ${esc(r.vendors.as_of)}. Amounts are the report's whole cents shown with two decimals.</p>
<h2>Exceptions</h2>
${table('Exception lines', lineCols, exceptions.map(lineRow))}
<h2>Partial Lines</h2>
${table('Partial lines', lineCols, partial.map(lineRow))}
<h2>Vendors Held From Payment</h2>
${table('Held vendors', [['Vendor', 'nw'], ['Name', ''], ['Insurance Expiry', 'nw'], ['Waiver', 'nw'], ['Why Held', '']],
    held.map((h) => [esc(h.vendor), esc(h.name), dash(h.insurance_expiry), esc(h.waiver_status), esc([...h.reasons, ...h.notes].join('; '))]))}
<h2>Payments To Held Vendors</h2>
${table('Payments that would go to a held vendor', [['Vendor', 'nw'], ['Invoice', 'nw'], ['PO Line', 'nw'], ['Match Result', 'nw'], ['Amount', 'num'], ['Reason', '']],
    pays.items.map((p) => [esc(`${p.vendor} ${p.name ?? ''}`.trim()), esc(p.invoice), poLine(p), matchChip(p.match_status), esc(cents(p.amount_cents)), esc(p.reasons.join('; '))]))}
<h2>Lines That Matched And Vendors That Are Clear</h2>
<details><summary>${matched.length} matched lines</summary>
${table('Matched lines', lineCols, matched.map(lineRow))}
</details>
<details><summary>${clear.length} clear vendors</summary>
${table('Clear vendors', [['Vendor', 'nw'], ['Name', ''], ['Insurance Expiry', 'nw'], ['Waiver', 'nw'], ['Notes', '']],
    clear.map((c) => [esc(c.vendor), esc(c.name), dash(c.insurance_expiry), esc(c.waiver_status), esc(c.notes.join('; ') || '-')]))}
</details>`;
  const html = page({
    title: 'AP Controls Sample Report',
    sub: 'Harbourline Supply Co. (a made-up company): the three-way match, the vendor compliance gate and the combined check, from the package\'s own sample files.',
    status, body,
    footer: 'Made-up data only. Built from the package\'s --json output by scripts/build-samples.mjs, not typed.',
  }).replace('</style>', `${SR}\n</style>`);
  write('assets/ap-controls/sample-report.html', html);
}

function write(rel, html) {
  const out = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log(`${rel}: ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
}

// The playbook's search page links each result to a Markdown file beside it (kb-101-....md). Those files are not on this site, so the
// copy sends each link to the article on GitHub, in a new tab. Nothing else changes: the script is the playbook's own, and the build
// stops if either line it replaces is not found, so a changed page is noticed rather than copied wrongly.
const KB_BASE = 'https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/knowledge-base/';
function buildKnowledgeBase() {
  let html = fs.readFileSync(path.join(PLAYBOOK, 'playbook', 'knowledge-base', 'search.html'), 'utf8').replace(/\r\n?/g, '\n');
  const link = "link.setAttribute('href', encodeURIComponent(a.id) + '.md');";
  const note = 'The articles are in this folder as Markdown files.';
  if (!html.includes(link) || !html.includes(note)) throw new Error('The playbook search page has changed: update buildKnowledgeBase');
  html = html.replace(link, () => `link.setAttribute('href', '${KB_BASE}' + encodeURIComponent(a.id) + '.md'); link.setAttribute('target', '_blank'); link.setAttribute('rel', 'noopener noreferrer');`)
    .replace(note, 'The articles are on GitHub as Markdown files.');
  write('assets/knowledge-base/sample-search.html', html);
}

const which = process.argv[2];
if (!which || which === 'rollout-gate') buildRolloutGate();
if (!which || which === 'ap-controls') buildApControls();
if (!which || which === 'knowledge-base') buildKnowledgeBase();
