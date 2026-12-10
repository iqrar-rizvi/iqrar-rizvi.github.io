// A page listed here gets a top panel: one line and its facts on the left, an animation on the right.
import { esc } from './pages.mjs';

const TRAINING = '#7c3aed';
const ENABLEMENT = '#0f766e';
const PRODUCT = '#b45309';
const WRITING = '#be185d';

export const HEROES = {
  '/training/qa-automation-onboarding/': {
    color: TRAINING,
    line: 'Ten one-hour days take a tester who has never written code to a running Playwright test.',
    facts: ['Audience: all-level testers', 'Tools: VS Code, Copilot, Playwright', 'Length: 10 days, 1 hour a day'],
    alt: 'A Playwright test for signing in is typed line by line, then run in a terminal, where it passes.',
    caption: 'An example of the idea, not a recording of a real learner.',
    art: ['code', {
      file: 'login.spec.ts',
      lines: [
        '// Test: a user can sign in and see their dashboard',
        "test('user can sign in', async ({ page }) => {",
        "  await page.goto('/login');",
        "  await page.getByRole('button', { name: 'Sign in' }).click();",
        "  await expect(page.getByText('Dashboard')).toBeVisible();",
        '});',
      ],
      cmd: 'npx playwright test',
      res: '1 passed',
    }],
  },
  '/training/git-workflow-guide/': {
    color: TRAINING,
    line: 'Four 30-minute sessions take a tester from no version control to a first pull request.',
    facts: ['Audience: testers and analysts new to version control', 'Tools: Git, GitHub, VS Code', 'Length: 4 sessions of 30 minutes'],
    alt: 'Git commands are typed one by one: make a branch, save the work, and send it to GitHub.',
    caption: 'An example of the idea. The branch name and commit code are made up.',
    art: ['code', {
      file: 'terminal',
      lines: [
        '$ git switch -c add-login-check',
        "Switched to a new branch 'add-login-check'",
        '$ git add tests/login.spec.ts',
        '$ git commit -m "Add login check"',
        '[add-login-check 4f2a9c1] Add login check',
      ],
      cmd: 'git push -u origin add-login-check',
      res: 'Next: open a pull request on GitHub',
    }],
  },
  '/training/jira-workflow-guide/': {
    color: TRAINING,
    line: 'Three 30-minute sessions on writing tickets that someone else can reproduce.',
    facts: ['Audience: testers and analysts new to Jira', 'Tools: Jira (a free account is enough)', 'Length: 3 sessions of 30 minutes'],
    alt: 'A bug ticket is written line by line: summary, steps, expected and actual results, severity and evidence.',
    caption: 'An example of the idea, not a real ticket. The key, page and details are made up.',
    art: ['code', {
      file: 'HBL-11',
      lines: [
        'Login stays on the page after a correct password',
        '1. Open the Harbourline login page',
        '2. Enter a valid email and password',
        '3. Select Sign in',
        'Expected: the booking page opens',
        'Actual: the login page reloads with no message',
        'Severity: High, no customer can book',
        'Evidence: screen recording attached',
      ],
    }],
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
    line: "One person, far more ideas than time: how the list was cleaned, sorted and put in order.",
    facts: ["Method: Clean the list, sort three ways, bundle the small ones, date milestones","Key number: 29 of 171 first-choice ideas built (17%)","Read time: About 2 minutes"],
    alt: "Ideas slide into three groups by size: small, medium and large.",
    caption: "An illustration of the sorting step.",
    art: ['sort', { file: 'ideas plan', done: 'Sorted by size' }],
  },
  '/product-management/testing-decisions/': {
    color: PRODUCT,
    line: "When test time is fixed, critical flows go first and the report says what was not reached.",
    facts: ["Rule: Critical first, about 60/30/10 of the time, one whole workflow at a time","Output: A four-line release summary","Read time: About 2 minutes"],
    alt: "Three bars fill to show the split of test time: 60 percent critical, 30 percent medium and 10 percent low.",
    caption: "The rule of thumb from the case study, not a measurement.",
    art: ['split', { file: 'test time', rows: [['Critical', 60], ['Medium', 30], ['Low', 10]], done: 'Critical first' }],
  },
  '/product-management/triaging-tickets/': {
    color: PRODUCT,
    line: "A rejected ticket gets one question, and the answer decides who fixes it.",
    facts: ["Rule: Ask one thing: do the written acceptance criteria already say it?","Output: A label (spec gap or implementation gap) and the next step","Read time: About 2 minutes"],
    alt: "Rejected tickets drop into two groups: spec gap and implementation gap.",
    caption: "An illustration of the two labels. The tickets are made up.",
    art: ['bins', { file: 'ticket triage', cols: ['Spec gap', 'Implementation gap'] }],
  },
  '/product-management/changes-to-release-notes/': {
    color: PRODUCT,
    line: "Release notes are written for the builders. This brief starts with what the customer has to do.",
    facts: ["Rule: Ask one thing: does the customer have to do something?","Output: A one-page change brief, with the actions first","Read time: About 2 minutes"],
    alt: "Release notes, the question whether the customer must act, and the brief light up in turn.",
    caption: "An illustration of the method.",
    art: ['flow', { file: 'change-brief', n: ['Release notes', 'Customer acts?', 'Brief'], done: 'Actions first' }],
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
  if (!html.includes(h1 + noteHtml)) throw new Error(`${url}: no heading and note to build the top panel from`);
  const text = `<div class="hero-text">${h1}<p class="lead">${esc(hero.line)}</p><ul class="facts">${hero.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${noteHtml}</div>`;
  const show = `<figure class="hero-art" style="--sc:${hero.color}"><div class="thumb run" role="img" aria-label="${esc(hero.alt)}">${art(hero.art)}</div><figcaption>${esc(hero.caption)} <button type="button" class="replay">Replay</button></figcaption></figure>`;
  // "At a Glance" heads both columns instead of sitting beside an empty heading.
  return html
    .replace(/<th>At a Glance<\/th>\s*<th><\/th>/, '<th colspan="2">At a Glance</th>')
    .replace(h1 + noteHtml, () => `<div class="hero">${text}${show}</div>`);
}
