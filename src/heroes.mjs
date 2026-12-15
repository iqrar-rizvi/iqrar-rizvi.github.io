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
    video: '/assets/apps/release-triage.webm',
    poster: '/assets/apps/release-triage.png',
    start: 0.3,
    alt: 'A recording of the real app. A release summary is typed in, the Customers and Support boxes are ticked, and a checklist fills in with the release note, the knowledge base update, the support macro and the training note, each with a reason and a first step.',
    line: 'Paste a release summary, tick who is affected, and see the release note, KB update, support macro and training note it needs.',
    facts: ['For: an enablement or support lead after a release', 'Decides: which writing is needed, and for whom', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: a release is typed in, two groups are ticked, and the checklist fills in.',
  },
  '/apps/release-gate/': {
    color: APPS,
    video: '/assets/apps/release-gate.webm',
    poster: '/assets/apps/release-gate.png',
    start: 0.1,
    alt: 'A recording of the real app. The results of the smoke tests, the API contract check and the performance run are entered, and the verdict changes to Go or No-Go with a reason for each check.',
    line: 'Enter the check results and see whether a release can ship, and why not if it cannot.',
    facts: ['For: a QA or release lead before a release', 'Decides: go or no-go, with the reasons', 'Stack: React and Vite, installable', 'Privacy: runs in your browser, nothing is sent'],
    caption: 'The real app: results are entered and the verdict says Go or No-Go.',
  },
  '/training/qa-automation-onboarding/': {
    color: TRAINING,
    line: 'Ten one-hour days take a tester who has never written code to a running Playwright test.',
    facts: ['Audience: all-level testers', 'Tools: VS Code, Copilot, Playwright', 'Length: 10 days, 1 hour a day'],
    alt: 'Four numbered steps of a course outline appear one after another.',
    caption: 'An illustration of the course, one step after another.',
    art: ['outline', { file: 'course outline' }],
  },
  '/training/git-workflow-guide/': {
    color: TRAINING,
    line: 'Four 30-minute sessions take a tester from no version control to a first pull request.',
    facts: ['Audience: testers and analysts new to version control', 'Tools: Git, GitHub, VS Code', 'Length: 4 sessions of 30 minutes'],
    alt: 'Branch, commit and pull request light up in turn.',
    caption: 'An illustration of the steps a learner practises.',
    art: ['flow', { file: 'git practice', n: ['Branch', 'Commit', 'Pull request'], done: 'Reviewed' }],
  },
  '/training/jira-workflow-guide/': {
    color: TRAINING,
    line: 'Three 30-minute sessions on writing tickets that someone else can reproduce.',
    facts: ['Audience: testers and analysts new to Jira', 'Tools: Jira (a free account is enough)', 'Length: 3 sessions of 30 minutes'],
    alt: 'A ticket moves from To do to In progress to Done.',
    caption: 'A simplified view. The practice project has six statuses.',
    art: ['flow', { file: 'bug ticket', n: ['To do', 'In progress', 'Done'], done: 'Reproducible' }],
  },
  '/enablement/playbook/': {
    color: ENABLEMENT,
    line: 'Guides kept in Git, a review task for each product change, and practice before real cases.',
    facts: ['For: a team that talks to customers', 'Parts: written guides, a workflow and a simulator', 'Product: Tasklane'],
    alt: 'Three kinds of guide, onboarding, release notes and troubleshooting, are each marked as reviewed.',
    caption: 'An illustration of how the guides are kept current.',
    art: ['docs', { file: 'playbook/', t: ['Onboarding', 'Release notes', 'Troubleshooting'], done: 'All reviewed' }],
  },
  '/enablement/release-to-kb/': {
    color: ENABLEMENT,
    line: 'A merged customer-facing change opens a review task for the person who owns the guides.',
    facts: ['Starts with: a pull request labelled customer-facing', 'Opens: a review issue with a draft and a checklist', 'Finished by: a person who checks, edits and closes it'],
    alt: 'A labelled pull request is merged, and a review issue is opened for the owner.',
    caption: 'An illustration of the workflow.',
    art: ['flow', { file: 'release-to-kb.yml', n: ['Labelled PR', 'Merged', 'Review issue'], done: 'Owner notified' }],
  },
  '/product-management/organizing-ideas/': {
    color: PRODUCT,
    image: '/assets/product-management/01-prioritizing.svg',
    line: "One person, far more ideas than time: how the list was cleaned, sorted and put in order.",
    facts: ["Method: Clean the list, sort three ways, bundle the small ones, date milestones","Key number: 29 of 171 first-choice ideas built (17%)","Read time: About 2 minutes"],
    caption: "An illustration of the case study.",
  },
  '/product-management/testing-decisions/': {
    color: PRODUCT,
    image: '/assets/product-management/02-testing.svg',
    line: "When test time is fixed, critical flows go first and the report says what was not reached.",
    facts: ["Rule: Critical first, about 60/30/10 of the time, one whole workflow at a time","Output: A four-line release summary","Read time: About 2 minutes"],
    caption: "The rule of thumb from the case study, not a measurement.",
  },
  '/product-management/triaging-tickets/': {
    color: PRODUCT,
    image: '/assets/product-management/03-rejected-ticket-triage.svg',
    line: "A rejected ticket gets one question, and the answer decides who fixes it.",
    facts: ["Rule: Ask one thing: do the written acceptance criteria already say it?","Output: A label (spec gap or implementation gap) and the next step","Read time: About 2 minutes"],
    caption: "An illustration of the two labels. The tickets are made up.",
  },
  '/product-management/changes-to-release-notes/': {
    color: PRODUCT,
    image: '/assets/product-management/08-release-notes-to-a-change-brief.svg',
    line: "Release notes are written for the builders. This brief starts with what the customer has to do.",
    facts: ["Rule: Ask one thing: does the customer have to do something?","Output: A one-page change brief, with the actions first","Read time: About 2 minutes"],
    caption: "An illustration of the method.",
  },
  '/writing/reminder-snooze/': {
    color: WRITING,
    line: 'The same facts, shaped for each reader.',
    facts: ['Starts with: a one-line raw note', 'Product: Tasklane', 'Change: Reminder Snooze'],
    alt: 'One change is written up three times, for the customer, the support agent and the manager.',
    caption: 'An illustration of the sample below.',
    art: ['docs', { file: 'reminder-snooze.md', t: ['Customer', 'Support agent', 'Manager'], done: 'Same facts' }],
  },
};

