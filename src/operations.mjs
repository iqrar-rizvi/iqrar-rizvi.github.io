// A detail page for each platform package shown under Operations (Upload Audit, Rollout Gate and AP Controls). It is built like an app page,
// with the buttons above the title, but it has no top panel and no app to open: the first button opens a checked-in sample
// of the package's own output (assets/<slug>/sample-dashboard.html or sample-report.html), the second opens the package on GitHub.
import { pageShell, render, read, write, esc } from './pages.mjs';

export const NOTE_PACKAGE = 'Built with Claude and reviewed by me. Every example is invented.';
const SEC = { label: 'Operations', anchor: 'operations' };
const PACKAGES = [
  { slug: 'upload-audit', sample: '/assets/upload-audit/sample-dashboard.html', sampleLabel: 'Open The Sample Dashboard', repo: 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/upload-audit' },
  { slug: 'rollout-gate', sample: '/assets/rollout-gate/sample-report.html', sampleLabel: 'Open The Sample Report', repo: 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/rollout-gate' },
  { slug: 'ap-controls', sample: '/assets/ap-controls/sample-report.html', sampleLabel: 'Open The Sample Report', repo: 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/ap-controls' },
];

export function buildOperations({ rail, favicon }) {
  const made = [];
  const pageRail = rail
    .replace(/href="#/g, 'href="/#')
    .replace(`<a class="item" href="/#${SEC.anchor}"`, `<a class="item" aria-current="true" href="/#${SEC.anchor}"`);
  for (const p of PACKAGES) {
    const url = `/operations/${p.slug}/`;
    const md = read(`content/operations/${p.slug}.md`);
    const title = md.match(/^# (.+)$/m)[1];
    const body = render(md);
    const h1 = body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
    const hint = '<span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span>';
    const crumb = `<p class="crumb"><a class="ap-btn" href="${p.sample}" target="_blank" rel="noopener">${esc(p.sampleLabel)} ${hint}</a> <a class="ap-btn ap-alt" href="${p.repo}" target="_blank" rel="noopener">View Package And Proofs ${hint}</a></p>`;
    const article = body.replace(h1, () => `${crumb}${h1}<p class="note">${esc(NOTE_PACKAGE)}</p>`);
    write(`.${url}index.html`, pageShell({ title, rail: pageRail, favicon, article, sec: SEC }));
    made.push({ url, title, section: 'operations' });
  }
  return made;
}
