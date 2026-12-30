// Builds the two checked-in sample reports on the Operations pages from the real JSON output of the platform packages,
// so every number in them comes from the tool and none is typed here:
//   assets/rollout-gate/sample-report.html  from  rollout-gate --scenario <name> --json  (all six built-in scenarios)
//   assets/ap-controls/sample-report.html   from  ap-controls check ... --json  (the checked-in mock sample files)
//   assets/knowledge-base/sample-search.html  from  the playbook's own playbook/knowledge-base/search.html, with its article links pointed at GitHub (see buildKnowledgeBase)
// Two more are copies of a package's own pages with LF line endings, then restyled: assets/enablement-trackers/sample/ (examples/report/) and
// assets/schema-docs/sample-dictionary.html (examples/sample/docs/data-dictionary.html).
// Run: npm run samples:build [rollout-gate|ap-controls|knowledge-base]   (PLATFORM_DIR points at the qa-automation-platform checkout and
// PLAYBOOK_DIR at the success-enablement-playbook checkout; the defaults are the folders next to this repository). The packages exit 1 on purpose when they find something; only exit 2 is an error.
// Every page then gets the one shared look (scripts/sample-look.mjs: top bar, light and dark toggle, cards, chips, tables). The dashboard (assets/upload-audit/sample-dashboard.html) is hand-kept and restyled by: node scripts/sample-look.mjs
// Each report is one self-contained page: no network, one tiny inline script for the theme toggle, no web address, light and dark themes, and every value is escaped.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyLook, PAGES } from './sample-look.mjs';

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

function page({ title, sub, status, body, footer }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style></style>
</head>
<body>
<main id="main">
<h1>${esc(title)}</h1>
<p class="lede">${esc(sub)}</p>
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
  const summary = table('The six built-in scenarios', [['Scenario', 'nw'], ['What It Shows', ''], ['Outcome', 'nw'], ['Where', 'nw'], ['New Version Traffic', 'num']],
    runs.map((r) => [`<code>${esc(r.name)}</code>`, esc(r.about), outcomeChip(r.result.outcome), esc(where(r.result)), `${esc(r.result.trafficNewVersion)}%`]));
  const rb = shown.result.rollback;
  const rollback = `<div class="box">
<p><strong>Automatic rollback at ${esc(rb.stage)}:</strong> gate ${esc(rb.gate)}, saw ${esc(rb.observed)}, limit ${esc(rb.limit)}.</p>
<p>Traffic is back to ${esc(rb.trafficPreviousVersion)}% on the previous version and ${esc(rb.trafficNewVersion)}% on the new one. No later stage can start.</p>
<p class="muted">${esc(rb.reason)}. Observations ignored for stages that were not reached: ${esc(shown.result.ignoredObservations)}.</p>
</div>`;
  const others = '<div class="scn-grid">\n' + runs.filter((r) => r !== shown).map((r) => `<details class="scn"><summary><code>${esc(r.name)}</code><span class="scn-meta">${outcomeChip(r.result.outcome)} ${esc(where(r.result))}</span></summary>
<p>${esc(r.about)}</p>
${stageTable(`Stages of ${r.name}`, r.result)}
${r.result.rollback ? `<p><strong>Automatic rollback at ${esc(r.result.rollback.stage)}:</strong> gate ${esc(r.result.rollback.gate)}, saw ${esc(r.result.rollback.observed)}, limit ${esc(r.result.rollback.limit)}.</p>` : ''}
</details>`).join('\n') + '\n</div>';
  const statTile = (cls, label, value, note, pill, sym) => `<div class="stat ${cls}"><span class="label">${label}</span><span class="value">${value}</span><span class="note">${note}</span><span class="pill ${cls}"><span aria-hidden="true">${sym}</span> ${pill}</span></div>`;
  const stats = `<section class="stats" aria-label="Summary">
${statTile('', 'Scenarios Run', runs.length, 'built-in mock scenarios', 'Complete', '\u2713')}
${statTile('ok', 'Completed', n('completed'), `of ${runs.length} scenarios`, 'Reached 100%', '\u2713')}
${statTile('warn', 'Held', n('held'), `of ${runs.length} scenarios`, 'Held', '!')}
${statTile('bad', 'Rolled Back', n('rolled-back'), `of ${runs.length} scenarios`, 'Rolled Back', '\u2715')}
</section>`;
  const body = `${stats}
<h2>The Six Scenarios</h2>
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
    sub: `${service}, release ${release} (a mock service). Every number below is the package's own output for its built-in scenarios.`,
    status, body,
    footer: 'Mock data only. Built from the package\'s --json output by scripts/build-samples.mjs, not typed.',
  });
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
  const tile = (cls, label, value, note, pill, sym) => `<div class="stat ${cls}"><span class="label">${label}</span><span class="value">${value}</span><span class="note">${note}</span><span class="pill ${cls}"><span aria-hidden="true">${sym}</span> ${pill}</span></div>`;
  const cards = `<section class="stats" aria-label="Summary">
${tile('ok', 'Matched', matched.length, `of ${lines} lines checked`, 'Clear To Pay', '\u2713')}
${tile('warn', 'Partial', partial.length, `of ${lines} lines checked`, 'Waiting', '!')}
${tile('bad', 'Exceptions', exceptions.length, `of ${lines} lines checked`, 'Look Before Paying', '\u2715')}
${tile('bad', 'Vendors Held', held.length, `of ${vendorCount} vendors`, 'Held', '\u2715')}
${tile('bad', 'Held Payments', pays.count, `amount ${esc(cents(pays.amount_cents))}`, 'Look Before Paying', '\u2715')}
</section>`;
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
    sub: 'Harbourline Supply Co. (a mock company): the three-way match, the vendor compliance gate and the combined check, from the package\'s own sample files.',
    status, body,
    footer: 'Mock data only. Built from the package\'s --json output by scripts/build-samples.mjs, not typed.',
  });
  write('assets/ap-controls/sample-report.html', html);
}

function write(rel, html) {
  const look = PAGES.find((p) => p.file === rel);
  if (look) html = applyLook(html, look);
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

// The Schema Docs and Enablement Trackers samples are the packages' own checked-in pages, copied with LF line endings and then given the shared look.
function buildSchemaDocs() {
  const src = path.join(PLATFORM, 'packages', 'schema-docs', 'examples', 'sample', 'docs', 'data-dictionary.html');
  write('assets/schema-docs/sample-dictionary.html', fs.readFileSync(src, 'utf8').replace(/\r\n?/g, '\n'));
}
function buildTrackers() {
  const dir = path.join(PLATFORM, 'packages', 'enablement-trackers', 'examples', 'report');
  for (const n of ['index.html', 'onboarding.html', 'close.html', 'health.html']) write(`assets/enablement-trackers/sample/${n}`, fs.readFileSync(path.join(dir, n), 'utf8').replace(/\r\n?/g, '\n'));
}

const which = process.argv[2];
if (!which || which === 'rollout-gate') buildRolloutGate();
if (!which || which === 'ap-controls') buildApControls();
if (!which || which === 'knowledge-base') buildKnowledgeBase();
if (!which || which === 'schema-docs') buildSchemaDocs();
if (!which || which === 'enablement-trackers') buildTrackers();
