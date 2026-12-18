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
  const withHead = (html, crumb, extra = '') => {
    const m = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/);
    return html.replace(m[0], () => `${crumb ? `<p class="crumb">${crumb}</p>` : ''}${m[0]}${extra}<p class="note">${esc(NOTE)}</p>`);
  };
  // A page one level down has no back link: the left list already shows its section. A page two levels down links to its parent.
  const sectionCrumb = '';
  const playbookCrumb = `<a href="${PLAYBOOK}">&larr; Playbook</a>`;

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
      const metaLine = `<p class="meta">Owner: ${esc(meta.owner)} · Last reviewed: ${esc(meta.last_reviewed)} · Applies to: ${esc(meta.applies_to)}</p>`;
      const source = `<p class="source"><a href="${REPO}/blob/main/playbook/${dir}/${file}" target="_blank" rel="noopener">View this guide's source on GitHub</a></p>`;
      emit(url, title, withHead(html, playbookCrumb, metaLine) + source);
    }
  }

  // Changelog.
  {
    const body = read('content/enablement/changelog.md');
    const html = render(body, '', '', rewriter(''));
    const source = `<p class="source"><a href="${REPO}/blob/main/playbook/CHANGELOG.md" target="_blank" rel="noopener">View the changelog source on GitHub</a></p>`;
    emit(`${PLAYBOOK}changelog/`, 'Changelog', withHead(html, playbookCrumb) + source);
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
