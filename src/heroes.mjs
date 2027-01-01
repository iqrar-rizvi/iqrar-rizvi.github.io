// A page listed here gets a top panel: one line and its facts on the left, an animation on the right.
import fs from 'node:fs';
import { esc } from './pages.mjs';

const TRAINING = '#7c3aed';
const ENABLEMENT = '#0f766e';
const PRODUCT = '#b45309';
const WRITING = '#be185d';
const APPS = '#0369a1';

export const HEROES = {
  '/apps/release-triage/': {
    color: APPS,
    vid: '/assets/apps/release-triage',
    start: [0.7, 0.7],
    alt: 'A recording of the real app. A release summary is typed in, the Customers and Support boxes are ticked, and a checklist fills in with the release note, the knowledge base update, the support macro and the training note, each with a reason and a first step.',
    line: 'Paste a release summary, tick who is affected, and see the release note, KB update, support macro and training note it needs.',
    facts: ['For: an enablement or support lead after a release', 'Decides: which writing is needed, and for whom', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: a release is typed in, two groups are ticked, and the checklist fills in.',
  },
  '/apps/release-gate/': {
    color: APPS,
    vid: '/assets/apps/release-gate',
    start: [1.3, 1.5],
    alt: 'A recording of the real app. The results of the smoke tests, the API contract check and the performance run are entered, and the verdict changes to Go or No-Go with a reason for each check.',
    line: 'Enter the check results and see whether a release can ship, and why not if it cannot.',
    facts: ['For: a QA, release or support lead who must show someone the reason', 'Decides: go or no-go, with the reasons', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: results are entered and the verdict says Go or No-Go.',
  },
  '/apps/release-test-plan/': {
    color: APPS,
    vid: '/assets/apps/release-test-plan',
    start: [0, 0],
    alt: 'The real app: release notes are pasted and a regression checklist appears for each area.',
    line: 'Paste release notes and get a regression checklist for each area, with the checks that fit each kind of change.',
    facts: ['For: a QA, release or support lead planning regression testing', 'Decides: which areas to test, and what to check in each', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: release notes in, a checklist by area out.',
  },
  '/apps/escalation-router/': {
    color: APPS,
    vid: '/assets/apps/escalation-router',
    start: [0, 0],
    alt: 'The real app: routing rules are written as a table, a ticket is entered and the route appears as a diagram with the reason for each step.',
    line: 'Write the routing rules, enter a ticket and see where it goes, which rule decided, and which other rules also fit.',
    facts: ['For: a support or operations lead who owns escalation rules', 'Decides: which tier a ticket reaches, and why', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: rules and a ticket in, a route and its reasons out.',
  },
  '/apps/claim-finder/': {
    color: APPS,
    vid: '/assets/apps/claim-finder',
    start: [0, 0],
    alt: 'The real app: several docs pages are pasted in, and the sentences that repeat are listed with the copy that adds a condition.',
    line: 'Paste several docs pages and see which sentences repeat, and which copy adds a condition the others leave out.',
    facts: ['For: a docs owner or enablement lead who keeps several guides in step', 'Decides: which repeated sentences have drifted, and where', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: pages in, repeated and drifted claims out.',
  },
  '/apps/alert-enrichment/': {
    color: APPS,
    vid: '/assets/apps/alert-enrichment',
    start: [0, 0],
    alt: 'The real app: an alert is pasted in and, beside it, the customer, their plan and response time, their recent tickets and a first step appear.',
    line: 'Paste an alert and see who the customer is, their plan and response time, their recent tickets and a first step.',
    facts: ['For: a first responder on a support or operations team', 'Decides: who the alert is about, how fast to answer and what to do first', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: an alert in, the customer and a first step out.',
  },
  '/apps/omitted-steps/': {
    color: APPS,
    vid: '/assets/apps/omitted-steps',
    start: [0, 0],
    alt: 'The real app: a claim and the steps it needs are written, docs pages are pasted in, and the pages that leave a step out are listed first with the missing step.',
    line: 'Write what a docs claim needs, paste your pages and see which pages make the claim but leave a step out.',
    facts: ['For: a docs owner or enablement lead who keeps several guides in step', 'Decides: which pages promise an outcome without every step it needs', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: a claim and pages in, the missing steps out.',
  },
  '/apps/delivery-metrics/': {
    color: APPS,
    vid: '/assets/apps/delivery-metrics',
    start: [0, 0],
    alt: 'The real app: a table of finished changes is pasted in and the numbers for AI-assisted and other changes appear side by side, each marked lower, higher or about the same.',
    line: 'Paste a table of finished changes and see how AI-assisted ones compare with the rest on four plain numbers.',
    facts: ['For: a team lead or operations manager asked whether AI help is working', 'Decides: how merge time, review rounds, size and quick fixes compare, and whether a group is too small to compare', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: finished changes in, numbers side by side out.',
  },
  '/apps/form-template-linter/': {
    color: APPS,
    shots: '/assets/apps/form-template-linter',
    alt: 'The real app: print form templates and a field list are pasted in, and each template shows four checks (logo, fields, fonts and page number) with what to fix.',
    line: 'Paste print form templates and the fields your data has, and see which are missing a logo, use an unknown field, mix fonts or lack a page number.',
    facts: ['For: a support or operations lead who owns printed forms', 'Decides: which templates are safe to print, and what to fix in the rest', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: templates and fields in, four checks for each out.',
  },
  '/apps/test-evidence-pack/': {
    color: APPS,
    shots: '/assets/apps/test-evidence-pack',
    alt: 'The real app: test results and screenshots are loaded, and a PDF is built with a summary page and a page for each test with its status, proof and picture.',
    line: 'Load test results and screenshots and get one PDF: a summary page, then a page for each test with its status, proof and picture.',
    facts: ['For: a QA or release lead who has to hand over proof of a test run', 'Decides: what each test shows, as a word as well as a colour', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: results and screenshots in, one PDF out.',
  },
  '/apps/image-icon-slot-audit/': {
    color: APPS,
    shots: '/assets/apps/image-icon-slot-audit',
    alt: 'The real app: image and icon slots and size rules are pasted in, and the slots are listed worst first with what to fix, such as no label, a wrong size or shape, a shared file or no use.',
    line: 'Paste a line for each image or icon slot and your size rules, and see the worst slots first: no label, wrong size or shape, a shared file or no use.',
    facts: ['For: a designer, web editor or accessibility reviewer who owns the pictures on a page', 'Decides: which slots need a label, a new size or a clean-up, and in what order', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: slots and rules in, findings worst first out.',
  },
  '/apps/duration-balanced-shards/': {
    color: APPS,
    shots: '/assets/apps/duration-balanced-shards',
    alt: 'The real app: tests with their durations are pasted in, and each shard is shown for a split by test count and a balanced split, with the wall-clock time saved.',
    line: 'Paste tests with how long each takes, choose the number of shards, and see a balanced split next to the usual one, with the time saved.',
    facts: ['For: a QA or release lead whose test run waits for one slow shard', 'Decides: how to split tests so the shards finish together, and whether one long test sets the floor', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: tests and durations in, two splits and the time saved out.',
  },
  '/apps/tests-as-diagrams/': {
    color: APPS,
    shots: '/assets/apps/tests-as-diagrams',
    alt: 'The real app: test steps are pasted in, and a flow diagram is drawn beside its Mermaid text and a written version, with a decision shown as a diamond.',
    line: 'Paste the steps of a test, or a list of titles, and get a flow diagram, the same diagram as Mermaid text and a written version.',
    facts: ['For: a QA lead or trainer who explains tests to people who do not read code', 'Decides: what a test does, step by step, as a picture and as words', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: steps in, a diagram and its text out.',
  },
  '/apps/workflow-hygiene-check/': {
    color: APPS,
    shots: '/assets/apps/workflow-hygiene-check',
    alt: 'The real app: an issue export is pasted in, and the issues are listed worst first with what to fix, such as in progress with no owner, stale, done with no resolution or a missing field.',
    line: 'Paste an issue export and see the issues with no owner, stale work, a missing resolution or a blank required field, worst first.',
    facts: ['For: a team lead, support manager or project coordinator who owns a Jira or Linear board', 'Decides: which issues to assign, update, close properly or fill in, and in what order', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: an issue export in, a tidy-up list out.',
  },
  '/apps/sort-option-comparison/': {
    color: APPS,
    shots: '/assets/apps/sort-option-comparison',
    alt: 'The real app: clicks for two sort orders are pasted in, and the page shows both click rates, the gap with its range, the chance of a gap that big, and a plain answer.',
    line: 'Paste the clicks or ratings for two sort orders and see the gap, and whether it is bigger than noise, could be noise or rests on too little data.',
    facts: ['For: a product or merchandising owner who tests two ways of ordering a list', 'Decides: whether a difference in clicks or ratings is worth acting on, or needs more data', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: two sets of numbers in, a plain answer out.',
  },
  '/apps/shadow-mode-comparator/': {
    color: APPS,
    shots: '/assets/apps/shadow-mode-comparator',
    alt: 'The real app: the results of two versions are pasted in, and only the requests that differ are listed, grouped as changed result, number moved, missing, only in the new version or formatting only.',
    line: 'Paste what an old and a new version answered for the same requests and see only the ones that differ, grouped by the kind of difference.',
    facts: ['For: a release or platform owner checking a new version before it replaces the old one', 'Decides: which differences matter, and whether the new version is ready to take over', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: two result lists in, only the differences out.',
  },
  '/training/qa-automation-onboarding/': {
    color: TRAINING,
    line: 'Ten one-hour days take a tester who has never written code to a running Playwright test.',
    facts: ['Links checked 12 November', 'Owner: Iqrar Rizvi'],
    vid: '/assets/real/qa-onboarding',
    start: [2.1, 2.1],
    alt: 'A recording of the real course page. The units and the two-week schedule are shown, a day is picked, and the quiz is opened.',
    caption: 'The real page: the units, the two-week schedule and the quiz.',
  },
  '/training/git-workflow-guide/': {
    color: TRAINING,
    line: 'Four 30-minute sessions take a tester from no version control to a first pull request.',
    facts: ['Links checked 21 December', 'Owner: Iqrar Rizvi'],
    vid: '/assets/real/git-guide',
    start: [2.1, 2.2],
    alt: 'A recording of the real course page. The eight commands are shown, then a quiz question is answered wrongly and then rightly.',
    caption: 'The real page: the eight commands and a quiz question.',
  },
  '/training/jira-workflow-guide/': {
    color: TRAINING,
    line: 'Three 30-minute sessions on writing tickets that someone else can reproduce.',
    facts: ['Links checked 21 December', 'Owner: Iqrar Rizvi'],
    vid: '/assets/real/jira-guide',
    start: [2, 2.6],
    alt: 'A recording of the real course page. The six statuses are shown, then a quiz question is answered wrongly and then rightly.',
    caption: 'The real page: the six statuses and a quiz question.',
  },
  '/enablement/playbook/': {
    color: ENABLEMENT,
    line: 'Guides kept in Git, a review task for each product change, and practice before real cases.',
    facts: [],
    pills: ['Demo: Tasklane', 'For: a team that talks to customers', 'Parts: guides, workflow, simulator', 'Drafted with Claude, reviewed by Iqrar'],
    vid: '/assets/real/playbook',
    start: [2.2, 4.2],
    alt: 'A recording of the real playbook page. The jump link goes to the guides, and the Cannot Sign In guide is opened and read.',
    caption: 'The real page: the guides, and one guide opened.',
  },
  '/enablement/release-to-kb/': {
    color: ENABLEMENT,
    line: 'A merged customer-facing change opens a review task for the person who owns the guides.',
    facts: [],
    pills: ['Demo: Tasklane', 'Trigger: customer-facing PR', 'Human gate: owner review', 'Drafted with Claude, reviewed by Iqrar'],
    vid: '/assets/real/release-to-kb',
    start: [2, 3.2],
    alt: 'A recording of the real workflow page. An example review issue is shown, then the workflow file, then where to see it run.',
    caption: 'The real page: an example review issue and the workflow file.',
  },
  '/product-management/organizing-ideas/': {
    color: PRODUCT,
    line: "One person, far more ideas than time: how the list was cleaned, sorted and put in order.",
    facts: [],
    vid: '/assets/real/organizing-ideas',
    start: [2.1, 2.2],
    alt: 'A recording of the real case study. The result is shown, the changes drawer is opened, and the full version is read.',
    caption: 'The real page: the result, what I would change and the full version.',
  },
  '/product-management/testing-decisions/': {
    color: PRODUCT,
    line: "When test time is fixed, critical flows go first and the report says what was not reached.",
    facts: [],
    vid: '/assets/real/testing-decisions',
    start: [1.9, 2.1],
    alt: 'A recording of the real case study. The result is shown, the changes drawer is opened, and the full version is read.',
    caption: 'The real page: the result, what I would change and the full version.',
  },
  '/product-management/triaging-tickets/': {
    color: PRODUCT,
    line: "A rejected ticket gets one question, and the answer decides who fixes it.",
    facts: [],
    vid: '/assets/real/triaging-tickets',
    start: [2, 2],
    alt: 'A recording of the real case study. The result is shown, the changes drawer is opened, and the full version is read.',
    caption: 'The real page: the result, what I would change and the full version.',
  },
  '/product-management/changes-to-release-notes/': {
    color: PRODUCT,
    line: "Release notes are written for the builders. This brief starts with what the customer has to do.",
    facts: [],
    vid: '/assets/real/release-notes-brief',
    start: [1.9, 2.1],
    alt: 'A recording of the real case study. The result is shown, the changes drawer is opened, and the full version is read.',
    caption: 'The real page: the result, what I would change and the full version.',
  },
  '/writing/reminder-snooze/': {
    color: WRITING,
    line: 'The same facts, shaped for each reader.',
    meta: ['Tasklane', 'Reminder Snooze', 'Release 4.1', 'Drafted with Claude, reviewed by me.'],
    facts: [],
    vid: '/assets/real/reminder-snooze',
    start: [2, 1.9],
    alt: 'A recording of the real writing sample. The version for the support agent and the version for the manager are shown, and the changes drawer is opened.',
    caption: 'The real page: the versions for each reader, and what changed.',
  },
};

// The facts of an app page as a two-row strip: who it is for and what it gives (row one), its stack and a Local only badge (row two).
export const metaStrip = (facts) => {
  const [aud, out, stack, priv] = facts.map((f) => f.slice(f.indexOf(': ') + 2));
  const cell = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  return `<dl class="meta-strip">${cell('Audience', esc(aud))}${cell('Output', esc(out))}${cell('Stack', esc(stack))}${cell('Privacy', `<span class="badge">Local only</span> ${esc(priv)}`)}</dl>`;
};
const isApp = (url, hero) => url.startsWith('/apps/') && hero.facts.length === 4 && hero.facts[0].startsWith('For: ') && hero.facts[3].startsWith('Privacy: ');

// Moves the heading and the note into a panel beside the animation. Pages without an entry are unchanged.
export function withHero(html, url, note, art) {
  const hero = HEROES[url];
  if (!hero) return html;
  const h1 = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
  const noteHtml = `<p class="note">${esc(note)}</p>`;
  // The back link moves into the panel, right above the title.
  const crumb = (html.match(new RegExp('<p class="crumb">(?:(?!</p>)[\\s\\S])*</p>(?=' + h1.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')')) || [''])[0];
  if (!html.includes(crumb + h1 + noteHtml)) throw new Error(`${url}: no heading and note to build the top panel from`);
  const appText = `<div class="hero-text">${h1}<p class="lead">${esc(hero.line)}</p>${crumb}${metaStrip(hero.facts)}${noteHtml}</div>`;
  const text = isApp(url, hero) ? appText : `<div class="hero-text">${crumb}${h1}<p class="lead">${esc(hero.line)}</p>${hero.pills ? `<ul class="pills">${hero.pills.map((p) => { const i = p.indexOf(': '); return i > 0 ? `<li><b>${esc(p.slice(0, i))}:</b> ${esc(p.slice(i + 2))}</li>` : `<li>${esc(p)}</li>`; }).join('')}</ul>` : hero.meta ? `<p class="meta">${hero.meta.map(esc).join(' · ')}</p>` : `${hero.facts.length ? `<ul class="facts">${hero.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}${noteHtml}`}</div>`;
  // A page with a large illustration shows that one; the others show the small animation.
  // A recording comes in two files, one recorded in the light theme and one in the dark theme; the one that matches the theme shows.
  const recording = (f, st, cls) => `<video class="hero-big appvid ${cls}" muted playsinline preload="none" poster="${f}.png" style="background:url(${f}.png) center/cover no-repeat" data-start="${st}" aria-label="${esc(hero.alt)}" width="1200" height="630"><source src="${f}.webm" type="video/webm"></video>`;
  const shot = (f, cls) => `<img class="hero-big appvid ${cls}" src="${f}.png" alt="${esc(hero.alt)}" width="1280" height="800">`;
  const picture = hero.shots
    ? shot(hero.shots + '-light', 'vl') + shot(hero.shots + '-dark', 'vd')
    : hero.vid
    ? recording(hero.vid + '-light', hero.start[0], 'vl') + recording(hero.vid + '-dark', hero.start[1], 'vd')
    : hero.image
    ? `<img class="hero-big" src="${hero.image}" alt="${esc((fs.readFileSync(new URL('..' + hero.image, import.meta.url), 'utf8').match(/<desc[^>]*>([^<]+)<\/desc>/) || [, hero.alt])[1])}" width="1200" height="630">`
    : `<div class="thumb run" role="img" aria-label="${esc(hero.alt)}">${art(hero.art)}</div>`;
  const show = `<figure class="hero-art" style="--sc:${hero.color}">${picture}<figcaption>${esc(hero.caption)}${hero.vid || hero.shots ? '' : ' <span class="vbtns"><button type="button" class="replay">Replay</button></span>'}</figcaption></figure>`;
  // "At a Glance" heads both columns instead of sitting beside an empty heading.
  return html
    .replace(/<th>At a Glance<\/th>\s*<th><\/th>/, '<th colspan="2">At a Glance</th>')
    .replace(crumb + h1 + noteHtml, () => `<div class="hero">${text}</div>`);
}