// Moves the heading and the note into a panel beside the animation. Pages without an entry are unchanged.
export function withHero(html, url, note, art) {
  const hero = HEROES[url];
  if (!hero) return html;
  const h1 = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
  const noteHtml = `<p class="note">${esc(note)}</p>`;
  // The back link moves into the panel, right above the title.
  const crumb = (html.match(new RegExp('<p class="crumb">(?:(?!</p>)[\\s\\S])*</p>(?=' + h1.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')')) || [''])[0];
  if (!html.includes(crumb + h1 + noteHtml)) throw new Error(`${url}: no heading and note to build the top panel from`);
  const text = `<div class="hero-text">${crumb}${h1}<p class="lead">${esc(hero.line)}</p><ul class="facts">${hero.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${noteHtml}</div>`;
  // A page with a large illustration shows that one; the others show the small animation.
  const picture = hero.video
    ? `<video class="hero-big appvid" muted playsinline preload="metadata" poster="${hero.poster}" data-start="${hero.start || 0}" aria-label="${esc(hero.alt)}" width="1200" height="630"><source src="${hero.video}" type="video/webm"></video>`
    : hero.image
    ? `<img class="hero-big" src="${hero.image}" alt="${esc((fs.readFileSync(new URL('..' + hero.image, import.meta.url), 'utf8').match(/<desc[^>]*>([^<]+)<\/desc>/) || [, hero.alt])[1])}" width="1200" height="630">`
    : `<div class="thumb run" role="img" aria-label="${esc(hero.alt)}">${art(hero.art)}</div>`;
  const show = `<figure class="hero-art" style="--sc:${hero.color}">${picture}<figcaption>${esc(hero.caption)}${hero.video ? '' : ' <span class="vbtns"><button type="button" class="replay">Replay</button></span>'}</figcaption></figure>`;
  // "At a Glance" heads both columns instead of sitting beside an empty heading.
  return html
    .replace(/<th>At a Glance<\/th>\s*<th><\/th>/, '<th colspan="2">At a Glance</th>')
    .replace(crumb + h1 + noteHtml, () => `<div class="hero">${text}${show}</div>`);
}
