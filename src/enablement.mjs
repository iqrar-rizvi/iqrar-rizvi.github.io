// Builds the Enablement pages: the playbook (index, guides, changelog) and the release-to-knowledge-base workflow.
import fs from 'node:fs';
import { render, pageShell, read, write, esc, NOTE_GUIDES as NOTE } from './pages.mjs';
import { withHero } from './heroes.mjs';

const root = new URL('../', import.meta.url);
const SEC = { dir: 'enablement', label: 'Enablement', anchor: 'enablement' };
const REPO = 'https://github.com/rizvihiqrar/success-enablement-playbook';
const GROUPS = [
  ['onboarding', 'Onboarding'],
  ['release-notes', 'Release Notes'],
  ['troubleshooting', 'Troubleshooting'],
];

const PLAYBOOK = '/enablement/playbook/';
// Guides that belong to a story told on another page: the page before and the page after.
const PAIRS = {
  'reminders-not-arriving': {
    prev: { href: '/writing/reminder-snooze/', title: 'One Change, Three Readers' },
    next: { href: '/enablement/release-to-kb/', title: 'Release to Knowledge Base' },
  },
};

function frontMatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: md };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: md.slice(m[0].length) };
}

// '../troubleshooting/x.md' written inside playbook/<group>/ becomes a site address.
function rewriter(fromDir) {
  return (href) => {
    const [p, hash] = href.split('#');
    if (!p.endsWith('.md')) return href;
    const parts = (fromDir ? fromDir.split('/') : []).concat(p.split('/'));
    const out = [];
    for (const seg of parts) {
      if (seg === '..') out.pop();
      else if (seg !== '.') out.push(seg);
    }
    const target = out.join('/').replace(/\.md$/, '');
    const url = target === 'CHANGELOG' ? `${PLAYBOOK}changelog/` : `${PLAYBOOK}${target}/`;
    return url + (hash ? `#${hash}` : '');
  };
}

function withIncludes(md) {
  return md.replace(/\{\{file:([^}]+)\}\}/g, (_, f) => read(`content/enablement/${f}`).trimEnd());
}

function page({ title, article, rail, favicon }) {
  return pageShell({ title, rail, favicon, article, sec: SEC });
}

