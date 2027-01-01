// The home page below About: the Workbench panel, then one row of tiles for each word in the first sentence of About (Projects sits just before Art).
// Each tile is a small drawing of the thing (the same drawings that animate on the other pages), shown as it looks when finished, and held still.
import { esc } from './pages.mjs';
import { PLAYBOOK_GUIDES } from './tiles.mjs';
import { fillIdeas } from './ideas.mjs';
import { DEVOPS } from './devops.mjs';

// [card title in data.js, title shown (when different), result line (when the card has none)]
const ROWS = [
  { id: 'operations', title: 'Operations', color: '#b45309', sub: 'Release gates, CI telemetry, and triage workflows.', origin: 'Portfolio', cards: [
    ['Release Gate'],
    ['Release Test Plan', null, '1 set of release notes, 1 checklist by area'],
    ['Escalation Router', null, '1 ticket, 1 route, every rule that fit'],
    ['Alert Enrichment', null, '1 alert, 1 customer, a first step'],
    ['Test Evidence Pack', null, '4 tests, 1 PDF with a page for each'],
    ['Form Template Linter', null, '3 templates, 4 checks each, worst first'],
    ['Workflow Hygiene Check', null, '12 issues, 7 checks, 10 flagged'],
    ['Sort-Option Comparison', null, '2 sort orders, 1 plain answer on noise'],
    ['AI Delivery Metrics', null, '12 changes, 4 numbers side by side'],
    ['Upload Audit', null, '8 queries, 20 built-in problems found'],
    ['Rollout Gate', null, '6 built-in scenarios, 4 gates, rollback is final'],
    ['AP Controls', null, '29 lines, 16 built-in problems found'],
    ['Schema Docs', null, '11 built-in lint problems, 5 stale differences'],
    ['Free DevOps Toolchain', null, `${DEVOPS.built} packages, ${DEVOPS.total.toLocaleString('en-US')} checks, one learning order`],
    ['Data Analysis Portfolio', null, '8 projects · 88 tests · provenance tagged'],
    ['Live CI Dashboard', null, 'Live pass, fail and flaky counts'],
    ['Organizing Ideas', null, fillIdeas('{{ideas.done}} of {{ideas.active}} ideas built, by size')],
    ['Testing Decisions', null, '75% fewer live-site runs, chosen by risk'],
    ['Triaging Tickets', null, 'Spec gap or implementation gap'],
    ['Changes to Release Notes', null, 'Customer actions first, in a one-page brief'],
  ] },
  { id: 'enablement', title: 'Enablement', color: '#0f766e', sub: 'Playbooks, simulators, and guidance modelled on real support teams.', origin: 'Real workflows', cards: [
    ['Release-to-Knowledge-Base Workflow', 'Release to Knowledge Base', 'Customer changes open a review task'],
    ['Triage Simulator', null, '3 scenarios with feedback on each'],
    ['Success Enablement Playbook', null, `${PLAYBOOK_GUIDES.length} guides here, 31 pages in the repo`],
    ['One Change, Three Readers', null, 'One note, three tailored views'],
    ['Repeated Claim Finder', null, '2 pages, 1 claim that drifted'],
    ['Omitted-Step Finder', null, '1 claim, 3 pages, 3 steps left out'],
    ['Enablement Trackers', null, '3 trackers, 16 built-in problems found'],
    ['Support Knowledge Base Starter', null, '8 articles, 9 built-in mistakes found'],
  ] },
  { id: 'qa', title: 'QA Automation', color: '#1d4ed8', sub: 'Automated test suites, pipelines, and program checks.', origin: 'Portfolio', cards: [
    ['Automation Platform'],
    ['CI/CD Pipeline'],
    ['C# Playwright Starter', null, '10 tests, 3 categories, 2 browsers'],
    ['Program Management Pages', null, '3 documents, 5 built-in problems caught'],
    ['Data Validation Suite', null, '10 checks across 5 built-in faults, repaired in place'],
    ['Shadow-Mode Comparator', null, '9 requests, 4 differ, grouped by kind'],
  ] },
  { id: 'training', title: 'Training', color: '#7c3aed', sub: 'Onboarding curricula and hands-on sessions based on real tester ramp-ups.', origin: 'Real workflows', cards: [
    ['QA Automation Onboarding', null, '10 days · 1 hour each'],
    ['Git for New Testers', null, '4 sessions · 30 minutes each'],
    ['Jira for New Testers', null, '3 sessions · 30 minutes each'],
    ['Help Desk Home Labs', null, '4 labs · 16 hours · free tools'],
  ] },
  { id: 'art', title: 'Art', color: '#4d7c0f', sub: 'Interactive sound and visual experiments made outside of work.', origin: 'Side projects', cards: [
    ['Lost Tones', null, 'A chorus of 84 forgotten ringtones'],
    ['Windows Hum', null, 'A skyline that sings a lullaby at night'],
  ] },
];

