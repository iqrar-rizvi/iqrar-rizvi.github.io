// A detail page for each small app: a top panel with a large picture, then what the app is for, how it
// decides and how it was checked. The app itself lives in its own repository, small-apps, and opens
// from a button on the page.
import fs from 'node:fs';
import { pageShell, render, read, write, esc } from './pages.mjs';
import { withHero } from './heroes.mjs';

export const APP_HOST = 'https://iqrar-rizvi.github.io/small-apps/#/';
export const NOTE_APP = 'Built with Claude and reviewed by me. Every example is invented.';
const SEC = { label: 'Apps', anchor: 'apps' };

export const APPS = [{ slug: 'rubric-calculator' }, { slug: 'release-issue-previewer' }, { slug: 'bug-ticket-checker' }];

// The page each app is based on points back to it. These pages are built before the apps, so they are patched here.
const TRY = [
  ['/training/qa-automation-onboarding/scoring-guide/', 'rubric-calculator', 'Day 10 Rubric Calculator', 'Score a learner on the five criteria and see the total and the next step.'],
  ['/enablement/release-to-kb/', 'release-issue-previewer', 'Release-to-KB Issue Previewer', 'Fill in three answers and preview the review issue the workflow opens.'],
  ['/training/jira-workflow-guide/', 'bug-ticket-checker', 'Bug Ticket Completeness Checker', 'Paste a draft ticket and see which of the six parts are missing.'],
];

export function buildApps({ rail, favicon, art }) {
  const pageRail = rail
    .replace(/href="#/g, 'href="/#')
    .replace(`<a class="item" href="/#${SEC.anchor}"`, `<a class="item" aria-current="true" href="/#${SEC.anchor}"`);
  const made = [];
  for (const { slug } of APPS) {
    const url = `/apps/${slug}/`;
    const md = read(`content/apps/${slug}.md`);
    const title = md.match(/^# (.+)$/m)[1];
    const body = render(md);
    const h1 = body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
    const crumb = `<p class="crumb"><a href="/#${SEC.anchor}">&larr; ${SEC.label}</a></p>`;
    const open = `<p class="ap-open"><a class="ap-btn" href="${APP_HOST}${slug}" target="_blank" rel="noopener">Open the App <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a></p>`;
    let article = body.replace(h1, () => `${crumb}${h1}<p class="note">${esc(NOTE_APP)}</p>`);
    article = withHero(article, url, NOTE_APP, art);
    // The button sits right under the top panel.
    article = article.replace(/(<div class="hero">[\s\S]*?<\/figure><\/div>)/, (m) => m + open);
    write(`.${url}index.html`, pageShell({ title, rail: pageRail, favicon, article, sec: SEC }));
    made.push({ url, title, section: 'apps' });
  }
  for (const [url, slug, title, line] of TRY) {
    const f = new URL(`..${url}index.html`, import.meta.url);
    const html = fs.readFileSync(f, 'utf8');
    const box = `<aside class="ap-try" aria-label="Try the app"><b>Try the App</b><a href="/apps/${slug}/">${esc(title)}</a><span>${esc(line)}</span></aside>\n`;
    if (!html.includes('</article>')) throw new Error(`${url}: no article to add the app link to`);
    fs.writeFileSync(f, html.replace('</article>', () => box + '</article>'));
  }
  return made;
}
