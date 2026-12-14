// Draws the three large app illustrations (1200 by 630, the same frame as the case studies) into assets/apps/.
// Run: node scripts/render-app-art.mjs
import fs from 'node:fs';

const frame = (id, title, desc, win, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="t d">
<title id="t">${title}</title>
<desc id="d">${desc}</desc>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3f5e5"/><stop offset="1" stop-color="#dde8ff"/></linearGradient>
<filter id="sh" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#1e293b" flood-opacity="0.2"/></filter>
<clipPath id="win"><rect x="50" y="34" width="1100" height="562" rx="16"/></clipPath>
</defs>
<style>text{font-family:Segoe UI, system-ui, -apple-system, Helvetica, Arial, sans-serif}</style>
<rect width="1200" height="630" fill="url(#bg)"/>
<rect x="50" y="34" width="1100" height="562" rx="16" fill="#ffffff" filter="url(#sh)"/>
<g clip-path="url(#win)"><rect x="50" y="34" width="1100" height="48" fill="#f3f4f6"/></g>
<circle cx="80" cy="58" r="7" fill="#f87171"/><circle cx="104" cy="58" r="7" fill="#fbbf24"/><circle cx="128" cy="58" r="7" fill="#34d399"/>
<text x="600" y="64" font-size="16" fill="#4b5563" text-anchor="middle">${win}</text>
${body}
</svg>
`;
const T = (x, y, s, size, fill, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;

// 1. Rubric: five rows of four levels, a total on the right.
const rows = [['Choice of flow', 4], ['Prompt quality', 4], ['A test that runs', 4], ['A real check', 2], ['Reading the result', 4]];
const names = ['Beginning', 'Developing', 'Proficient', 'Strong'];
let r1 = T(90, 128, 'Five criteria, one total.', 26, '#374151');
rows.forEach(([n, s], i) => {
  const y = 160 + i * 78;
  r1 += T(90, y + 20, n, 18, '#111827', 'font-weight="600"');
  names.forEach((nm, k) => {
    const on = k + 1 === s, x = 90 + k * 118;
    r1 += `<rect x="${x}" y="${y + 32}" width="108" height="32" rx="16" fill="${on ? '#0369a1' : '#f3f4f6'}" stroke="${on ? '#0369a1' : '#d1d5db'}"/>` + T(x + 54, y + 54, `${k + 1} ${nm}`, 14, on ? '#ffffff' : '#374151', 'text-anchor="middle" font-weight="600"');
  });
});
r1 += `<rect x="650" y="150" width="440" height="400" rx="16" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>` + T(870, 270, '18', 110, '#111827', 'text-anchor="middle" font-weight="700"') + T(870, 312, 'out of 20', 26, '#4b5563', 'text-anchor="middle"') +
  `<rect x="770" y="338" width="200" height="44" rx="22" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>` + T(870, 368, 'Strong', 22, '#14532d', 'text-anchor="middle" font-weight="700"') +
  T(870, 424, 'Pair on a real test next week', 19, '#374151', 'text-anchor="middle"') +
  `<rect x="690" y="450" width="360" height="62" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>` + T(870, 476, 'Lowest: A real check', 18, '#92400e', 'text-anchor="middle" font-weight="600"') + T(870, 499, 'Add a break-it exercise on Day 8', 16, '#4b5563', 'text-anchor="middle"');

// 2. Issue previewer: three answers in, an issue out, one answer missing.
const box = (y, label, text, missing) => `<rect x="90" y="${y}" width="400" height="104" rx="12" fill="${missing ? '#fffbeb' : '#f8fafc'}" stroke="${missing ? '#d97706' : '#cbd5e1'}" stroke-width="2" ${missing ? 'stroke-dasharray="8 6"' : ''}/>` + T(110, y + 32, label, 17, '#111827', 'font-weight="700"') + T(110, y + 62, text[0], 15, missing ? '#92400e' : '#4b5563') + (text[1] ? T(110, y + 84, text[1], 15, '#4b5563') : '');
let r2 = T(90, 128, 'Three answers in. A review issue out.', 26, '#374151') +
  box(160, 'What changed', ['You can now save a filter on the', 'task list and open it with one click.'], false) +
  box(284, 'Why it matters', ['Left empty by the author.'], true) +
  box(408, 'What to tell customers', ['Saved filters are in release 4.2.', 'Filters are not shared yet.'], false) +
  `<path d="M510 350 L590 350" stroke="#9ca3af" stroke-width="4" stroke-linecap="round"/><path d="M578 338 L592 350 L578 362" fill="none" stroke="#9ca3af" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<rect x="610" y="150" width="480" height="400" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>` + T(634, 188, 'Enablement review: Add saved filters', 18, '#111827', 'font-weight="700"') + T(634, 212, 'to the task list (PR #14)', 18, '#111827', 'font-weight="700"') +
  T(634, 252, 'What Changed', 15, '#0369a1', 'font-weight="700"') + T(634, 274, 'You can now save a filter on the task list…', 14, '#4b5563') +
  `<rect x="624" y="296" width="452" height="58" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>` + T(634, 320, 'Why It Matters', 15, '#92400e', 'font-weight="700"') + T(634, 342, 'Missing in the pull request. Ask the author.', 14, '#92400e', 'font-style="italic"') +
  T(634, 384, 'What To Tell Customers', 15, '#0369a1', 'font-weight="700"') + T(634, 406, 'Saved filters are in release 4.2…', 14, '#4b5563') +
  T(634, 446, 'Review Checklist', 15, '#0369a1', 'font-weight="700"') + [0, 1, 2].map((i) => `<rect x="634" y="${458 + i * 26}" width="14" height="14" rx="3" fill="none" stroke="#6b7280" stroke-width="2"/><rect x="660" y="${461 + i * 26}" width="${[250, 210, 290][i]}" height="8" rx="4" fill="#e5e7eb"/>`).join('');

// 3. Ticket checker: a thin ticket, six parts, one found.
const parts = [['Summary', true], ['Steps to reproduce', false], ['Expected result', false], ['Actual result', false], ['Severity', false], ['Evidence', false]];
let r3 = T(90, 128, 'Six parts. Which are there?', 26, '#374151') +
  `<rect x="90" y="160" width="440" height="390" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>` + T(114, 202, 'Login broken', 20, '#111827', 'font-weight="600" class="m"') + T(114, 236, 'It does not work when I try it.', 17, '#4b5563') + T(114, 262, 'Please fix.', 17, '#4b5563') +
  [0, 1, 2].map((i) => `<rect x="114" y="${300 + i * 30}" width="${[300, 240, 180][i]}" height="10" rx="5" fill="#e5e7eb"/>`).join('') +
  `<path d="M550 355 L620 355" stroke="#9ca3af" stroke-width="4" stroke-linecap="round"/><path d="M608 343 L622 355 L608 367" fill="none" stroke="#9ca3af" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
  T(650, 190, '1 of 6 parts found', 34, '#111827', 'font-weight="700"');
parts.forEach(([n, ok], i) => {
  const y = 216 + i * 56;
  r3 += `<rect x="650" y="${y}" width="440" height="46" rx="10" fill="${ok ? '#dcfce7' : '#fee2e2'}" stroke="${ok ? '#15803d' : '#dc2626'}" stroke-width="2"/>` +
    (ok ? `<path d="M674 ${y + 24} l9 9 l17 -19" fill="none" stroke="#15803d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="M676 ${y + 15} l18 18 M694 ${y + 15} l-18 18" stroke="#b91c1c" stroke-width="4" stroke-linecap="round"/>`) +
    T(716, y + 30, `${n}: ${ok ? 'Found' : 'Missing'}`, 19, ok ? '#14532d' : '#7f1d1d', 'font-weight="600"');
});

const out = (slug, svg) => fs.writeFileSync(new URL(`../assets/apps/${slug}.svg`, import.meta.url), svg);
out('rubric-calculator', frame('rubric', 'Day 10 Rubric Calculator', 'An illustration of the app: five criteria each scored from 1 Beginning to 4 Strong, with the total of 18 out of 20, the level Strong, the next step and the lowest criterion, A real check.', 'day-10-rubric', r1));
out('release-issue-previewer', frame('issue', 'Release-to-KB Issue Previewer', 'An illustration of the app: three answers from a pull request, with one left empty, become a review issue that says Missing in the pull request, ask the author, and lists a review checklist.', 'review-issue', r2));
out('bug-ticket-checker', frame('ticket', 'Bug Ticket Completeness Checker', 'An illustration of the app: a thin bug ticket with only a title is checked against six parts and scores 1 of 6, with steps, expected result, actual result, severity and evidence missing.', 'bug-ticket', r3));
console.log('drew 3 app illustrations');
