// The home page below About: the Explore panel, then one row of tiles for each word in the first sentence of About.
// Each tile is a small drawing of the thing (the same drawings that animate on the other pages), shown as it looks when finished, and held still.
import { esc } from './pages.mjs';
import { fillIdeas } from './ideas.mjs';

// [card title in data.js, title shown (when different), result line (when the card has none)]
const ROWS = [
  { id: 'enablement', title: 'Enablement', color: '#0f766e', cards: [
    ['Release-to-Knowledge-Base Workflow', 'Release to Knowledge Base', 'Customer changes open a review task'],
    ['Triage Simulator', null, '3 scenarios with feedback on each'],
    ['Success Enablement Playbook', null, '6 guides with owners and review dates'],
  ] },
  { id: 'operations', title: 'Operations', color: '#b45309', cards: [
    ['Release Gate'],
    ['Live CI Dashboard', null, 'Live pass, fail and flaky counts'],
    ['Organizing Ideas', null, fillIdeas('{{ideas.done}} of {{ideas.active}} ideas built, by size')],
    ['Testing Decisions', null, '75% fewer live-site runs, chosen by risk'],
    ['Triaging Tickets', null, 'Spec gap or implementation gap'],
    ['Changes to Release Notes', null, 'Customer actions first, in a one-page brief'],
  ] },
  { id: 'qa', title: 'QA Automation', color: '#1d4ed8', cards: [
    ['Automation Platform'],
    ['CI/CD Pipeline'],
    ['Program Management Pages', null, '3 documents, 5 planted problems caught'],
  ] },
  { id: 'training', title: 'Training', color: '#7c3aed', cards: [
    ['QA Automation Onboarding', null, '10 days · 1 hour each'],
    ['Git for New Testers', null, '4 sessions · 30 minutes each'],
    ['Jira for New Testers', null, '3 sessions · 30 minutes each'],
  ] },
  { id: 'success', title: 'Customer Success', color: '#be185d', cards: [
    ['One Change, Three Readers', null, 'One note, three tailored views'],
  ] },
  { id: 'art', title: 'Art', color: '#4d7c0f', cards: [
    ['Lost Tones', null, 'A chorus of 84 forgotten ringtones'],
    ['Windows Hum', null, 'A skyline that sings a lullaby at night'],
  ] },
];

// A section with no piece yet (an empty cards list) keeps its heading and one placeholder, so it can be filled later.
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
    return `<a class="card" href="${p.u}"${ext ? ' target="_blank" rel="noopener"' : ''}><b>${esc(shown || p.t)}${ext ? ' <span class="sr-only">(opens in a new tab)</span>' : ''}</b><span>${esc(res)}</span><div class="win"><div class="shot thumb${art.startsWith('<svg data-tile') ? ' t2' : ''}">${art}</div></div><i class="view" aria-hidden="true">View →</i></a>`;
  };
  const section = (id, title, inner) => `<section id="${id}"><div class="sec-hd"><h2>${title}</h2></div>\n<div class="cards">\n${inner}\n</div></section>`;

  const triage = find('Release Triage');
  const APP = 'https://iqrar-rizvi.github.io/small-apps/#/release-triage';
  const tryIt = `<section id="try"><div class="sec-hd"><h2>Explore</h2></div>
<div class="try"><a href="${APP}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img class="l" src="/assets/tiles/release-triage-wide-light.png" alt="" width="1260" height="708"><img class="d" src="/assets/tiles/release-triage-wide-dark.png" alt="" width="1260" height="708"></a><div><h3>${esc(triage.t)}</h3><p>Paste a release, tick who is affected, and get the writing it needs.</p><a class="go" href="${APP}" target="_blank" rel="noopener">Open the App <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a><small class="micro">No sign-in · Runs in your browser</small></div></div>
<p class="more"><a href="https://iqrar-rizvi.github.io/small-apps/" target="_blank" rel="noopener">More <span aria-hidden="true">→</span><span class="sr-only"> small apps</span><span class="sr-only"> (opens in a new tab)</span></a></p></section>`;

  const rows = ROWS.map((r) => section(r.id, r.title, r.cards.length ? r.cards.map(card(r.color)).join('\n') : PLACEHOLDER)).join('\n\n');
  return { tryIt, sections: rows };
}

// Used by the build to check that every card the home page shows has a page behind it.
export const HOME_TITLES = ROWS.flatMap((r) => r.cards.map((c) => c[0])).concat('Release Triage');
