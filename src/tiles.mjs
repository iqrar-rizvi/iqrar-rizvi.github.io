// The home page tiles, drawn as 16:9 windows in the site's own colours (CSS variables, so light and dark both work).
// Each drawing is a small window: a header strip with a file name, then a body that reads in two seconds.
// Rules the tests keep: all text stays inside the picture, text stays inside its box, and every count, date and
// duration uses tabular figures (see .t2 svg text in site.css).
// Numbers come from one place: content/ci-numbers.json (npm run tiles:sync) for the CI figures.
import fs from 'node:fs';

const CI = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const CI_NUMBERS = CI;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (n) => Math.round(n * 10) / 10;

// text: x, y (baseline), words. Sizes are in picture units: the picture is 960 wide and shows at about 430 px, so 22 is about 10 px.
const T = (x, y, s, { size = 24, w = 400, fill = 'var(--text)', mono = false, anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}"${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}${mono ? ' class="m"' : ''}>${esc(s)}</text>`;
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
const win = (file, body) => `<svg data-tile viewBox="0 0 960 540" aria-hidden="true" focusable="false">
<rect x="0" y="0" width="960" height="44" fill="var(--t-bar)"/><path d="M0 44h960" stroke="var(--t-line)" stroke-width="1.5"/>
<circle cx="26" cy="22" r="6" fill="var(--t-dot)"/><circle cx="46" cy="22" r="6" fill="var(--t-dot)"/><circle cx="66" cy="22" r="6" fill="var(--t-dot)"/>${T(92, 29, file, { size: 22, fill: 'var(--text-3)', mono: true })}
${body}</svg>`;

const ART = {};

// 1. Release Gate: three required checks, one verdict.
ART['Release Gate'] = () => win('release-gate · sample inputs', `
${R(32, 72, 288, 440, { fill: 'var(--t-em-bg)', stroke: 'var(--t-em)', rx: 16 })}${T(176, 124, 'VERDICT', { size: 22, w: 600, fill: 'var(--text-2)', anchor: 'middle' })}${T(176, 280, 'GO', { size: 150, w: 800, fill: 'var(--t-em)', anchor: 'middle' })}${T(176, 340, 'all three pass', { size: 24, fill: 'var(--text-2)', anchor: 'middle' })}${PILL(61, 440, 'Owner approved', 'em', 230)}
${[['Smoke tests', 'required'], ['Contract tests', 'required'], ['Accessibility', 'required']].map(([n, s], i) => `${R(344, 72 + i * 154, 584, 132, { rx: 14 })}${TICK(392, 138 + i * 154)}${T(436, 130 + i * 154, n, { size: 32, w: 600 })}${T(436, 168 + i * 154, s, { size: 22, fill: 'var(--text-3)' })}${T(896, 150 + i * 154, 'Pass', { size: 34, w: 700, fill: 'var(--t-em)', anchor: 'end' })}`).join('')}`);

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
${bad.map((r) => `<circle cx="${px(at(r))}" cy="${py(r.min)}" r="11" fill="var(--t-rd-bg)" stroke="var(--t-rd)" stroke-width="3.5"/>${T(clampX(px(at(r))), py(r.min) + 44, `#${r.n} ${r.event} run failed`, { size: 21, w: 600, fill: 'var(--t-rd)', anchor: 'middle' })}`).join('')}
${T(X0, 496, `#${trend[0].n}`, { size: 22, fill: 'var(--text-3)' })}${T(56, 246, `last ${runs} runs on main`, { size: 22, fill: 'var(--text-3)' })}${T(X1, 496, `#${trend[trend.length - 1].n}`, { size: 22, fill: 'var(--text-3)', anchor: 'end' })}`);
};

// 3. Program Management Pages: three documents checked.
ART['Program Management Pages'] = () => win('docs/program-management', `
${R(32, 72, 896, 52, { fill: 'var(--t-bar)', rx: 12 })}${T(60, 106, '3 documents', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(500, 106, 'Check', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(900, 106, 'Result', { size: 22, w: 600, fill: 'var(--text-2)', anchor: 'end' })}
${[['Statement of work', 'Scope', 'sl'], ['Document review', 'Redlines', 'bl'], ['Feedback themes', 'Themes', 'am']].map(([n, tag, c], i) => `${R(32, 140 + i * 96, 896, 84, { rx: 12 })}${T(60, 192 + i * 96, n, { size: 30, w: 600 })}${PILL(500, 163 + i * 96, tag, c, 150)}${PILL(740, 163 + i * 96, 'checked ✓', 'em', 164)}`).join('')}
${T(32, 484, 'Problems planted on purpose, then found', { size: 22, fill: 'var(--text-3)' })}${PILL(694, 458, '5 of 5 caught', 'em', 234, 44)}`);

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
${R(640, 72, 288, 440, { rx: 14 })}${T(668, 120, 'Result', { size: 22, w: 600, fill: 'var(--text-2)' })}${T(668, 196, '✓ 1 passed', { size: 40, w: 700, fill: 'var(--t-em)' })}${T(668, 256, 'npx playwright test', { size: 22, mono: true, fill: 'var(--text-2)' })}${T(668, 314, '0 failed · 0 flaky', { size: 22, fill: 'var(--text-2)' })}${PILL(668, 440, `${CI.packages} packages in CI`, 'bl', 240)}`);

// 8. Success Enablement Playbook: guides, owners, review dates.
ART['Success Enablement Playbook'] = () => win('playbook/', `
${R(32, 72, 896, 52, { fill: 'var(--t-bar)', rx: 12 })}${T(60, 106, 'Guide', { size: 21, w: 600, fill: 'var(--text-2)' })}${T(470, 106, 'Owner', { size: 21, w: 600, fill: 'var(--text-2)' })}${T(650, 106, 'Last reviewed', { size: 21, w: 600, fill: 'var(--text-2)' })}${T(902, 106, 'Version', { size: 21, w: 600, fill: 'var(--text-2)', anchor: 'end' })}
${['Cannot sign in', 'Reminders not arriving', '30-day ramp', 'Discovery call guide'].map((g, i) => `${R(32, 136 + i * 74, 896, 62, { rx: 11 })}${T(60, 177 + i * 74, g, { size: 26, w: 600 })}${T(470, 177 + i * 74, 'Iqrar Rizvi', { size: 22, fill: 'var(--text-2)' })}${T(650, 177 + i * 74, '2026-11-12', { size: 22, mono: true, fill: 'var(--text-2)' })}${PILL(822, 148 + i * 74, '4.2', 'sl', 90)}`).join('')}
${R(32, 442, 896, 70, { fill: 'var(--t-em-bg)', stroke: 'var(--t-em)', rx: 12 })}${T(480, 487, 'Owner approves every change', { size: 26, w: 600, fill: 'var(--t-em)', anchor: 'middle' })}`);

export const TILE_ART = ART;
