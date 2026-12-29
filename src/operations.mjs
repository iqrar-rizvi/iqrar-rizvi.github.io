// A detail page for each platform package or playbook piece that has a checked-in sample: four under Operations (Upload Audit, Rollout Gate,
// AP Controls and Schema Docs) and two under Enablement (Enablement Trackers and Support Knowledge Base Starter). It is built like an app page,
// with the buttons above the title, but it has no top panel and no app to open: the first button opens a checked-in sample
// of the package's own output (assets/<slug>/...), the second opens the package or the guide on GitHub.
import { pageShell, render, read, write, esc } from './pages.mjs';

export const NOTE_PACKAGE = 'Built with Claude and reviewed by me. Every example is invented.';
const SECTIONS = {
  operations: { label: 'Operations', anchor: 'operations' },
  enablement: { label: 'Enablement', anchor: 'enablement' },
};
const PLATFORM = 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/';
const PLAYBOOK = 'https://github.com/rizvihiqrar/success-enablement-playbook/tree/main/playbook/';
const PACKAGES = [
  { area: 'operations', slug: 'upload-audit', sample: '/assets/upload-audit/sample-dashboard.html', sampleLabel: 'Open The Sample Dashboard', repo: `${PLATFORM}upload-audit` },
  { area: 'operations', slug: 'rollout-gate', sample: '/assets/rollout-gate/sample-report.html', sampleLabel: 'Open The Sample Report', repo: `${PLATFORM}rollout-gate` },
  { area: 'operations', slug: 'ap-controls', sample: '/assets/ap-controls/sample-report.html', sampleLabel: 'Open The Sample Report', repo: `${PLATFORM}ap-controls` },
  { area: 'operations', slug: 'schema-docs', sample: '/assets/schema-docs/sample-dictionary.html', sampleLabel: 'Open The Sample Report', repo: `${PLATFORM}schema-docs` },
  { area: 'operations', slug: 'devops-roadmap', repoLabel: 'View The Packages On GitHub', repo: PLATFORM.replace('/packages/', '/packages') },
  { area: 'enablement', slug: 'enablement-trackers', sample: '/assets/enablement-trackers/sample/index.html', sampleLabel: 'Open The Sample Report', repo: `${PLATFORM}enablement-trackers` },
  { area: 'enablement', slug: 'knowledge-base', sample: '/assets/knowledge-base/sample-search.html', sampleLabel: 'Open The Sample Report', repoLabel: 'View The Guide And Proofs', repo: `${PLAYBOOK}knowledge-base` },
];

import { fillDevops } from './devops.mjs';

export function buildOperations({ rail, favicon }) {
  const made = [];
  for (const p of PACKAGES) {
    const SEC = SECTIONS[p.area];
    const pageRail = rail
      .replace(/href="#/g, 'href="/#')
      .replace(`<a class="item" href="/#${SEC.anchor}"`, `<a class="item" aria-current="true" href="/#${SEC.anchor}"`);
    const url = `/${p.area}/${p.slug}/`;
    const md = fillDevops(read(`content/${p.area}/${p.slug}.md`));
    const title = md.match(/^# (.+)$/m)[1];
    const body = render(md);
    const h1 = body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
    const hint = '<span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span>';
    const crumb = `<p class="crumb">${p.sample ? `<a class="ap-btn" href="${p.sample}" target="_blank" rel="noopener">${esc(p.sampleLabel)} ${hint}</a> ` : ''}<a class="ap-btn${p.sample ? ' ap-alt' : ''}" href="${p.repo}" target="_blank" rel="noopener">${esc(p.repoLabel || 'View Package And Proofs')} ${hint}</a></p>`;
    const article = body.replace(h1, () => `${crumb}${h1}<p class="note">${esc(NOTE_PACKAGE)}</p>`);
    write(`.${url}index.html`, pageShell({ title, rail: pageRail, favicon, article, sec: SEC }));
    made.push({ url, title, section: p.area });
  }
  return made;
}