export function buildEnablement({ rail, favicon, art }) {
  const pageRail = rail
    .replace(/href="#/g, 'href="/#')
    .replace(`<a class="item" href="/#${SEC.anchor}"`, `<a class="item" aria-current="true" href="/#${SEC.anchor}"`);
  const made = [];
  const emit = (url, title, article) => {
    write(`.${url}index.html`, page({ title, article, rail: pageRail, favicon }));
    made.push({ url, title, section: SEC.dir });
  };
  // A link to another site opens in a new tab, says so to a screen reader, and shows the arrow.
  const external = (href, text) => `<a class="ext" href="${href}" target="_blank" rel="noopener noreferrer">${text} <span aria-hidden="true">&#8599;</span><span class="sr-only"> (opens in a new tab)</span></a>`;
  // The facts pills end with the same two on every page that has them: the demo product and who wrote the page.
  const DEMO = '<li><b>Demo:</b> Tasklane</li><li>Drafted with Claude, reviewed by Iqrar</li>';
  const withHead = (html, crumb, extra = '', lead = true) => {
    const m = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/);
    // A guide opens like the writing sample: the title, its first sentence in bold, then one line of facts. A page with a top panel keeps its order.
    let intro = '';
    if (extra && lead) html = html.replace(/(<\/h1>)\s*<p>([\s\S]*?)<\/p>/, (_, h, p) => { intro = `<p class="lead">${p}</p>`; return h; });
    // With a row of pills, the demo product and the drafting note are two of the pills, so there is no separate sentence.
    const note = extra ? '' : `<p class="note">${esc(NOTE)}</p>`;
    return html.replace(m[0], () => `${crumb ? `<p class="crumb">${crumb}</p>` : ''}${m[0]}${intro}${extra}${note}`);
  };
  // A page one level down has no back link: the left list already shows its section. A page two levels down links to its parent.
  const sectionCrumb = '';
  const playbookCrumb = `<a href="/#enablement">Enablement</a> / <a href="${PLAYBOOK}">Playbook</a>`;

  // Guides, in group order.
  const guides = [];
  for (const [dir, label] of GROUPS) {
    const folder = new URL(`content/enablement/playbook/${dir}/`, root);
    for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.md')).sort()) {
      const { meta, body } = frontMatter(read(`content/enablement/playbook/${dir}/${file}`));
      const slug = file.replace(/\.md$/, '');
      const title = body.match(/^# (.+)$/m)[1];
      const url = `${PLAYBOOK}${dir}/${slug}/`;
      if (!meta.summary) throw new Error(`${dir}/${file} has no summary line`);
      guides.push({ dir, label, slug, title, url, meta });
      const html = render(body, '', '', rewriter(dir));
      const src = `${REPO}/blob/main/playbook/${dir}/${file}`;
      const metaLine = `<div class="meta mpills"><ul class="pills"><li><b>Owner:</b> ${esc(meta.owner)}</li><li><b>Last reviewed:</b> ${esc(meta.last_reviewed)}</li><li><b>Applies to:</b> ${esc(meta.applies_to)}</li>${DEMO}<li>${external(src, 'View source')}</li></ul></div>`;
      guides[guides.length - 1].page = { html, metaLine, src };
    }
  }
  // A guide ends with a strip to the guide before and after it, in playbook order, and the source on GitHub.
  // Where a guide belongs to a story told on another page, that page is the neighbour (PAIRS).
  guides.forEach((g, i) => {
    const pair = PAIRS[g.slug] || {};
    const prev = pair.prev || (guides[i - 1] && { href: guides[i - 1].url, title: guides[i - 1].title });
    const next = pair.next || (guides[i + 1] && { href: guides[i + 1].url, title: guides[i + 1].title });
    const pager = `<nav class="pager" aria-label="Next and previous guide">${prev ? `<a class="prev" href="${prev.href}">&larr; Previous: ${esc(prev.title)}</a>` : '<span></span>'}${external(g.page.src, 'Source: GitHub Markdown')}${next ? `<a class="next" href="${next.href}">Next: ${esc(next.title)} &rarr;</a>` : '<span></span>'}</nav>`;
    emit(g.url, g.title, withHead(g.page.html, playbookCrumb, g.page.metaLine) + pager);
  });

  // Changelog.
  {
    const body = read('content/enablement/changelog.md');
    const html = render(body, '', '', rewriter(''));
    emit(`${PLAYBOOK}changelog/`, 'Changelog', withHead(html, playbookCrumb, `<div class="meta mpills"><ul class="pills">${DEMO}<li>${external(`${REPO}/blob/main/playbook/CHANGELOG.md`, 'View source')}</li></ul></div>`, false) + '');
  }

  // The first safe import lesson: a summary page that links to the lesson in the playbook repository. It is a practice lesson, not a ninth guide, so it is not in the guide table.
  {
    const md = read('content/enablement/safe-import.md');
    const url = '/enablement/safe-import/';
    const src = `${REPO}/blob/main/playbook/onboarding/safe-import/first-safe-import.md`;
    const metaLine = `<div class="meta mpills"><ul class="pills">${DEMO}<li>${external(src, 'View source')}</li></ul></div>`;
    const html = render(md, '', '').replace(/<th>At a Glance<\/th>\s*<th><\/th>/, '<th colspan="2">At a Glance</th>');
    const prev = { href: `${PLAYBOOK}onboarding/customer-migration-playbook/`, title: 'Customer Migration And Adoption Playbook' };
    const pager = `<nav class="pager" aria-label="Next and previous guide"><a class="prev" href="${prev.href}">&larr; Previous: ${esc(prev.title)}</a>${external(src, 'Source: GitHub Markdown')}<span></span></nav>`;
    emit(url, 'Your First Safe Import', withHead(html, playbookCrumb, metaLine) + pager);
  }

  // Playbook index, with the guide table.
  {
    let table = '';
    for (const [dir, label] of GROUPS) {
      table += `### ${label}\n\n| Guide | Owner | Last reviewed | Applies to |\n| --- | --- | --- | --- |\n`;
      for (const g of guides.filter((x) => x.dir === dir)) table += `| [${g.title}](${g.url})<br><small>${g.meta.summary.replaceAll('|', '\\|')}</small> | ${g.meta.owner} | ${g.meta.last_reviewed} | ${g.meta.applies_to} |\n`;
      table += '\n';
    }
    table += 'Every release note is listed in the [changelog](/enablement/playbook/changelog/).\n';
    const md = read('content/enablement/playbook.md').replace('{{GUIDES}}', () => table);
    emit(PLAYBOOK, 'Success Enablement Playbook', withHero(withHead(render(md, '', ''), sectionCrumb), PLAYBOOK, NOTE, art));
  }

  // Workflow page.
  {
    const md = withIncludes(read('content/enablement/release-to-kb.md'));
    const url = '/enablement/release-to-kb/';
    emit(url, 'Release-to-Knowledge-Base Workflow', withHero(withHead(render(md, '', ''), sectionCrumb), url, NOTE, art));
  }
  return made;
}
