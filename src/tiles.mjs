// The home page tiles, drawn as 16:9 windows in the site's own colours (CSS variables, so light and dark both work).
// Each drawing is a small window: a header strip with a file name, then a body that reads in two seconds.
// Rules the tests keep: all text stays inside the picture, text stays inside its box, and every count, date and
// duration uses tabular figures (see .t2 svg text in site.css).
// Numbers come from one place: content/ci-numbers.json (npm run tiles:sync) for the CI figures.
import fs from 'node:fs';
import { IDEAS } from './ideas.mjs';

import { DEVOPS } from './devops.mjs';
const CI = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const CI_NUMBERS = CI;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (n) => Math.round(n * 10) / 10;

// text: x, y (baseline), words. Sizes are in picture units: the picture is 960 wide and shows at about 430 px, so 22 is about 10 px.
const T = (x, y, s, { size = 24, w = 400, fill = 'var(--text)', mono = false, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}"${w === 400 ? '' : ` font-weight="${w}"`}${fill === 'var(--text)' ? '' : ` fill="${fill}"`}${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${mono ? ' class="m"' : ''}>${esc(s)}</text>`;
const R = (x, y, w, h, { fill = 'none', stroke = 'var(--t-line)', rx = 12, sw = 1.5 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const COL = { em: ['var(--t-em-bg)', 'var(--t-em)'], am: ['var(--t-am-bg)', 'var(--t-am)'], bl: ['var(--t-bl-bg)', 'var(--t-bl)'], sl: ['var(--t-sl-bg)', 'var(--t-sl)'], rd: ['var(--t-rd-bg)', 'var(--t-rd)'] };
// A pill is one group: its text is measured against its rectangle by a test.
const PILL = (x, y, s, col = 'em', w = Math.round(s.length * 12.6 + 34), h = 38) => {
  const [bg, fg] = COL[col];
  return `<g class="pill"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${fg}" stroke-opacity=".55" stroke-width="1.5"/>${T(x + w / 2, y + h / 2 + 7, s, { size: 22, w: 600, fill: fg, anchor: 'middle' })}</g>`;
};
const TICK = (x, y, col = 'var(--t-em)', r = 19) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-opacity=".6" stroke-width="1.5"/><path d="M${x - 7} ${y + 1}l5.5 5.5 9.5-11.5" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

// The window: header strip with three dots and a file name, then the body. 960 x 540 is 16:9.
const win = (file, body) => `<svg data-tile viewBox="0 0 960 540" aria-hidden="true" focusable="false"><use href="#tw" width="960" height="44"/>${T(92, 30, file, { size: 22, fill: 'var(--text-3)', mono: true })}
${body}</svg>`;
// The window bar is drawn once, in a hidden symbol that every tile points to.
export const WINDOW_BAR = '<svg class="sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="tw" viewBox="0 0 960 44"><rect width="960" height="44" fill="var(--t-bar)"/><path d="M0 44h960" stroke="var(--t-line)" stroke-width="1.5"/><circle cx="26" cy="22" r="6" fill="var(--t-dot)"/><circle cx="46" cy="22" r="6" fill="var(--t-dot)"/><circle cx="66" cy="22" r="6" fill="var(--t-dot)"/></symbol></svg>';

const ART = {};

// 1. Release Gate: three required checks, one verdict.
ART['Release Gate'] = () => win('release-gate · sample inputs', `
${R(32, 72, 288, 440, { fill: 'var(--t-em-bg)', stroke: 'var(--t-em)', rx: 16 })}${T(176, 124, 'VERDICT', { size: 22, w: 600, fill: 'var(--text-2)', anchor: 'middle' })}${T(176, 280, 'GO', { size: 150, w: 800, fill: 'var(--t-em)', anchor: 'middle' })}${T(176, 340, 'all three pass', { size: 24, fill: 'var(--text-2)', anchor: 'middle' })}${PILL(61, 440, 'Owner approved', 'em', 230)}
${[['Smoke tests', 'required'], ['Contract tests', 'required'], ['Accessibility', 'required']].map(([n, s], i) => `${R(344, 72 + i * 154, 584, 132, { rx: 14 })}${TICK(392, 138 + i * 154)}${T(436, 130 + i * 154, n, { size: 32, w: 600 })}${T(436, 168 + i * 154, s, { size: 22, fill: 'var(--text-3)' })}${T(896, 150 + i * 154, 'Pass', { size: 34, w: 700, fill: 'var(--t-em)', anchor: 'end' })}`).join('')}`);

// Release Test Plan: pasted notes on the left, a checklist by area on the right.
ART['Release Test Plan'] = () => win('release-test-plan · sample notes', `
${R(32, 72, 300, 440, { rx: 14 })}${PILL(56, 96, 'release notes', 'sl', 190)}${['Fixed login timeout', 'Export now adds PDF', 'Billing tax rounding', 'Removed old report'].map((l, i) => T(56, 196 + i * 62, '• ' + l, { size: 22, fill: 'var(--text-2)' })).join('')}
${[['Login', '1 check', 'Fix: repeat the steps'], ['Export', '3 checks', 'New: every format'], ['Billing', '2 checks', 'Change: old and new']].map(([n, c, ex], i) => `${R(356, 72 + i * 152, 572, 128, { rx: 14 })}${TICK(404, 136 + i * 152)}${T(448, 126 + i * 152, n, { size: 32, w: 700 })}${T(448, 168 + i * 152, ex, { size: 22, fill: 'var(--text-3)' })}${PILL(752, 90 + i * 152, c, 'em', 150)}`).join('')}`);

// Form Template Linter: three templates, each with its four checks as pills that carry a word (ok or fail), so colour never stands alone.
const LINT = [['Invoice', 'ok', 'ok', 'ok', 'ok'], ['Receipt', 'ok', 'fail', 'ok', 'fail'], ['Statement', 'fail', 'ok', 'fail', 'ok']];
ART['Form Template Linter'] = () => win('form-template-linter · 3 templates', `
${LINT.map(([n, ...r], i) => { const y = 72 + i * 150; let x = 290; return `${R(32, y, 896, 126, { rx: 14 })}${T(60, y + 74, n, { size: 30, w: 700 })}${['Logo', 'Fields', 'Fonts', 'Page'].map((c, j) => { const ok = r[j] === 'ok'; const s = `${c} ${r[j]}`; const w = Math.round(s.length * 12.6 + 34); const p = PILL(x, y + 44, s, ok ? 'em' : 'rd', w, 40); x += w + 12; return p; }).join('')}`; }).join('')}`);

// Test Evidence Pack: four test rows with a status word and a page number, as the pages of one PDF.
const EV = [['Passed', 'Login with a saved account', 'em'], ['Failed', 'Export a monthly report', 'rd'], ['Flaky', 'Search after a sync', 'am'], ['Skipped', 'Print a statement', 'sl']];
ART['Test Evidence Pack'] = () => win('test-evidence-pack.pdf · 4 tests', `
${EV.map(([s, n, c], i) => `${R(32, 72 + i * 112, 896, 96, { rx: 14 })}${PILL(56, 100 + i * 112, s, c, 140, 40)}${T(224, 128 + i * 112, n, { size: 28, w: 600 })}${T(904, 128 + i * 112, 'page ' + (i + 2), { size: 24, fill: 'var(--text-3)', anchor: 'end' })}`).join('')}`);

// Workflow Hygiene Check: four flagged issues from an export, each with the finding as a pill that carries a word, worst first.
const HYG = [['No owner', 'Add audit log export', 'HD-102', 'rd'], ['Stale', 'Update onboarding checklist', 'HD-103', 'am'], ['No resolution', 'Fix duplicate email', 'HD-104', 'rd'], ['Missing field', 'Archive old articles', 'HD-106', 'sl']];
ART['Workflow Hygiene Check'] = () => win('workflow-hygiene-check · 12 issues', `
${HYG.map(([f, n, k, c], i) => `${R(32, 72 + i * 112, 896, 96, { rx: 14 })}${PILL(56, 100 + i * 112, f, c, 200, 40)}${T(286, 128 + i * 112, n, { size: 28, w: 600 })}${T(904, 128 + i * 112, k, { size: 24, fill: 'var(--text-3)', anchor: 'end' })}`).join('')}`);

// Sort-Option Comparison: two click rates as bars on the left, the plain answer and the size of the gap on the right.
const SORTS = [['Newest first', 13, 312, 'sl'], ['Most relevant first', 16, 384, 'bl']];
ART['Sort-Option Comparison'] = () => win('sort-option-comparison · 2 sort orders', `
${R(32, 72, 560, 440, { rx: 14 })}${T(60, 124, 'Click rate', { size: 24, w: 600, fill: 'var(--text-2)' })}
${SORTS.map(([n, p, , c], i) => { const y = 168 + i * 150; return `${T(60, y + 30, n, { size: 28, w: 600 })}${T(564, y + 30, p + '.0%', { size: 28, w: 700, anchor: 'end' })}<rect x="60" y="${y + 50}" width="504" height="30" rx="15" fill="var(--t-line)" fill-opacity=".35"/><rect x="60" y="${y + 50}" width="${Math.round(504 * p / 20)}" height="30" rx="15" fill="var(--t-${c})"/>`; }).join('')}
${R(616, 72, 312, 440, { rx: 14, stroke: 'var(--t-em)', fill: 'var(--t-em-bg)', sw: 2 })}${T(640, 124, 'ANSWER', { size: 22, w: 600, fill: 'var(--text-2)' })}${PILL(640, 150, 'Bigger than noise', 'em', 262)}${T(640, 270, '+3.0 points', { size: 44, w: 800, fill: 'var(--t-em)' })}${T(640, 320, 'chance 0.003', { size: 26, fill: 'var(--text-2)' })}${T(640, 364, '2,400 views each', { size: 24, fill: 'var(--text-3)' })}`);

// Shadow-Mode Comparator: only the differences, one row for each kind, with a count, as the page lists them.
const SHADOW = [['Changed result', 'approved \u2192 declined', '2', 'rd'], ['Number moved', '8.00 \u2192 8.40', '1', 'am'], ['Missing from new', 'Q-1008', '1', 'rd'], ['Only in new', 'Q-1011, Q-1012', '2', 'bl'], ['Formatting only', 'Standard \u2192 standard', '1', 'sl']];
ART['Shadow-Mode Comparator'] = () => win('shadow-mode-comparator · 5 of 9 match', `
${SHADOW.map(([n, d, c, col], i) => `${R(32, 68 + i * 89, 896, 77, { rx: 14 })}${T(56, 118 + i * 89, n, { size: 27, w: 600 })}${T(420, 118 + i * 89, d, { size: 23, fill: 'var(--text-2)' })}${PILL(776, 86 + i * 89, c + (c === '1' ? ' request' : ' requests'), col, 132, 40)}`).join('')}`);

// Escalation Router: a ticket on the left, the route through three tiers on the right.
ART['Escalation Router'] = () => win('escalation-router · sample ticket', `
${R(32, 72, 300, 440, { rx: 14 })}${PILL(56, 96, 'High', 'rd', 90)}${PILL(160, 96, 'Business', 'am', 150)}${["Login fails for", "every user on", "the team account"].map((l, i) => T(56, 216 + i * 44, l, { size: 24, fill: 'var(--text-2)' })).join('')}
${[['Tier 1', 'Rule 1 fits'], ['Tier 2', 'Rule 3 fits'], ['Engineering', 'No rule sends it on']].map(([n, ex], i) => `${R(500, 72 + i * 152, 428, 120, { rx: 14, stroke: i === 2 ? 'var(--t-em)' : 'var(--t-line)', fill: i === 2 ? 'var(--t-em-bg)' : 'none', sw: i === 2 ? 2.5 : 1.5 })}${T(524, 118 + i * 152, n, { size: 32, w: 700 })}${T(524, 160 + i * 152, ex, { size: 22, fill: 'var(--text-3)' })}${i === 2 ? PILL(740, 90 + i * 152, 'Lands here', 'em', 170) : ''}${i < 2 ? `<path d="M714 ${192 + i * 152}v24" stroke="var(--t-line)" stroke-width="3" fill="none"/><path d="M704 ${208 + i * 152}l10 12 10-12" stroke="var(--t-line)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`).join('')}
${'<path d="M332 292h140" stroke="var(--t-line)" stroke-width="3" stroke-dasharray="6 6" fill="none"/>'}`);

// Omitted-Step Finder: a claim strip on top, then a checklist of three pages, each with a mark for its two steps (a tick, or a dashed box when the step is missing).
const STEP = (x, y, ok, label) => (ok ? TICK(x + 20, y + 26) + T(x + 50, y + 36, label, { size: 26, fill: 'var(--text-2)' })
  : `<rect x="${x}" y="${y}" width="200" height="52" rx="10" fill="var(--t-rd-bg)" stroke="var(--t-rd)" stroke-width="2" stroke-dasharray="7 5"/>` + T(x + 100, y + 36, label, { size: 26, w: 600, fill: 'var(--t-rd)', anchor: 'middle' }));
ART['Omitted-Step Finder'] = () => win('omitted-steps · 1 claim', `
${R(32, 64, 896, 76, { rx: 14 })}${PILL(52, 83, 'Claim', 'bl', 100)}${T(180, 112, 'When a report can be scheduled', { size: 28, w: 600 })}
${[['Reports guide', [1, 1]], ['Quick start', [1, 0]], ['Release notes', [0, 0]]].map(([n, [a, b]], i) => `${R(32, 160 + i * 112, 896, 100, { rx: 14, stroke: a && b ? 'var(--t-line)' : 'var(--t-rd)', fill: a && b ? 'none' : 'var(--t-rd-bg)', sw: a && b ? 1.5 : 2 })}${T(60, 222 + i * 112, n, { size: 30, w: 700 })}${STEP(470, 184 + i * 112, a, 'recipients')}${STEP(704, 184 + i * 112, b, 'time zone')}`).join('')}`);

// AI Delivery Metrics: a header strip with two pills, then four metric rows each with two bars of different lengths and their values, and a note along the bottom.
const BARPILL = (x, y, s, col, w) => { const [bg, fg] = COL[col]; return `<g class="pill"><rect x="${x}" y="${y}" width="${w}" height="38" rx="19" fill="${bg}" stroke="${fg}" stroke-opacity=".55" stroke-width="1.5"/>${T(x + w / 2, y + 27, s, { size: 24, w: 600, fill: fg, anchor: 'middle' })}</g>`; };
ART['AI Delivery Metrics'] = () => win('delivery-metrics · 12 changes', `
${R(32, 60, 896, 54, { rx: 14 })}${T(56, 96, 'Median', { size: 26, w: 600, fill: 'var(--text-2)' })}${BARPILL(300, 68, 'AI-assisted', 'bl', 190)}${BARPILL(514, 68, 'Not', 'sl', 100)}
${[['Days to merge', 400, 218, '5.5', '3'], ['Review rounds', 400, 267, '3', '2'], ['Lines changed', 400, 311, '180', '140'], ['Fixed in 7 days', 329, 400, '70%', '85%']].map(([n, a, b, va, vb], i) => `${R(32, 124 + i * 80, 896, 72, { rx: 14 })}${T(56, 168 + i * 80, n, { size: 26, w: 700 })}<rect x="300" y="${132 + i * 80}" width="${a}" height="24" rx="8" fill="var(--t-bl-bg)" stroke="var(--t-bl)" stroke-width="1.5"/>${T(300 + a + 12, 152 + i * 80, va, { size: 24, w: 600 })}<rect x="300" y="${162 + i * 80}" width="${b}" height="24" rx="8" fill="var(--t-sl-bg)" stroke="var(--t-sl)" stroke-width="1.5"/>${T(300 + b + 12, 182 + i * 80, vb, { size: 24, w: 600, fill: 'var(--text-2)' })}`).join('')}
${R(32, 452, 896, 62, { rx: 14, stroke: 'var(--t-am)', fill: 'var(--t-am-bg)', sw: 2 })}${T(480, 492, 'Not proof that AI is the cause', { size: 28, w: 700, anchor: 'middle' })}`);

// Upload Audit: a summary strip, the six problem checks with their built-in counts, and a bar for each of 24 days (a dashed stub where nothing was uploaded).
const UPILL = (x, y, s, col, w) => { const [bg, fg] = COL[col]; return `<g class="pill"><rect x="${x}" y="${y}" width="${w}" height="40" rx="20" fill="${bg}" stroke="${fg}" stroke-opacity=".55" stroke-width="1.5"/>${T(x + w / 2, y + 28, s, { size: 24, w: 600, fill: fg, anchor: 'middle' })}</g>`; };
const UA_DAYS = [30, 46, 38, 54, 62, 42, 50, 58, 34, 48, 0, 56, 44, 52, 40, 60, 36, 0, 46, 54, 42, 50, 0, 58];
ART['Upload Audit'] = () => win('upload-audit · 68 working days', `
${R(32, 64, 896, 64, { rx: 14 })}${T(56, 106, '20 problems in 6 checks', { size: 28, w: 700 })}${UPILL(708, 76, 'Read only', 'sl', 200)}
${[['Upload Gaps', 3], ['Late Entries', 5], ['Duplicate Lines', 4], ['Cost Drift', 2], ['Closed Order Charges', 4], ['Row Count Mismatch', 2]].map(([n, c], i) => `${R(32 + (i % 2) * 456, 144 + Math.floor(i / 2) * 84, 440, 72, { rx: 12 })}${T(56 + (i % 2) * 456, 190 + Math.floor(i / 2) * 84, n, { size: 26, w: 600 })}${T(448 + (i % 2) * 456, 192 + Math.floor(i / 2) * 84, String(c), { size: 32, w: 700, fill: 'var(--t-rd)', anchor: 'end' })}`).join('')}
${T(32, 424, 'Uploads per day', { size: 24, fill: 'var(--text-3)' })}${T(928, 424, '3 days with no upload', { size: 24, w: 600, fill: 'var(--t-rd)', anchor: 'end' })}
${UA_DAYS.map((h, i) => (h ? `<rect x="${32 + i * 37}" y="${512 - h}" width="26" height="${h}" rx="5" fill="var(--t-bl-bg)" stroke="var(--t-bl)" stroke-width="1.5"/>` : `<rect x="${32 + i * 37}" y="${496}" width="26" height="16" rx="5" fill="none" stroke="var(--t-rd)" stroke-width="2" stroke-dasharray="5 4"/>`)).join('')}`);

// Rollout Gate: the error-spike scenario as a staircase of four stages (5, 25, 50, 100 percent). The first passes, the second rolls back, the last two are not reached (dashed).
const RG_STAGES = [['5%', 'Continue', 110, 'em'], ['25%', 'Rollback', 160, 'rd'], ['50%', 'Not reached', 210, null], ['100%', 'Not reached', 260, null]];
// The stage that rolled back keeps a heavy outline; the two never reached are dashed, faint and grey, and say so in words.
ART['Rollout Gate'] = () => win('rollout-gate · 4 stages', `
${R(32, 64, 896, 64, { rx: 14 })}${T(56, 106, 'Error spike at 25%', { size: 28, w: 700 })}${UPILL(708, 76, 'Rolled back', 'rd', 200)}
${T(32, 176, '6 built-in scenarios, 4 gates', { size: 26, fill: 'var(--text-2)' })}
${RG_STAGES.map(([p, d, h, col], i) => `<g${col ? '' : ' opacity=".55"'}><rect x="${32 + i * 228}" y="${460 - h}" width="212" height="${h}" rx="14" fill="${col ? `var(--t-${col}-bg)` : 'none'}" stroke="${col ? `var(--t-${col})` : 'var(--t-line2)'}" stroke-width="${col === 'rd' ? 3 : col ? 2 : 1.5}"${col ? '' : ' stroke-dasharray="7 6"'}/>${T(52 + i * 228, 506 - h, p, { size: 32, w: col ? 700 : 500, fill: col ? 'var(--text)' : 'var(--text-3)' })}${T(52 + i * 228, 548 - h, d, { size: 24, w: col ? 600 : 400, fill: col ? `var(--t-${col})` : 'var(--text-3)' })}</g>`).join('')}
${T(32, 504, 'New version back to 0% of traffic', { size: 26, w: 600, fill: 'var(--t-rd)' })}`);

// AP Controls: 29 invoice lines in three segments (matched, partial, exception), the vendors held and the payments to them, and a dot for each of 12 vendors (a tick for clear, a cross for held).
const AP_HELD = [5, 6, 7, 8, 9, 10];
ART['AP Controls'] = () => win('ap-controls · 29 lines', `
${R(32, 64, 896, 64, { rx: 14 })}${T(56, 106, '16 built-in problems found', { size: 28, w: 700 })}${UPILL(708, 76, 'Read only', 'sl', 200)}
${[[32, 607, 'em', '20'], [647, 61, 'am', '2'], [716, 212, 'rd', '7']].map(([x, w, c, n]) => `<rect x="${x}" y="148" width="${w}" height="52" rx="12" fill="var(--t-${c}-bg)" stroke="var(--t-${c})" stroke-width="2"/>${T(x + w / 2, 184, n, { size: 28, w: 700, fill: `var(--t-${c})`, anchor: 'middle' })}`).join('')}
${T(32, 238, '20 matched', { size: 24, w: 600, fill: 'var(--t-em)' })}${T(647, 238, '2 partial', { size: 24, w: 600, fill: 'var(--t-am)' })}${T(928, 238, '7 exceptions', { size: 24, w: 600, fill: 'var(--t-rd)', anchor: 'end' })}${T(32, 268, 'of 29 invoice lines', { size: 22, fill: 'var(--text-3)' })}
${R(32, 288, 440, 84, { rx: 14 })}${T(56, 340, 'Vendors held', { size: 26, w: 600 })}${T(448, 342, '6 of 12', { size: 36, w: 700, fill: 'var(--t-rd)', anchor: 'end' })}
${R(488, 288, 440, 84, { rx: 14 })}${T(512, 340, 'Held payments', { size: 26, w: 600 })}${T(904, 342, '1', { size: 36, w: 700, fill: 'var(--t-rd)', anchor: 'end' })}
${T(32, 424, 'The 12 vendors', { size: 24, fill: 'var(--text-3)' })}${T(928, 424, '6 held, 6 clear', { size: 24, w: 600, fill: 'var(--t-rd)', anchor: 'end' })}
${Array.from({ length: 12 }, (_, i) => { const cx = Math.round(54 + i * 77.45); return AP_HELD.includes(i) ? `<circle cx="${cx}" cy="480" r="22" fill="var(--t-rd-bg)" stroke="var(--t-rd)" stroke-width="2"/><path d="M${cx - 8} 472l16 16M${cx + 8} 472l-16 16" fill="none" stroke="var(--t-rd)" stroke-width="3" stroke-linecap="round"/>` : TICK(cx, 480, 'var(--t-em)', 22); }).join('')}`);

// Schema Docs: a table with its sample rows (the private columns show ***), the lint count and the stale-copy count beside it, and the size of the database along the bottom.
const SD_ROWS = [['id', '1042', 0], ['email', '***', 1], ['postal_code', '***', 1], ['city', 'Toronto', 0]];
ART['Schema Docs'] = () => win('schema-docs · 12 tables', `
${R(32, 64, 896, 64, { rx: 14 })}${T(56, 106, 'Spokeline Cycle Works', { size: 28, w: 700 })}${UPILL(708, 76, 'Read only', 'sl', 200)}
${R(32, 148, 440, 300, { rx: 14 })}${T(56, 198, 'customers', { size: 28, w: 700, mono: true })}
${SD_ROWS.map(([c, v, m], i) => `${R(56, 218 + i * 56, 392, 46, { rx: 10, fill: m ? 'var(--t-sl-bg)' : 'none', stroke: m ? 'var(--t-sl)' : 'var(--t-line)' })}${T(72, 249 + i * 56, c, { size: 24, fill: 'var(--text-2)' })}${T(432, 249 + i * 56, v, { size: 24, w: m ? 700 : 400, fill: m ? 'var(--t-sl)' : 'var(--text)', anchor: 'end' })}`).join('')}
${R(488, 148, 440, 140, { rx: 14 })}${T(512, 198, 'Lint findings', { size: 26, w: 600 })}${T(904, 202, '11', { size: 44, w: 700, fill: 'var(--t-rd)', anchor: 'end' })}${T(512, 256, '7 of 7 rules fire', { size: 24, fill: 'var(--text-3)' })}
${R(488, 308, 440, 140, { rx: 14, stroke: 'var(--t-am)', fill: 'var(--t-am-bg)', sw: 2 })}${T(512, 358, 'Stale copy', { size: 26, w: 600 })}${T(904, 362, '5', { size: 44, w: 700, fill: 'var(--t-am)', anchor: 'end' })}${T(512, 416, 'differences named', { size: 24, fill: 'var(--text-2)' })}
${T(32, 496, '12 tables, 1 view, 55 columns', { size: 26, w: 600, fill: 'var(--text-2)' })}${T(928, 496, '51 of 55 described', { size: 24, fill: 'var(--text-3)', anchor: 'end' })}`);

// Enablement Trackers: three tracker rows (onboarding with a progress bar, the close with a chain of tasks ending at the sign-off, the health check with its flag) under a 16-problem summary.
ART['Enablement Trackers'] = () => win('enablement-trackers · 3 trackers', `
${R(32, 64, 896, 64, { rx: 14 })}${T(56, 106, '16 problems in 3 trackers', { size: 28, w: 700 })}${UPILL(708, 76, 'Read only', 'sl', 200)}
${R(32, 148, 896, 100, { rx: 14 })}${T(56, 196, 'Onboarding', { size: 30, w: 700 })}${T(56, 232, '7 people, 8 findings', { size: 24, fill: 'var(--text-2)' })}<rect x="520" y="178" width="380" height="26" rx="13" fill="none" stroke="var(--t-line)" stroke-width="1.5"/><rect x="520" y="178" width="129" height="26" rx="13" fill="var(--t-bl-bg)" stroke="var(--t-bl)" stroke-width="1.5"/>${T(520, 234, '34% of steps done', { size: 24, fill: 'var(--text-3)' })}
${R(32, 264, 896, 100, { rx: 14 })}${T(56, 312, 'Month-end close', { size: 30, w: 700 })}${T(56, 348, 'Sign-off held by 12 tasks', { size: 24, fill: 'var(--text-2)' })}<path d="M538 306h292" stroke="var(--t-line)" stroke-width="3" fill="none"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${538 + i * 73}" cy="306" r="17" fill="var(--t-am-bg)" stroke="var(--t-am)" stroke-width="2"/>`).join('')}<circle cx="904" cy="306" r="17" fill="var(--t-rd-bg)" stroke="var(--t-rd)" stroke-width="2" stroke-dasharray="5 4"/>
${R(32, 380, 896, 100, { rx: 14, stroke: 'var(--t-rd)', fill: 'var(--t-rd-bg)', sw: 2 })}${T(56, 428, 'Health check', { size: 30, w: 700 })}${T(56, 464, '8 of 16 points, 3 no answers', { size: 24, fill: 'var(--text-2)' })}${UPILL(716, 408, 'Flagged', 'rd', 180)}`);

// Support Knowledge Base Starter: a search box holding an error code, the one article it finds, and three of the checks that keep the articles in shape.
ART['Support Knowledge Base Starter'] = () => win('knowledge-base · 8 articles', `
${R(32, 64, 896, 72, { rx: 36 })}<circle cx="84" cy="98" r="15" fill="none" stroke="var(--text-3)" stroke-width="3"/><path d="M95 109l14 14" stroke="var(--text-3)" stroke-width="3" fill="none" stroke-linecap="round"/>${T(132, 112, 'E-1002', { size: 30, w: 600, mono: true })}
${R(32, 156, 896, 144, { rx: 14, stroke: 'var(--t-em)', fill: 'var(--t-em-bg)', sw: 2 })}${T(56, 206, 'Locked Out After Too Many Tries', { size: 30, w: 700 })}${T(56, 246, 'Sign-in · kb-102-account-locked', { size: 24, fill: 'var(--text-3)' })}${T(56, 284, 'The account is locked for 15 minutes', { size: 24, fill: 'var(--text-2)' })}
${['Every article has its 5 parts', 'Every error leads to an article', 'No review is over 90 days old'].map((l, i) => `${TICK(60, 344 + i * 62)}${T(100, 354 + i * 62, l, { size: 26, fill: 'var(--text-2)' })}`).join('')}${UPILL(688, 476, '9 built-in caught', 'em', 240)}`);

// Alert Enrichment: an alert strip on top, the customer and recent tickets side by side, and the first step along the bottom.
ART['Alert Enrichment'] = () => win('alert-enrichment · 1 alert', `
${R(32, 64, 896, 76, { rx: 14 })}${PILL(52, 83, 'Critical', 'rd', 120)}${T(196, 112, 'Export job failing for acct 1042', { size: 28, w: 600 })}
${R(32, 160, 436, 240, { rx: 14 })}${T(56, 212, 'Northwind Dental', { size: 30, w: 700 })}${PILL(56, 244, 'Business', 'am', 130)}${PILL(204, 244, 'Reply in 1 h', 'bl', 170)}
${R(492, 160, 436, 240, { rx: 14 })}${T(516, 204, 'Recent tickets', { size: 26, w: 700 })}${T(516, 262, 'T-501 Export to PDF fails', { size: 22, fill: 'var(--text-2)' })}${PILL(780, 238, 'Related', 'am', 128, 34)}${T(516, 330, 'T-488 Reminder late', { size: 22, fill: 'var(--text-3)' })}
${R(32, 420, 896, 92, { rx: 14, stroke: 'var(--t-em)', fill: 'var(--t-em-bg)', sw: 2.5 })}${T(60, 478, 'First step: link to T-501', { size: 30, w: 700 })}`);

// Repeated Claim Finder: two pages on the left, one drifted claim on the right.
ART['Repeated Claim Finder'] = () => win('claim-finder · 2 pages', `
${[['Sign-in guide', 'Reset links work'], ['Account FAQ', 'Reset links work']].map(([n, l], i) => `${R(32, 72 + i * 232, 300, 208, { rx: 14 })}${T(56, 124 + i * 232, n, { size: 28, w: 700 })}${T(56, 176 + i * 232, l, { size: 22, fill: 'var(--text-2)' })}`).join('')}
${R(500, 72, 428, 440, { rx: 14, stroke: 'var(--t-am)', fill: 'var(--t-am-bg)', sw: 2.5 })}${PILL(524, 96, 'Drifted', 'am', 130)}${T(524, 200, 'Reset links stop working', { size: 30, w: 700 })}${T(524, 250, 'Sign-in guide adds: after 24 hours', { size: 22, fill: 'var(--text-3)' })}${PILL(524, 440, 'Found', 'em', 110)}
${'<path d="M332 176h140M332 408h140" stroke="var(--t-line)" stroke-width="3" stroke-dasharray="6 6" fill="none"/>'}`);

// 2. Live CI Dashboard: three figures and the runs on main, from content/ci-numbers.json.
ART['Live CI Dashboard'] = () => {
  const { trend, medianMinutes: med, runs, passPct, flakyJobs, asOf } = CI;
  const [, mo, da] = asOf.split('-').map(Number);
  const top = Math.max(6, Math.ceil(Math.max(...trend.map((r) => r.min), med * 2)));
  const X0 = 72, X1 = 888, Y0 = 268, Y1 = 452;
  const px = (i) => num(X0 + (i * (X1 - X0)) / (trend.length - 1));
  const py = (v) => num(Y1 - (v / top) * (Y1 - Y0));
  const slow = trend.reduce((a, r) => (r.min > a.min ? r : a), trend[0]);
  const spike = slow.min >= med * 2 ? slow : null;
  const bad = trend.filter((r) => !r.ok);
  const at = (r) => trend.indexOf(r);
  const clampX = (x) => Math.min(Math.max(x, 190), 780);
  const stats = [[`${passPct}%`, 'Runs green', passPct >= 95 ? 'var(--t-em)' : 'var(--t-am)'], [`${med} min`, 'Median run', 'var(--t-line)'], [String(flakyJobs), 'Flaky jobs', flakyJobs === 0 ? 'var(--t-em)' : 'var(--t-am)']];
  return win(`ci dashboard · updated ${MONTHS[mo - 1]} ${da}`, `
${stats.map(([v, l, c], i) => `${R(32 + i * 304, 72, 288, 124, { rx: 14, stroke: c })}${T(56 + i * 304, 138, v, { size: 56, w: 700 })}${T(56 + i * 304, 176, l, { size: 22, fill: 'var(--text-2)' })}`).join('')}
${R(32, 216, 896, 296, { rx: 14 })}
<line x1="${X0}" x2="${X1}" y1="${py(med)}" y2="${py(med)}" stroke="var(--text-3)" stroke-width="1.5" stroke-dasharray="8 7"/>${T(X1, py(med) + 26, `${med} min median`, { size: 22, fill: 'var(--text-3)', anchor: 'end' })}
<polyline points="${trend.map((r, i) => `${px(i)},${py(r.min)}`).join(' ')}" fill="none" stroke="var(--t-bl)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
${spike ? `<circle cx="${px(at(spike))}" cy="${py(spike.min)}" r="11" fill="none" stroke="var(--t-am)" stroke-width="3.5"/>${T(clampX(px(at(spike))), py(spike.min) - 22, `#${spike.n} · ${spike.min} min · ${num(spike.min / med)}× median`, { size: 21, w: 600, fill: 'var(--t-am)', anchor: 'middle' })}` : ''}
${bad.map((r) => `<circle cx="${px(at(r))}" cy="${py(r.min)}" r="11" fill="var(--t-rd-bg)" stroke="var(--t-rd)" stroke-width="3.5"/>${T(clampX(px(at(r))), (py(r.min) + 44 > 470 ? py(r.min) - 24 : py(r.min) + 44), `#${r.n} ${r.event} run failed`, { size: 21, w: 600, fill: 'var(--t-rd)', anchor: 'middle' })}`).join('')}
${T(X0, 496, `#${trend[0].n}`, { size: 22, fill: 'var(--text-3)' })}${T(56, 246, `last ${runs} runs on main`, { size: 22, fill: 'var(--text-3)' })}${T(X1, 496, `#${trend[trend.length - 1].n}`, { size: 22, fill: 'var(--text-3)', anchor: 'end' })}`);
};

// 3. Program Management Pages: three documents checked.
ART['Program Management Pages'] = () => win('docs/program-management', `
${R(32, 72, 896, 52, { fill: 'var(--t-bar)', rx: 12 })}${T(60, 106, '3 documents', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(500, 106, 'Check', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(900, 106, 'Result', { size: 22, w: 600, fill: 'var(--text-2)', anchor: 'end' })}
${[['Statement of work', 'Scope', 'sl'], ['Document review', 'Redlines', 'bl'], ['Feedback themes', 'Themes', 'am']].map(([n, tag, c], i) => `${R(32, 140 + i * 96, 896, 84, { rx: 12 })}${T(60, 192 + i * 96, n, { size: 30, w: 600 })}${PILL(500, 163 + i * 96, tag, c, 150)}${PILL(740, 163 + i * 96, 'checked ✓', 'em', 164)}`).join('')}
${T(32, 484, 'Built-in problems, then found', { size: 22, fill: 'var(--text-3)' })}${PILL(694, 458, '5 of 5 caught', 'em', 234, 44)}`);

// 4. One Change, Three Readers: one note, three views.
ART['One Change, Three Readers'] = () => win('reminder-snooze.md', `
${R(32, 72, 300, 440, { rx: 14 })}${PILL(56, 96, '1 raw note', 'sl', 150)}${['Snooze up to 3 times', 'Time zone from profile', 'Email and in-app', 'Known limit: 3'].map((l, i) => T(56, 196 + i * 62, '• ' + l, { size: 22, fill: 'var(--text-2)' })).join('')}
${[['Customer', 'Steps', 'Numbered steps to follow', 'bl'], ['Support agent', 'Checks', 'A checklist to run', 'am'], ['Manager', 'Summary', 'What changed, and why', 'em']].map(([who, cue, ex, c], i) => `<path d="M332 292 C 362 292, 362 ${136 + i * 152}, 392 ${136 + i * 152}" fill="none" stroke="var(--t-line2)" stroke-width="2"/><circle cx="392" cy="${136 + i * 152}" r="6" fill="var(--t-sl)"/>${R(404, 72 + i * 152, 524, 128, { rx: 14 })}${T(432, 126 + i * 152, who, { size: 32, w: 700 })}${T(432, 168 + i * 152, ex, { size: 22, fill: 'var(--text-3)' })}${PILL(768, 90 + i * 152, cue, c, 136)}`).join('')}`);

// 5. QA Automation Onboarding: ten days, two weeks.
ART['QA Automation Onboarding'] = () => {
  const KEY = { 3: 'Copilot', 7: 'Playwright' };
  return win('course outline · Day 1–10', [0, 1].map((w) => `${T(32, 100 + w * 214, 'WEEK ' + (w + 1), { size: 21, w: 700, fill: 'var(--text-3)' })}${[0, 1, 2, 3, 4].map((k) => {
    const d = w * 5 + k + 1, x = 32 + k * 182, y = 116 + w * 214, key = KEY[d];
    return `${R(x, y, 166, 150, { rx: 14, stroke: key ? 'var(--t-bl)' : 'var(--t-line)', fill: key ? 'var(--t-bl-bg)' : 'none' })}${T(x + 22, y + 64, `Day ${d}`, { size: 32, w: 700 })}${key ? T(x + 22, y + 112, key, { size: 24, w: 600, fill: 'var(--t-bl)' }) : ''}`;
  }).join('')}`).join(''));
};

// 6. Triage Simulator: a question, two answers, one line of feedback.
ART['Triage Simulator'] = () => win('triage practice · scenario 1 of 3', `
${R(32, 72, 896, 136, { rx: 14 })}${PILL(56, 92, 'Scenario 1 of 3', 'sl', 214)}${T(296, 120, 'Next step?', { size: 34, w: 700 })}${T(56, 180, 'A customer reports a bug with no steps.', { size: 26, fill: 'var(--text-2)' })}
${R(32, 228, 436, 108, { fill: 'var(--t-em-bg)', stroke: 'var(--t-em)', rx: 14, sw: 2 })}${TICK(82, 282)}${T(118, 292, 'Ask for the steps', { size: 30, w: 700, fill: 'var(--t-em)' })}
${R(492, 228, 436, 108, { stroke: 'var(--t-line2)', rx: 14, sw: 2 })}${T(528, 292, 'Close the ticket', { size: 30, fill: 'var(--text-2)' })}
${R(32, 360, 896, 152, { rx: 14 })}${PILL(56, 384, '✓ Right', 'em', 130)}${T(56, 466, 'Now you can reproduce it.', { size: 30 })}${T(904, 494, 'Next scenario →', { size: 22, w: 600, fill: 'var(--t-bl)', anchor: 'end' })}`);

// 7. Automation Platform: a short test and its result.
ART['Automation Platform'] = () => win('login.spec.ts', `
${R(32, 72, 584, 440, { fill: 'var(--page)', rx: 14 })}${["test('sign in', async ({ page }) => {", "  await page.goto('/login');", "  await expect(page).toHaveURL('/');", '});'].map((l, i) => `${T(56, 130 + i * 56, String(i + 1), { size: 22, fill: 'var(--text-3)', mono: true })}${T(96, 130 + i * 56, l, { size: 22, mono: true, fill: i === 2 ? 'var(--t-em)' : 'var(--text)' })}`).join('')}
${R(640, 72, 288, 440, { rx: 14 })}${T(668, 120, 'Result', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(668, 196, '✓ 1 passed', { size: 40, w: 700, fill: 'var(--t-em)' })}${T(668, 256, 'npx playwright test', { size: 22, mono: true, fill: 'var(--text-2)' })}${T(668, 314, '0 failed · 0 flaky', { size: 22, fill: 'var(--text-2)' })}<path d="M652 372H916" stroke="var(--t-line)" stroke-width="1.5"/>${T(668, 416, 'Same run on every push', { size: 22, fill: 'var(--text-2)' })}${PILL(668, 440, `${CI.packages} packages in CI`, 'bl', 240)}`);

// 8. Success Enablement Playbook: the four most recently reviewed guides, read from the guide files so the picture cannot go stale.
const PLAYBOOK_DIR = new URL('../content/enablement/playbook/', import.meta.url);
const guideFiles = (dir = PLAYBOOK_DIR) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? guideFiles(new URL(e.name + '/', dir)) : e.name.endsWith('.md') ? [new URL(e.name, dir)] : []));
export const PLAYBOOK_GUIDES = guideFiles().map((f) => {
  const text = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  const fm = (text.match(/^---\n([\s\S]*?)\n---\n/) || [])[1];
  if (!fm) throw new Error(`${f.pathname}: a guide needs front matter (owner, last_reviewed, applies_to)`);
  const get = (k) => (fm.match(new RegExp('^' + k + ': (.+)$', 'm')) || [])[1];
  for (const k of ['owner', 'last_reviewed', 'applies_to']) if (!get(k)) throw new Error(`${f.pathname}: missing ${k}`);
  return { title: get('tile') || text.match(/^# (.+)$/m)[1], owner: get('owner'), reviewed: get('last_reviewed'), area: f.pathname.split('/').slice(-2)[0].replace(/-/g, ' '), version: get('applies_to').replace('Tasklane ', '') };
});
const NEWEST = [...PLAYBOOK_GUIDES].sort((a, b) => b.reviewed.localeCompare(a.reviewed) || a.title.localeCompare(b.title)).slice(0, 4);
// Title Case words after the first become lower case; acronyms and names such as SSO stay as written.
const SENTENCE = (t) => t.replace(/\b([A-Z])([a-z]+)\b/g, (m, a, b, i) => (i === 0 ? m : a.toLowerCase() + b));
// Owner as initials plus a short name ("I. Rizvi"), and the review date as "27 Dec", so the cells stay narrow and the rows read apart.
const initials = (n) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
const short = (n) => { const w = n.split(/\s+/); return w.length > 1 ? `${w[0][0]}. ${w[w.length - 1]}` : n; };
const compactDate = (d) => { const [, m, day] = d.split('-').map(Number); return `${day} ${MONTHS[m - 1]}`; };
ART['Success Enablement Playbook'] = () => win(`playbook/ · ${PLAYBOOK_GUIDES.length} guides`, `
${R(32, 72, 896, 52, { fill: 'var(--t-bar)', rx: 12 })}${T(60, 106, 'Newest guides', { size: 21, w: 600, fill: 'var(--text-2)' })}${T(500, 106, 'Owner', { size: 21, w: 600, fill: 'var(--text-2)' })}${T(680, 106, 'Last reviewed', { size: 21, w: 600, fill: 'var(--text-2)' })}${T(902, 106, 'Version', { size: 21, w: 600, fill: 'var(--text-2)', anchor: 'end' })}
${NEWEST.map((g, i) => `${R(32, 136 + i * 74, 896, 66, { rx: 11 })}${T(60, 162 + i * 74, SENTENCE(g.title), { size: 24, w: 600 })}${T(60, 195 + i * 74, g.area[0].toUpperCase() + g.area.slice(1), { size: 22, fill: 'var(--text-3)' })}<circle cx="520" cy="${169 + i * 74}" r="19" fill="var(--t-bl-bg)" stroke="var(--t-bl)" stroke-width="1.5"/>${T(520, 176 + i * 74, initials(g.owner), { size: 22, w: 700, fill: 'var(--t-bl)', anchor: 'middle' })}${T(552, 177 + i * 74, short(g.owner), { size: 22, fill: 'var(--text-2)' })}${T(680, 177 + i * 74, compactDate(g.reviewed), { size: 22, mono: true, fill: 'var(--text-2)' })}${PILL(822, 150 + i * 74, g.version, 'sl', 90)}`).join('')}
${R(32, 442, 896, 70, { fill: 'var(--t-em-bg)', stroke: 'var(--t-em)', rx: 12 })}${T(480, 487, 'Owner approves every change', { size: 26, w: 600, fill: 'var(--t-em)', anchor: 'middle' })}`);


// Workbench (Projects): the sidebar of tools with Release Gate lit, and its NO-GO verdict with three checks.
const WB_SIDE = ['Triage', 'Gate', 'Test Plan', 'Escalation'];
ART['Workbench'] = () => win('workbench · 17 local tools', `
${R(32, 72, 250, 440, { fill: 'var(--page)', rx: 14 })}${T(56, 116, 'TOOLS (17)', { size: 22, w: 700, fill: 'var(--text-3)' })}
${WB_SIDE.map((n, i) => (i === 1 ? R(44, 140 + i * 62, 226, 48, { fill: 'var(--t-rd-bg)', stroke: 'var(--t-rd)', rx: 10 }) : '') + T(64, 172 + i * 62, n, { size: 26, w: i === 1 ? 700 : 400, fill: i === 1 ? 'var(--t-rd)' : 'var(--text-2)' })).join('')}${T(64, 172 + 4 * 62, '+ 13 more', { size: 24, fill: 'var(--text-3)' })}
${R(300, 72, 628, 440, { rx: 14 })}${T(326, 122, 'Release Gate', { size: 34, w: 700 })}${T(326, 154, 'Can this release ship, and why not?', { size: 22, fill: 'var(--text-2)' })}
${R(326, 176, 576, 84, { fill: 'var(--t-rd-bg)', stroke: 'var(--t-rd)', rx: 12 })}${T(352, 236, 'NO-GO', { size: 52, w: 800, fill: 'var(--t-rd)' })}${T(878, 232, '2.4.0', { size: 26, fill: 'var(--text-2)', mono: true, anchor: 'end' })}
${[['Smoke tests', 'Pass', 'em'], ['API contract', 'Fail', 'rd'], ['Performance', 'Pass', 'em']].map(([n, r, c], i) => T(326, 316 + i * 56, n, { size: 26, w: 600 }) + PILL(780, 288 + i * 56, r, c, 122, 38)).join('')}
${T(326, 476, 'Blocking: API contract failed', { size: 24, fill: 'var(--t-rd)' })}`);

// Pocket Fleet (Projects): three scan results in words, each with its answer pill.
const PF_ROWS = [['1989 Toyota Corolla', 'Silver · Loose', 'New', 'em'], ['1967 Chevrolet Camaro', 'Blue · Carded', 'Duplicate x2', 'rd'], ['Twin Mill', 'Orange · Carded', 'Wishlist', 'am']];
ART['Pocket Fleet'] = () => win('pocket-fleet', `
${R(32, 60, 896, 52, { rx: 26, fill: 'var(--page)' })}<path d="M58 78v-6h6M80 72h6v6M86 94v6h-6M64 100h-6v-6M62 86h20" fill="none" stroke="var(--text-2)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${T(104, 94, 'QR · Barcode · Card text', { size: 24, fill: 'var(--text-2)' })}${T(904, 94, '3 scanned', { size: 22, fill: 'var(--text-3)', anchor: 'end' })}
${PF_ROWS.map(([n, d, a, c], i) => R(32, 126 + i * 126, 896, 114, { rx: 14 }) + T(60, 174 + i * 126, n, { size: 30, w: 700 }) + T(60, 212 + i * 126, d, { size: 24, fill: 'var(--text-2)' }) + PILL(690, 163 + i * 126, a, c, 218, 40)).join('')}`);

// 9. Release to Knowledge Base: a merged PR with its changed lines on the left, the review task it creates on the right.
ART['Release-to-Knowledge-Base Workflow'] = () => win('release-to-kb · sample change', R(32, 72, 436, 336, { rx: 14 }) + PILL(56, 94, 'Merged PR', 'sl', 168) + PILL(236, 94, 'docs', 'bl', 100) + T(56, 184, 'Add totals row to export', { size: 26, w: 700 }) +
  R(56, 208, 388, 156, { fill: 'var(--page)', rx: 10 }) + T(72, 252, '- Export all rows', { size: 24, mono: true, fill: 'var(--t-rd)' }) + T(72, 296, '+ Export rows and totals', { size: 24, mono: true, fill: 'var(--t-em)' }) + T(72, 340, 'guide changes with it', { size: 22, fill: 'var(--text-3)' }) +
  '<path d="M468 240h72m-14-14l14 14-14 14" fill="none" stroke="var(--text-3)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
  R(548, 72, 380, 336, { rx: 14, stroke: 'var(--t-am)' }) + T(572, 122, 'Review task created', { size: 26, w: 700 }) +
  R(572, 150, 332, 72, { fill: 'var(--page)', rx: 10 }) + R(592, 170, 32, 32, { rx: 7, stroke: 'var(--text-3)', sw: 2 }) + T(640, 195, 'Check the export guide', { size: 22 }) +
  T(572, 276, 'Owner', { size: 22, fill: 'var(--text-3)' }) + PILL(572, 292, 'Guide owner', 'am', 196) + T(572, 372, 'Due with the release', { size: 22, fill: 'var(--text-2)' }) +
  R(262, 436, 436, 76, { stroke: 'var(--text-2)', rx: 38, sw: 2 }) + TICK(316, 474) + T(362, 484, 'Owner notified', { size: 30, w: 700 }));

// Free DevOps Toolchain: nine steps as a staircase (Linux up to GitOps) with the tenth, the cloud lab, dashed because it is only planned.
ART['Free DevOps Toolchain'] = () => win('devops-roadmap · learning order', `
${T(32, 116, 'Linux', { size: 26, w: 700 })}${T(928, 116, 'GitOps', { size: 26, w: 700, anchor: 'end' })}
${Array.from({ length: 10 }, (_, i) => { const h = 60 + i * 26, x = 32 + i * 90, built = i < 9; return `<rect x="${x}" y="${470 - h}" width="82" height="${h}" rx="12" fill="${built ? 'var(--t-em-bg)' : 'none'}" stroke="${built ? 'var(--t-em)' : 'var(--t-line)'}" stroke-width="${built ? 2 : 1.5}"${built ? '' : ' stroke-dasharray="7 6"'}/>${T(x + 41, 470 - h + 40, String(i + 1), { size: 28, w: 700, fill: built ? 'var(--t-em)' : 'var(--text-3)', anchor: 'middle' })}`; }).join('')}
${T(32, 508, `${DEVOPS.built} packages built, ${DEVOPS.total.toLocaleString('en-US')} checks`, { size: 24, w: 600, fill: 'var(--text-2)' })}${T(928, 508, 'Step 10 planned', { size: 24, w: 600, fill: 'var(--text-3)', anchor: 'end' })}`);

// Data Analysis Portfolio: eight projects, each with one proof figure and a pill that says whether its data is mock, generated or public. The card title and result line above the picture already say 8 projects and the test count, so the picture repeats neither. The A/B row keeps its small-change cue; the retention row shows no figure.
const DA_ROWS = [['Retail Sales', '41 unbalanced orders, then 0', 'Mock', 'sl'], ['Funnel', '10.90% view to purchase', 'Mock', 'sl'], ['A/B Test', '-0.83 points, p = 0.0013, small change', 'Generated', 'em'], ['Retention', 'Monthly repeat buyers', 'Public', 'bl'], ['Exec Dashboard', '28 of 28 figures match', 'Mock', 'sl'], ['Citi Bike', '49,217 trips, 89 stations', 'Public', 'bl'], ['NYC Taxi', 'DuckDB 10 to 17 times faster', 'Public', 'bl'], ['Feedback Themes', '20 of 20 built-in faults found', 'Mock', 'sl']];
ART['Data Analysis Portfolio'] = () => win('data-analysis-portfolio', `
${DA_ROWS.map(([n, proof, d, c], i) => `${R(32, 70 + i * 56, 896, 48, { rx: 11 })}${T(52, 102 + i * 56, n, { size: 24, w: 600 })}${T(268, 102 + i * 56, proof, { size: 22, fill: 'var(--text-2)' })}${PILL(782, 75 + i * 56, d, c, 128, 38)}`).join('')}`);

// Data Validation Suite (the Applecroft page): three groups of checks, each shown failing on the raw records and passing after the repair. 2 + 2 + 1 = the 5 built-in faults; the 10 rules are on the Applecroft page.
ART['Data Validation Suite'] = () => win('applecroft-checks · 10 rules', `
${R(32, 72, 896, 52, { fill: 'var(--t-bar)', rx: 12 })}${T(60, 106, '10 rules', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(500, 106, 'Before', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(900, 106, 'After', { size: 22, w: 600, fill: 'var(--text-2)', anchor: 'end' })}
${[['Schema & types', '2 failed'], ['Referential keys', '2 failed'], ['Date & null bounds', '1 failed']].map(([n, bad], i) => `${R(32, 140 + i * 96, 896, 84, { rx: 12 })}${T(60, 192 + i * 96, n, { size: 30, w: 600 })}${PILL(500, 163 + i * 96, bad, 'rd', 150)}${T(695, 193 + i * 96, '→', { size: 28, fill: 'var(--text-3)', anchor: 'middle' })}${PILL(740, 163 + i * 96, 'pass', 'em', 164)}`).join('')}
${T(32, 484, '5 built-in faults', { size: 22, fill: 'var(--text-3)' })}${T(670, 484, '5 role views · 5 SOPs', { size: 22, fill: 'var(--text-3)', anchor: 'end' })}${PILL(694, 458, '10/10 pass', 'em', 234, 44)}`);

// 10. Organizing Ideas: one stacked bar for the whole list (built, then the rest by size). Numbers come from ideas-numbers.json.
ART['Organizing Ideas'] = () => {
  const { done, active, small, medium, large, pct } = IDEAS, W = 896;
  const parts = [['Built', done, 'em'], ['S', small, 'bl'], ['M', medium, 'am'], ['L', large, 'rd']];
  let x = 32;
  const segs = parts.map(([, n, c], i) => { const w = i === 3 ? 32 + W - x : Math.round((n / active) * W); const r = '<rect class="seg" x="' + x + '" y="196" width="' + w + '" height="64" fill="' + COL[c][1] + '" fill-opacity="' + (i === 0 ? 0.85 : 0.55) + '"/>'; x += w; return r; });
  return win('ideas plan · backlog', T(32, 140, String(done), { size: 84, w: 800 }) + T(32 + String(done).length * 50 + 24, 140, 'of ' + active + ' ideas built', { size: 34, fill: 'var(--text-2)' }) +
    '<clipPath id="ideas-bar"><rect x="32" y="196" width="' + W + '" height="64" rx="14"/></clipPath><g clip-path="url(#ideas-bar)">' + segs.join('') + '</g>' + R(32, 196, W, 64, { rx: 14, stroke: 'var(--t-line2)', sw: 2 }) +
    parts.map(([k, n, c], i) => '<circle cx="' + (52 + i * 224) + '" cy="332" r="9" fill="' + COL[c][1] + '"/>' + T(74 + i * 224, 342, k + '  ' + n, { size: 30, w: 700 })).join('') +
    '<text x="32" y="414" font-size="32" font-weight="600" fill="var(--text-2)">' + done + ' built · ' + (active - done) + ' queued · <tspan font-weight="800" fill="var(--text)">' + pct + '% done</tspan></text>' + T(32, 470, 'Planning tracker: the queue is sorted small, medium, large', { size: 22, fill: 'var(--text-3)' }));
};

// 11. Testing Decisions: where the test time goes when it is chosen by risk.
ART['Testing Decisions'] = () => {
  const rows = [['Critical', 60, 'rd'], ['Medium', 30, 'am'], ['Low', 10, 'sl']], X = 190, TW = 360, ev = X + TW / 3;
  return win('test time', R(32, 72, 576, 440, { rx: 14 }) + T(56, 118, 'Share of test time', { size: 24, w: 600, fill: 'var(--text-2)' }) +
    '<line x1="' + ev + '" x2="' + ev + '" y1="148" y2="440" stroke="var(--text-3)" stroke-width="2" stroke-dasharray="7 6"/>' + T(ev, 468, 'even split', { size: 22, fill: 'var(--text-3)', anchor: 'middle' }) +
    rows.map(([n, v, c], i) => { const y = 170 + i * 104; return T(56, y + 36, n, { size: 28, w: 600 }) + '<rect x="' + X + '" y="' + y + '" width="' + TW + '" height="48" rx="10" fill="var(--t-bar)"/><rect x="' + X + '" y="' + y + '" width="' + Math.round((TW * v) / 100) + '" height="48" rx="10" fill="' + COL[c][1] + '"/>' + T(576, y + 36, v + '%', { size: 30, w: 700, anchor: 'end' }); }).join('') +
    R(632, 72, 296, 440, { fill: 'var(--t-em-bg)', stroke: 'var(--t-em)', rx: 16 }) + T(780, 232, '75%', { size: 112, w: 800, fill: 'var(--t-em)', anchor: 'middle' }) + T(780, 292, 'fewer live-site', { size: 28, fill: 'var(--text)', anchor: 'middle' }) + T(780, 328, 'runs', { size: 28, fill: 'var(--text)', anchor: 'middle' }) + PILL(682, 420, 'Critical first', 'em', 196));
};

// 12. Changes to Release Notes: a list of commits, and the one line a customer has to act on.
ART['Changes to Release Notes'] = () => {
  const L = ['fix: null check', 'chore: bump deps', 'feat: new export', 'refactor: auth'];
  return win('change-brief', R(32, 72, 396, 440, { rx: 14 }) + T(56, 124, 'Changelog', { size: 28, w: 700 }) +
    L.map((l, i) => (i === 2 ? R(48, 188 + i * 72 - 36, 364, 56, { fill: 'var(--t-am-bg)', stroke: 'var(--t-am)', rx: 10 }) : '') + T(64, 188 + i * 72, l, { size: 24, mono: true, fill: i === 2 ? 'var(--t-am)' : 'var(--text-2)' })).join('') +
    '<path d="M428 332C462 332 462 292 492 292" fill="none" stroke="var(--t-am)" stroke-width="3"/><path d="M480 280l14 12-14 12" fill="none" stroke="var(--t-am)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
    R(500, 72, 428, 440, { fill: 'var(--t-am-bg)', stroke: 'var(--t-am)', rx: 16, sw: 2 }) + T(528, 128, 'Customer action', { size: 28, w: 700, fill: 'var(--t-am)' }) + T(528, 230, 'Re-save your', { size: 40, w: 700 }) + T(528, 284, 'export templates', { size: 40, w: 700 }) + T(528, 350, 'Customers see this first', { size: 24, fill: 'var(--text-2)' }) + PILL(528, 426, 'Actions first', 'am', 190));
};

// 15. Lost Tones: old phones, each with a ringtone wave in amber.
ART['Lost Tones'] = () => win('lost-tones', [0, 1, 2, 3, 4].map((i) => {
  const x = 40 + i * 180, y = i % 2 ? 190 : 104, hs = [30, 62, 90, 54, 36];
  return R(x, y, 148, 252, { fill: 'var(--t-bar)', stroke: 'var(--t-line2)', rx: 22, sw: 2.5 }) + R(x + 14, y + 20, 120, 150, { fill: 'var(--t-am-bg)', stroke: 'var(--t-am)', rx: 10 }) +
    hs.map((h, k) => '<rect x="' + (x + 28 + k * 22) + '" y="' + (y + 95 - ((h + i * 8) % 80) / 2 - 6) + '" width="10" height="' + (((h + i * 8) % 80) + 12) + '" rx="5" fill="var(--t-am)"/>').join('') +
    '<circle cx="' + (x + 74) + '" cy="' + (y + 208) + '" r="16" fill="none" stroke="var(--t-line2)" stroke-width="2.5"/>' + (i % 2 ? '' : T(x + 74, y - 18, '♪', { size: 36, w: 700, fill: 'var(--t-am)', anchor: 'middle' }));
}).join('') + T(480, 506, '84 forgotten ringtones', { size: 30, w: 600, fill: 'var(--text)', anchor: 'middle' }));

// Windows Hum: the Toronto skyline at night with the CN Tower, each lit window humming one note. Always dark, in both themes.
ART['Windows Hum'] = () => {
  const cx = 500;
  const far = [[0, 340, 70], [66, 300, 60], [120, 360, 64], [190, 320, 56], [610, 330, 60], [676, 290, 70], [780, 340, 58], [860, 300, 100]];
  const near = [[24, 300, 100], [136, 232, 88], [236, 330, 78], [330, 318, 84], [420, 380, 46], [560, 290, 86], [654, 190, 100], [766, 262, 80], [854, 150, 90]];
  let lit = '', unlit = '';
  near.forEach(([x, y, w], bi) => { for (let r = 0; r < 7; r++) for (let c = 0; c < Math.floor((w - 14) / 28); c++) { const wy = y + 20 + r * 38; if (wy + 20 >= 454) continue; const d = 'M' + (x + 12 + c * 28) + ' ' + wy + 'h16v22h-16z'; if ((bi * 7 + r * 3 + c * 5) % 4 === 0) lit += d; else unlit += d; } });
  const tower = '<g class="tw rim"><path d="M' + (cx - 34) + ' 462C' + (cx - 16) + ' 410 ' + (cx - 10) + ' 330 ' + (cx - 8) + ' 226H' + (cx + 8) + 'C' + (cx + 10) + ' 330 ' + (cx + 16) + ' 410 ' + (cx + 34) + ' 462Z"/>' +
    '<path d="M' + (cx - 8) + ' 226L' + (cx - 50) + ' 206Q' + (cx - 58) + ' 197 ' + (cx - 46) + ' 192H' + (cx + 46) + 'Q' + (cx + 58) + ' 197 ' + (cx + 50) + ' 206L' + (cx + 8) + ' 226Z"/>' +
    '<rect x="' + (cx - 52) + '" y="178" width="104" height="15" rx="7.5"/><rect x="' + (cx - 36) + '" y="165" width="72" height="14" rx="7"/>' +
    '<path d="M' + (cx - 7) + ' 165L' + (cx - 5) + ' 118H' + (cx + 5) + 'L' + (cx + 7) + ' 165Z"/><rect x="' + (cx - 11) + '" y="102" width="22" height="17" rx="7"/>' +
    '<path d="M' + (cx - 4.5) + ' 102L' + (cx - 1.3) + ' 70H' + (cx + 1.3) + 'L' + (cx + 4.5) + ' 102Z"/></g>' +
    '<ellipse cx="' + cx + '" cy="186" rx="64" ry="22" fill="url(#hum-pod)"/>' +
    Array.from({ length: 11 }, (_, n) => '<rect x="' + (cx - 46 + n * 9) + '" y="183" width="5" height="4" rx="1" class="lit pw"/>').join('') +
    Array.from({ length: 7 }, (_, n) => '<rect x="' + (cx - 27 + n * 9) + '" y="170" width="5" height="3.5" rx="1" class="lit pw"/>').join('') +
    '<rect x="' + (cx - 2.4) + '" y="88" width="4.8" height="9" class="band"/><rect x="' + (cx - 1.9) + '" y="76" width="3.8" height="8" class="band"/>' +
    '<circle cx="' + cx + '" cy="68" r="28" fill="url(#hum-beacon)"/><circle cx="' + cx + '" cy="70" r="3.6" class="beacon"/>';
  const water = '<rect y="462" width="960" height="78" fill="url(#hum-water)"/>' + near.filter((_, n) => n % 2 === 0).map(([x], n) => '<rect x="' + (x + 14) + '" y="466" width="' + (n % 2 ? 8 : 12) + '" height="' + (28 + (n % 3) * 6) + '" rx="4" class="lit" opacity=".28"/>').join('') + '<rect x="' + (cx - 3) + '" y="466" width="6" height="40" rx="3" class="beacon" opacity=".3"/>';
  return win('hum-of-windows', '<defs><radialGradient id="hum-glow"><stop offset="0" stop-color="#fbbf24" stop-opacity=".3"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="hum-beacon"><stop offset="0" stop-color="#f87171" stop-opacity=".6"/><stop offset="1" stop-color="#f87171" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="hum-pod"><stop offset="0" stop-color="#fbbf24" stop-opacity=".35"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="hum-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121722"/><stop offset="1" stop-color="#0a0d13"/></linearGradient></defs>' +
    '<rect x="0" y="44" width="960" height="496" class="night"/><circle cx="150" cy="130" r="110" fill="url(#hum-glow)"/><circle cx="150" cy="130" r="30" class="moon"/>' +
    far.map(([x, y, w]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (470 - y) + '" class="far"/>').join('') +
    near.map(([x, y, w]) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (470 - y) + '" class="bld"/>').join('') +
    tower + '<path class="unlit w" d="' + unlit + '"/><path class="lit w" d="' + lit + '"/>' + water +
    T(480, 522, 'Toronto at night', { size: 24, w: 600, fill: 'var(--hum-text)', anchor: 'middle' }));
};

// Help Desk Home Labs: four lab cards, each with its level and hours, and a pill for the free tool it uses.
const LABS = [['Active Directory Home Lab', 'Beginner · 5 hours', 'VirtualBox', 'sl'], ['Small-Office Network Lab', 'Beginner · 4 hours', 'Packet Tracer', 'bl'], ['Help Desk Ticketing Lab', 'Beginner · 4 hours', 'osTicket', 'em'], ['DNS and DHCP Checks Lab', 'Beginner · 3 hours', 'Built-in tools', 'am']];
ART['Help Desk Home Labs'] = () => win('05-help-desk-labs', `
${LABS.map(([n, lv, tool, c], i) => `${R(32, 66 + i * 112, 896, 100, { rx: 14 })}${T(60, 108 + i * 112, n, { size: 30, w: 700 })}${T(60, 144 + i * 112, lv, { size: 24, fill: 'var(--text-2)' })}${PILL(698, 82 + i * 112, tool, c, 210, 38)}`).join('')}`);

// C# Playwright Starter: the three test categories with their counts as bars, then the two browsers the CI file runs.
const CS_ROWS = [['Smoke', 3, 'em'], ['Regression', 5, 'sl'], ['Accessibility', 2, 'bl']];
ART['C# Playwright Starter'] = () => win('csharp-playwright-starter', `
${CS_ROWS.map(([n, v, c], i) => { const y = 84 + i * 76; return `${T(48, y + 34, n, { size: 28, w: 600 })}<rect x="300" y="${y + 8}" width="${v * 100}" height="36" rx="9" fill="${COL[c][0]}" stroke="${COL[c][1]}" stroke-width="1.5"/>${T(300 + v * 100 + 22, y + 36, String(v), { size: 28, w: 700, fill: COL[c][1] })}`; }).join('')}
${R(32, 316, 896, 190, { rx: 14 })}${T(60, 362, 'dotnet test --filter "Category=Smoke"', { size: 26, mono: true })}${T(60, 410, 'Trace and screenshot kept only on failure', { size: 24, fill: 'var(--text-2)' })}${PILL(60, 440, 'Chromium', 'sl', 150, 40)}${PILL(226, 440, 'Firefox', 'sl', 130, 40)}${PILL(372, 440, '.NET 10', 'sl', 130, 40)}`);

// Git for New Testers: a main line, a short feature branch, a merged pull request, and the command that starts it.
ART['Git for New Testers'] = () => win('git practice · sample history', '<path d="M48 250H912" stroke="var(--t-line2)" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M196 250C236 250 236 150 290 150H470C524 150 524 250 568 250" fill="none" stroke="var(--t-bl)" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>' +
  [96, 196, 696, 812].map((cx) => '<circle cx="' + cx + '" cy="250" r="15" fill="var(--t-bar)" stroke="var(--text-2)" stroke-width="4"/>').join('') + [340, 440].map((cx) => '<circle cx="' + cx + '" cy="150" r="15" fill="var(--t-bar)" stroke="var(--t-bl)" stroke-width="4"/>').join('') +
  '<circle cx="568" cy="250" r="18" fill="var(--t-em)"/>' + T(48, 304, 'main', { size: 26, w: 700, fill: 'var(--text-2)' }) + T(290, 112, 'fix-login', { size: 26, w: 700, fill: 'var(--t-bl)' }) +
  PILL(560, 172, 'PR #14 merged', 'em', 230, 44) +
  R(32, 360, 896, 70, { fill: 'var(--page)', rx: 12 }) + T(60, 405, '$ git switch -c fix-login', { size: 28, mono: true }) + PILL(744, 376, '4 × 30 min', 'sl', 160));

// Jira for New Testers: a bug ticket with its steps, expected and actual results, and where it is in the workflow.
ART['Jira for New Testers'] = () => win('bug ticket · sample', R(32, 72, 896, 440, { rx: 14 }) + T(60, 124, 'QA-104', { size: 28, w: 700, mono: true, fill: 'var(--text-2)' }) + T(212, 124, 'Export button does nothing', { size: 30, w: 700 }) +
  PILL(60, 148, 'Bug', 'rd', 100) + PILL(176, 148, 'High', 'am', 106) + PILL(298, 148, 'Staging', 'sl', 148) +
  '<path d="M480 212V400" stroke="var(--t-line)" stroke-width="2"/>' +
  T(60, 246, 'Steps to repeat', { size: 22, w: 600, fill: 'var(--text-3)' }) + T(60, 288, '1  Open Reports', { size: 26 }) + T(60, 330, '2  Click Export', { size: 26 }) + T(60, 372, '3  Wait ten seconds', { size: 26 }) +
  T(512, 246, 'Expected', { size: 22, w: 600, fill: 'var(--t-em)' }) + T(512, 288, 'A file downloads', { size: 26 }) + T(512, 330, 'Actual', { size: 22, w: 600, fill: 'var(--t-rd)' }) + T(512, 372, 'Nothing happens', { size: 26 }) +
  PILL(60, 436, 'Blocked', 'sl', 150) + T(226, 464, '→', { size: 26, fill: 'var(--text-3)' }) + PILL(256, 436, 'In QA', 'am', 124) + T(396, 464, '→', { size: 26, fill: 'var(--text-3)' }) + PILL(426, 436, 'Ready', 'sl', 124));

// CI/CD Pipeline: five slim stage bars with their run times, and the three platforms the same pipeline is written for.
ART['CI/CD Pipeline'] = () => {
  const S = [['Lint', '18s', 18], ['Unit', '42s', 42], ['Integration', '1m 12s', 72], ['Build', '36s', 36], ['Deploy', '24s', 24]];
  return win('ci-cd.yml · sample run', S.map(([n, d, v], i) => { const y = 78 + i * 62; return '<circle cx="54" cy="' + (y + 24) + '" r="9" fill="var(--t-em)"/>' + T(80, y + 33, n, { size: 26, w: 600 }) + '<rect x="270" y="' + (y + 10) + '" width="520" height="28" rx="8" fill="var(--t-bar)" stroke="var(--t-line)" stroke-width="1.5"/><rect x="270" y="' + (y + 10) + '" width="' + Math.round((v / 72) * 520) + '" height="28" rx="8" fill="var(--t-em)" fill-opacity=".55"/>' + T(912, y + 33, d, { size: 26, w: 600, mono: true, anchor: 'end' }); }).join('') +
    T(32, 442, 'Same five stages on three platforms', { size: 24, w: 600, fill: 'var(--text-2)' }) + PILL(32, 462, 'GitHub Actions', 'sl', 232, 40) + PILL(282, 462, 'GitLab CI', 'sl', 168, 40) + PILL(468, 462, 'Azure DevOps', 'sl', 214, 40));
};

// Triaging Tickets: one question sorts a rejected ticket to the spec owner or the developer.
ART['Triaging Tickets'] = () => win('ticket triage', T(480, 116, 'Does a written criterion already say it?', { size: 30, w: 700, anchor: 'middle' }) +
  [['No', 'Spec gap', 'am', 'Export has no totals row', 'No criterion says it', 'Requirement owner'], ['Yes', 'Implementation gap', 'bl', 'Export button does nothing', 'A criterion fails', 'Developer']].map(([a, h, c, tk, why, who], i) => { const x = 32 + i * 460; return R(x, 148, 436, 364, { rx: 14, stroke: COL[c][1] }) + PILL(x + 22, 168, a + ' → ' + h, c, 392, 44) +
    R(x + 22, 232, 392, 92, { fill: 'var(--page)', rx: 10 }) + T(x + 40, 272, tk, { size: 24, w: 600 }) + T(x + 40, 306, why, { size: 22, fill: 'var(--text-2)' }) +
    '<path d="M' + (x + 218) + ' 336v34m-12-12l12 12 12-12" fill="none" stroke="' + COL[c][1] + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + R(x + 22, 392, 392, 90, { fill: COL[c][0], stroke: COL[c][1], rx: 10 }) + T(x + 40, 428, 'Goes to', { size: 22, fill: 'var(--text-3)' }) + T(x + 40, 466, who, { size: 28, w: 700 }); }).join(''));

// The sample verdict under the Release Gate page's title: the real 1.4.0 example from the release-gate package README.
const CROSS = (x, y, col = 'var(--t-rd)', r = 19) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '" fill-opacity=".14" stroke="' + col + '" stroke-opacity=".6" stroke-width="1.5"/><path d="M' + (x - 7) + ' ' + (y - 7) + 'l14 14m0-14l-14 14" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
const GATE_ROWS = [['smoke-tests', '10/10 passed, 0 failed, 0 flaky', 'Pass', true], ['api-contract', '18/20 responses match the spec', 'Fail', false], ['performance', '6/6 thresholds met', 'Pass', true]];
const GATE_LABEL = 'Sample verdict for release 1.4.0: No-Go. Smoke tests pass, the API contract check fails with 18 of 20 responses matching, performance passes.';
// The same card stacked for a phone: the verdict on top, the three checks under it.
const gatePhone = () => '<svg class="rg-m" viewBox="0 0 480 330" role="img" aria-label="' + GATE_LABEL + '">' +
  R(2, 2, 476, 86, { fill: 'var(--t-rd-bg)', stroke: 'var(--t-rd)', rx: 14, sw: 2 }) + T(24, 62, 'NO-GO', { size: 54, w: 800, fill: 'var(--t-rd)' }) + T(456, 38, 'RELEASE 1.4.0', { size: 20, w: 600, fill: 'var(--text-2)', anchor: 'end' }) + PILL(246, 48, '1 blocking reason', 'rd', 210, 34) +
  GATE_ROWS.map(([n, d, r, ok], i) => { const y = 98 + i * 76; return R(2, y, 476, 68, { rx: 12, stroke: ok ? 'var(--t-line)' : 'var(--t-rd)', fill: ok ? 'none' : 'var(--t-rd-bg)', sw: ok ? 1.5 : 2 }) + (ok ? TICK(36, y + 34, 'var(--t-em)', 16) : CROSS(36, y + 34, 'var(--t-rd)', 16)) + T(66, y + 30, n, { size: 22, w: 700, mono: true }) + T(66, y + 56, d, { size: 18, fill: 'var(--text-2)' }) + T(458, y + 42, r, { size: 24, w: 700, fill: ok ? 'var(--t-em)' : 'var(--t-rd)', anchor: 'end' }); }).join('') + '</svg>';
export const gatePreview = () => {
  const rows = GATE_ROWS;
  return '<svg class="rg-d" viewBox="0 0 960 250" role="img" aria-label="' + GATE_LABEL + '">' +
    R(2, 2, 270, 246, { fill: 'var(--t-rd-bg)', stroke: 'var(--t-rd)', rx: 16, sw: 2 }) + T(137, 62, 'RELEASE 1.4.0', { size: 22, w: 600, fill: 'var(--text-2)', anchor: 'middle' }) + T(137, 140, 'NO-GO', { size: 76, w: 800, fill: 'var(--t-rd)', anchor: 'middle' }) + PILL(41, 176, '1 blocking reason', 'rd', 192) +
    rows.map(([n, d, r, ok], i) => { const y = 4 + i * 82; return R(292, y, 666, 74, { rx: 14, stroke: ok ? 'var(--t-line)' : 'var(--t-rd)', fill: ok ? 'none' : 'var(--t-rd-bg)', sw: ok ? 1.5 : 2 }) + (ok ? TICK(334, y + 37) : CROSS(334, y + 37)) + T(372, y + 34, n, { size: 26, w: 700, mono: true }) + T(372, y + 61, d, { size: 22, fill: 'var(--text-2)' }) + T(930, y + 46, r, { size: 28, w: 700, fill: ok ? 'var(--t-em)' : 'var(--t-rd)', anchor: 'end' }); }).join('') + '</svg>' + gatePhone();
};

export const TILE_ART = ART;
