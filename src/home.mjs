// The home page below About: the Workbench panel, then one row of tiles for each word in the first sentence of About (Projects sits just before Art).
// Each tile is a small drawing of the thing (the same drawings that animate on the other pages), shown as it looks when finished, and held still.
import { esc } from './pages.mjs';
import { fillIdeas } from './ideas.mjs';

// [card title in data.js, title shown (when different), result line (when the card has none)]
const ROWS = [
  { id: 'qa', title: 'QA Automation', color: '#1d4ed8', sub: 'Automated test suites, pipelines, and program checks.', origin: 'Portfolio builds', cards: [
    ['Automation Platform'],
    ['CI/CD Pipeline'],
    ['Program Management Pages', null, '3 documents, 5 seeded problems caught'],
  ] },
  { id: 'operations', title: 'Operations', color: '#b45309', sub: 'Release gates, CI telemetry, and triage workflows.', origin: 'Portfolio builds', cards: [
    ['Release Gate'],
    ['Live CI Dashboard', null, 'Live pass, fail and flaky counts'],
    ['Organizing Ideas', null, fillIdeas('{{ideas.done}} of {{ideas.active}} ideas built, by size')],
    ['Testing Decisions', null, '75% fewer live-site runs, chosen by risk'],
    ['Triaging Tickets', null, 'Spec gap or implementation gap'],
    ['Changes to Release Notes', null, 'Customer actions first, in a one-page brief'],
  ] },
  { id: 'enablement', title: 'Enablement', color: '#0f766e', sub: 'Playbooks, simulators and customer guidance modelled on real support and release teams.', origin: 'Portfolio · work-inspired', cards: [
    ['Release-to-Knowledge-Base Workflow', 'Release to Knowledge Base', 'Customer changes open a review task'],
    ['Triage Simulator', null, '3 scenarios with feedback on each'],
    ['Success Enablement Playbook', null, '6 guides with owners and review dates'],
    ['One Change, Three Readers', null, 'One note, three tailored views'],
  ] },
  { id: 'training', title: 'Training', color: '#7c3aed', sub: 'Onboarding curricula and short hands-on sessions designed for new testers.', origin: 'Work-informed · portfolio', cards: [
    ['QA Automation Onboarding', null, '10 days · 1 hour each'],
    ['Git for New Testers', null, '4 sessions · 30 minutes each'],
    ['Jira for New Testers', null, '3 sessions · 30 minutes each'],
  ] },
  { id: 'art', title: 'Art', color: '#4d7c0f', sub: 'Interactive sound and visual experiments, made for fun outside QA work.', origin: 'Side projects', cards: [
    ['Lost Tones', null, 'A chorus of 84 forgotten ringtones'],
    ['Windows Hum', null, 'A skyline that sings a lullaby at night'],
  ] },
];

// A section with no piece yet (an empty cards list) keeps its heading and one placeholder, so it can be filled later.
// Cards modelled on real support and QA workflows. Everything else sits under its section pill with no tag of its own.
const WORK = new Set(['Triaging Tickets', 'Triage Simulator', 'Release-to-Knowledge-Base Workflow', 'Success Enablement Playbook', 'One Change, Three Readers', 'QA Automation Onboarding', 'Git for New Testers', 'Jira for New Testers']);

const PLACEHOLDER = '<div class="card soon"><div class="win"><div class="shot"><div class="phbox">Coming soon</div></div></div><b>Customer success piece</b><span>Placeholder until it is built</span></div>';

// thumbFor(title) returns the drawing for a card, as an SVG string.
export function buildHome(P, thumbFor) {
  const find = (t) => {
    const p = P.find((x) => x.t === t);
    if (!p) throw new Error(`The home page lists "${t}", which is not in data.js`);
    return p;
  };
  const card = (color) => ([t, shown, line]) => {
    const p = find(t);
    const ext = /^https?:/.test(p.u);
    const res = line || p.r;
    if (!res) throw new Error(`"${t}" has no result line`);
    const art = thumbFor(t);
    if (!art) throw new Error(`"${t}" has no drawing`);
    return `<a class="card${WORK.has(t) ? ' has-tag' : ''}" href="${p.u}"${ext ? ' target="_blank" rel="noopener"' : ''}><b>${esc(shown || p.t)}${ext ? ' <span class="sr-only">(opens in a new tab)</span>' : ''}</b><span>${esc(res)}</span><div class="win"><div class="shot thumb${art.startsWith('<svg data-tile') ? ' t2' : ''}">${art}</div></div>${WORK.has(t) ? '<em class="tagx">Work-informed</em>' : ''}<i class="view" aria-hidden="true">View →</i></a>`;
  };
  const subLine = (line, origin) => `<p class="sub-l"><span>${esc(line)}</span><span class="origin">${esc(origin)}</span></p>`;
  const section = (id, title, inner, sub = '') => `<section id="${id}"><div class="sec-hd"><h2>${title}</h2>${sub}</div>\n<div class="cards">\n${inner}\n</div></section>`;

  const HUB = 'https://iqrar-rizvi.github.io/small-apps/';
  const tryIt = `<section id="try"><div class="sec-hd"><h2>Projects</h2>${subLine('Interactive browser-based tools I built to test release and enablement workflows.', 'Portfolio builds')}</div>
<div class="try"><a href="${HUB}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img class="l" src="/assets/tiles/workbench-light.svg" alt="" width="1260" height="708"><img class="d" src="/assets/tiles/workbench-dark.svg" alt="" width="1260" height="708"></a><div><h3>Workbench</h3><small class="tools-l">Release Triage · Release Gate</small><p>Browser-based QA and enablement tools. No sign-in, runs locally.</p><ul class="chips"><li><a href="${HUB}#/release-triage" target="_blank" rel="noopener">Release Triage<span class="sr-only"> (opens in a new tab)</span></a></li><li><a href="${HUB}#/release-gate" target="_blank" rel="noopener">Release Gate<span class="sr-only"> (opens in a new tab)</span></a></li></ul><a class="go" href="${HUB}" target="_blank" rel="noopener">Open Workbench <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></div></div></section>`;

  // Order down the page: QA Automation, Operations, Enablement, Training, then Projects, then Art (side projects) last.
  const parts = ROWS.map((r) => section(r.id, r.title, r.cards.length ? r.cards.map(card(r.color)).join('\n') : PLACEHOLDER, subLine(r.sub, r.origin)));
  const at = ROWS.findIndex((r) => r.id === 'art');
  parts.splice(at, 0, tryIt);
  return { sections: parts.join('\n\n') };
}

// Used by the build to check that every card the home page shows has a page behind it.
export const HOME_TITLES = ROWS.flatMap((r) => r.cards.map((c) => c[0])).concat('Release Triage');
