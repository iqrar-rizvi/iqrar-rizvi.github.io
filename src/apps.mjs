// A detail page for each small app: a top panel with a large picture, then what the app is for, how it
// decides and how it was checked. The app itself lives in its own repository, workbench, and opens
// from a button on the page.
import fs from 'node:fs';
import { pageShell, render, read, write, esc } from './pages.mjs';
import { withHero } from './heroes.mjs';
import { gatePreview } from './tiles.mjs';

export const APP_HOST = 'https://iqrar-rizvi.github.io/workbench/#/';
export const NOTE_APP = 'Built with Claude and reviewed by me. Every example is illustrative.';
// Release Triage is in the Projects panel on the home page; Release Gate is a tile under Operations.
const SECS = { 'release-triage': { label: 'Projects', anchor: 'try', key: 'apps' }, 'release-gate': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'release-test-plan': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'escalation-router': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'claim-finder': { label: 'Enablement', anchor: 'enablement', key: 'apps' }, 'omitted-steps': { label: 'Enablement', anchor: 'enablement', key: 'apps' }, 'alert-enrichment': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'delivery-metrics': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'form-template-linter': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'test-evidence-pack': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'workflow-hygiene-check': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'sort-option-comparison': { label: 'Operations', anchor: 'operations', key: 'apps' }, 'shadow-mode-comparator': { label: 'QA Automation', anchor: 'qa', key: 'apps' }, 'image-icon-slot-audit': { label: 'Projects', anchor: 'try', key: 'apps' }, 'duration-balanced-shards': { label: 'Projects', anchor: 'try', key: 'apps' }, 'tests-as-diagrams': { label: 'Projects', anchor: 'try', key: 'apps' } };

// The first three apps are parked in archive/apps. To bring one back, move its page to content/apps, its picture to assets/apps,
// its card and hero entry back, and list it here and in TRY.
export const APPS = [{ slug: 'release-triage' }, { slug: 'release-gate' }, { slug: 'release-test-plan' }, { slug: 'escalation-router' }, { slug: 'claim-finder' }, { slug: 'omitted-steps' }, { slug: 'alert-enrichment' }, { slug: 'delivery-metrics' }, { slug: 'form-template-linter' }, { slug: 'test-evidence-pack' }, { slug: 'image-icon-slot-audit' }, { slug: 'duration-balanced-shards' }, { slug: 'tests-as-diagrams' }, { slug: 'workflow-hygiene-check' }, { slug: 'sort-option-comparison' }, { slug: 'shadow-mode-comparator' }];

// The page each app is based on points back to it. These pages are built before the apps, so they are patched here.
const TRY = [
  ['/enablement/release-to-kb/', 'release-triage', 'Release Triage', 'Paste a release summary and see which notes, guides and macros it needs.'],
];

export function buildApps({ rail, favicon, art }) {
  const made = [];
  for (const { slug } of APPS) {
    const SEC = SECS[slug];
    const pageRail = rail
      .replace(/href="#/g, 'href="/#')
      .replace(`<a class="item" href="/#${SEC.anchor}"`, `<a class="item" aria-current="true" href="/#${SEC.anchor}"`);
    const url = `/apps/${slug}/`;
    const md = read(`content/apps/${slug}.md`);
    const title = md.match(/^# (.+)$/m)[1];
    const body = render(md);
    const h1 = body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
    const open = `<a class="ap-btn" href="${APP_HOST}${slug}" target="_blank" rel="noopener">Open the App <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`;
    // Release Gate pairs the button with a second link, to the package and its proofs.
    const more = slug === 'release-gate' ? ` <a class="ap-btn ap-alt" href="https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/release-gate" target="_blank" rel="noopener">View package and proofs <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>` : '';
    const crumb = `<p class="crumb">${open}${more}</p>`;
    let article = body.replace(h1, () => `${crumb}${h1}<p class="note">${esc(NOTE_APP)}</p>`);
    article = withHero(article, url, NOTE_APP, art);
    // A sample verdict right under the top panel, so the page shows what it makes before it explains it.
    if (slug === 'release-gate') {
      if (!article.includes('</div></div>\n')) throw new Error('release-gate: no top panel to put the sample verdict under');
      article = article.replace('</div></div>\n', (end) => end + `<figure class="rg-preview t2">${gatePreview()}<figcaption>A sample verdict from the real package: the example is release 1.4.0, stopped by one failing check.</figcaption></figure>\n`);
    }
    // The Open the App button sits in the crumb row, above the title. The left list already says where the page sits.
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