// A section with no piece yet (an empty cards list) keeps its heading and one placeholder, so it can be filled later.
// Where a section's work comes from is said once, in its pill under the heading. Cards carry no pill of their own.

const PLACEHOLDER = '<div class="card soon"><div class="win"><div class="shot"><div class="phbox">Coming soon</div></div></div><b>Customer success piece</b><span>Placeholder until it is built</span></div>';

const EXTRA = {};

// thumbFor(title) returns the drawing for a card, as an SVG string.
export function buildHome(P, thumbFor) {
  const find = (t) => {
    const p = P.find((x) => x.t === t);
    if (!p) throw new Error(`The home page lists "${t}", which is not in data.js`);
    return p;
  };
  const card = (color) => ([t, shown, line]) => {
    const p = find(t);
    // A page on this same site (Applecroft lives at /applecroft/) opens in the same tab, because it carries the same header and left list. Other sites open in a new tab.
    const ext = /^https?:/.test(p.u) && !p.u.startsWith('https://iqrar-rizvi.github.io/');
    const res = line || p.r;
    if (!res) throw new Error(`"${t}" has no result line`);
    const art = thumbFor(t);
    if (!art) throw new Error(`"${t}" has no drawing`);
    return `<a class="card" href="${p.u}"${ext ? ' target="_blank" rel="noopener"' : ''}><b>${esc(shown || p.t)}${ext ? ' <span class="sr-only">(opens in a new tab)</span>' : ''}</b><span>${esc(res)}</span><div class="win"><div class="shot thumb${art.startsWith('<svg data-tile') ? ' t2' : ''}">${art}</div></div><i class="view" aria-hidden="true">View →</i></a>`;
  };
  const subLine = (line, origin) => `<p class="sub-l"><span>${esc(line)}</span><span class="origin">${esc(origin)}</span></p>`;
  const section = (id, title, inner, sub = '') => `<section id="${id}"><div class="sec-hd"><h2>${title}</h2>${sub}</div>\n<div class="cards">\n${inner}\n</div></section>`;

  // Pocket Fleet is the second Projects panel, under Workbench: the same drawing as its tile, three rows of what it does, and links to the web app and the two repositories.
  const WEB = 'https://rizvihiqrar.github.io/pocket-fleet-web/';
  find('Pocket Fleet');
  const lnk = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}<span class="sr-only"> (opens in a new tab)</span></a>`;
  const fleet = `<div class="try fleet"><a href="${WEB}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img class="l" src="/assets/tiles/pocket-fleet-light.svg" alt="Pocket Fleet: a sidebar with Scan, Cars, Collections and Wishlist, beside a scan result that says Already owned x2 for a 1967 Chevrolet Camaro, with two recent scans below" width="1000" height="780"><img class="d" src="/assets/tiles/pocket-fleet-dark.svg" alt="Pocket Fleet: a sidebar with Scan, Cars, Collections and Wishlist, beside a scan result that says Already owned x2 for a 1967 Chevrolet Camaro, with two recent scans below" width="1000" height="780"></a><div><h3>Pocket Fleet</h3><small class="tools-l">Hot Wheels collection keeper · unofficial · free on Android and iPhone</small><p>Scan a QR label or barcode in the shop and see at once whether you already own the car.</p><dl class="cats"><div class="cat"><dt>Scan</dt><dd>QR label, barcode or card text</dd></div><div class="cat"><dt>Sort</dt><dd>By colour, make, model or year, into collections that fill themselves</dd></div><div class="cat"><dt>Apps</dt><dd class="chips">${lnk('Web app', WEB)}${lnk('Web app code', 'https://github.com/rizvihiqrar/pocket-fleet-web')}${lnk('Expo app (Android and iPhone)', 'https://github.com/rizvihiqrar/pocket-fleet')}</dd></div></dl><a class="go" href="${WEB}" target="_blank" rel="noopener">Open Pocket Fleet <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></div></div>`;
  const HUB = 'https://iqrar-rizvi.github.io/workbench/';
  const tryIt = `<section id="try"><div class="sec-hd"><h2>Projects</h2>${subLine('Interactive browser-based tools I built to test release and enablement workflows.', 'Portfolio')}</div>
<div class="try"><a href="${HUB}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img class="l" src="/assets/tiles/workbench-light.svg" alt="Workbench: a sidebar listing Triage, Gate, Test Plan and Escalation plus thirteen more tools, beside a Release Gate verdict of NO-GO for version 2.4.0" width="1000" height="780"><img class="d" src="/assets/tiles/workbench-dark.svg" alt="Workbench: a sidebar listing Triage, Gate, Test Plan and Escalation plus thirteen more tools, beside a Release Gate verdict of NO-GO for version 2.4.0" width="1000" height="780"></a><div><h3>Workbench</h3><small class="tools-l">17 interactive QA &amp; ops tools · runs locally, no sign-in</small><p>Paste release notes, tickets, or metrics for local verdicts, checklists, and briefs.</p><dl class="cats"><div class="cat"><dt>Release</dt><dd><span class="it"><a href="${HUB}#/story-readiness" target="_blank" rel="noopener">Story Readiness<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/release-triage" target="_blank" rel="noopener">Release Triage<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/release-gate" target="_blank" rel="noopener">Release Gate<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/release-test-plan" target="_blank" rel="noopener">Release Test Plan<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/test-evidence-pack" target="_blank" rel="noopener">Test Evidence Pack<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/duration-balanced-shards" target="_blank" rel="noopener">Duration-Balanced Shards<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/tests-as-diagrams" target="_blank" rel="noopener">Tests as Diagrams<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/shadow-mode-comparator" target="_blank" rel="noopener">Shadow-Mode Comparator<span class="sr-only"> (opens in a new tab)</span></a></span></dd></div><div class="cat"><dt>Support</dt><dd><span class="it"><a href="${HUB}#/escalation-router" target="_blank" rel="noopener">Escalation Router<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/claim-finder" target="_blank" rel="noopener">Repeated Claim Finder<span class="sr-only"> (opens in a new tab)</span></a></span></dd></div><div class="cat"><dt>Ops &amp; AI</dt><dd><span class="it"><a href="${HUB}#/alert-enrichment" target="_blank" rel="noopener">Alert Enrichment<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/omitted-steps" target="_blank" rel="noopener">Omitted-Step Finder<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/form-template-linter" target="_blank" rel="noopener">Form Template Linter<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/image-icon-slot-audit" target="_blank" rel="noopener">Image and Icon Slot Audit<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/workflow-hygiene-check" target="_blank" rel="noopener">Workflow Hygiene Check<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/sort-option-comparison" target="_blank" rel="noopener">Sort-Option Comparison<span class="sr-only"> (opens in a new tab)</span></a><span class="sep" aria-hidden="true">·</span></span><span class="it"><a href="${HUB}#/delivery-metrics" target="_blank" rel="noopener">AI Delivery Metrics<span class="sr-only"> (opens in a new tab)</span></a></span></dd></div></dl><a class="go" href="${HUB}" target="_blank" rel="noopener">Open Workbench <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></div></div>${fleet}</section>`;

  // Order down the page (changed 2026-12-27, the focus is enablement and operations): Operations, Enablement, QA Automation, Training, then Projects, then Art (side projects) last.
  const parts = ROWS.map((r) => section(r.id, r.title, r.cards.length ? r.cards.map(card(r.color)).join('\n') + (EXTRA[r.id] ? '\n' + EXTRA[r.id] : '') : PLACEHOLDER, subLine(r.sub, r.origin)));
  const at = ROWS.findIndex((r) => r.id === 'art');
  parts.splice(at, 0, tryIt);
  return { sections: parts.join('\n\n') };
}

// Used by the build to check that every card the home page shows has a page behind it.
export const HOME_TITLES = ROWS.flatMap((r) => r.cards.map((c) => c[0])).concat('Release Triage', 'Pocket Fleet');
