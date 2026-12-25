// Builds one short page and one full page per case study from content/<section>/*.md.
import fs from 'node:fs';
import { lightSvg } from './light-svg.mjs';
import { createHash } from 'node:crypto';
import { HEROES, withHero } from './heroes.mjs';
import { fillIdeas } from './ideas.mjs';
import { withChanges, withFlowDrawer, withSteps, withRouting, withSizeBar, withSections } from './design.mjs';
import { highlight } from './highlight.mjs';
import { header } from './chrome.mjs';
import { Marked } from 'marked';
import { gfmHeadingId } from 'marked-gfm-heading-id';

const root = new URL('../', import.meta.url);
export const read = (p) => fs.readFileSync(new URL(p, root), 'utf8').replaceAll('\r\n', '\n');
export const write = (p, s) => {
  const u = new URL(p, root);
  fs.mkdirSync(new URL('.', u), { recursive: true });
  fs.writeFileSync(u, s);
};

export const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const NOTE = 'Drafted with Claude from my own project data, and reviewed by me.';
export const NOTE_GUIDES = 'Drafted with Claude and reviewed by me. Tasklane is an imaginary product.';

// The slug is the page address, so a card can link to it and a renamed heading cannot move the page.
const SECTIONS = [
  {
    dir: 'product-management',
    label: 'Operations',
    anchor: 'operations',
    files: [
      { md: '01-prioritizing-the-ideas-plan', svg: '01-prioritizing', slug: 'organizing-ideas' },
      { md: '02-deciding-what-to-test-when-time-is-short', svg: '02-testing', slug: 'testing-decisions' },
      { md: '03-rejected-ticket-triage', svg: '03-rejected-ticket-triage', slug: 'triaging-tickets', note: 'Drafted with Claude and reviewed by me.' },
      { md: '08-release-notes-to-a-change-brief', svg: '08-release-notes-to-a-change-brief', slug: 'changes-to-release-notes', note: 'Drafted with Claude and reviewed by me.' },
    ],
  },
];

export function render(md, fullHref, diagramBase, rewrite = (h) => h) {
  let n = 0;
  const marked = new Marked();
  marked.use(gfmHeadingId());
  marked.use({
    renderer: {
      code({ text, lang }) {
        if (lang === 'mermaid') {
          n++;
          if (!diagramBase) throw new Error('A mermaid block needs a diagram folder; render it with npm run diagrams first');
          const svg = read(`${diagramBase}-${n}.svg`).trim();
          return `<figure class="diagram" role="group" aria-label="Diagram">${svg}<details><summary>Diagram as text</summary><pre tabindex="0">${esc(text)}</pre></details></figure>`;
        }
        return `<pre tabindex="0"><code${lang ? ` class="language-${esc(lang)}"` : ''}>${(lang && highlight(text, lang)) || esc(text)}</code></pre>`;
      },
      checkbox({ checked }) {
        return `<span aria-hidden="true">${checked ? '☑' : '☐'}</span><span class="sr-only">${checked ? 'Done: ' : 'To do: '}</span> `;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const ext = /^https?:/.test(href);
        if (!ext) href = rewrite(href);
        return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      },
    },
  });
  let src = md.replace(/<!--\s*\/?site:[^>]*-->\n?/g, '');
  if (fullHref) src = src.replace(/\]\(full\/[^)]+\.md\)/g, `](${fullHref})`);
  return marked
    .parse(src)
    .replace(
      /<table>[\s\S]*?<\/table>/g,
      (t) => `<div class="tablewrap" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens">${t}</div>`
    );
}

export function buildPages({ rail, favicon, art }) {
  const made = [];
  for (const sec of SECTIONS) {
    const pageRail = rail
      .replace(/href="#/g, 'href="/#')
      .replace(`<a class="item" href="/#${sec.anchor}"`, `<a class="item" aria-current="true" href="/#${sec.anchor}"`);
    for (const f of sec.files) {
      const shortMd = fillIdeas(read(`content/${sec.dir}/${f.md}.md`));
      const fullMd = fillIdeas(read(`content/${sec.dir}/full/${f.md}.md`));
      const h1 = shortMd.match(/^# (.+)$/m)[1];
      const svg = read(`assets/${sec.dir}/${f.svg}.svg`);
      const alt = (svg.match(/<desc[^>]*>([^<]+)<\/desc>/) || [, h1])[1];
      const base = `/${sec.dir}/${f.slug}/`;
      const tall = (svg.match(/viewBox="0 0 1200 (\d+)"/) || [, 630])[1];
      const heroSrc = (name, markup) => `/assets/${sec.dir}/${name}.svg?v=${createHash('sha1').update(markup).digest('hex').slice(0, 8)}`;
      const lightMarkup = lightSvg(svg);
      write(`assets/${sec.dir}/${f.svg}-light.svg`, lightMarkup);
      // Two pictures, one shown per theme (the same l/d swap as the app screenshots); the dark file is the source.
      const img = `<img class="hero-img l" src="${heroSrc(`${f.svg}-light`, lightMarkup)}" alt="${alt}" width="1200" height="${tall}"><img class="hero-img d" src="${heroSrc(f.svg, svg)}" alt="${alt}" width="1200" height="${tall}">`;
      for (const kind of ['short', 'full']) {
        const md = kind === 'short' ? shortMd : fullMd;
        const body = render(md, `${base}full/`, `content/${sec.dir}/diagrams/${f.md}`);
        const m = body.match(/<h1[^>]*>[\s\S]*?<\/h1>/);
        const title = kind === 'short' ? h1 : `${h1}: Full Version`;
        const crumb =
          kind === 'short'
            ? ''
            : `<p class="crumb"><a href="/#${sec.anchor}">${sec.label}</a> / <a href="${base}">${esc(h1)}</a></p>`;
        const url = kind === 'short' ? base : `${base}full/`;
        const note = f.note || NOTE;
        const noteHtml = `<p class="note">${esc(note)}</p>`;
        let article = body.replace(m[0], () => `${crumb}${m[0]}${noteHtml}`);
        if (kind === 'short' && sec.dir === 'product-management') article = withChanges(article, url);
        if (url === '/product-management/triaging-tickets/full/') article = withFlowDrawer(article, url);
        if (url === '/product-management/testing-decisions/full/') article = withRouting(article, url);
        if (f.slug === 'organizing-ideas') article = kind === 'full' ? withSteps(article, url) : withSizeBar(article, url);
        // With a top panel, the still illustration moves down under At a Glance.
        article = HEROES[url]
          ? withHero(article, url, note, art)
          : article.replace(noteHtml, () => noteHtml + (f.slug === 'organizing-ideas' ? '' : img));
        write(`.${url}index.html`, pageShell({ title, rail: pageRail, favicon, article, sec }));
        made.push({ url, title, kind, section: sec.dir });
      }
    }
  }
  return made;
}

// The writing samples: one page each, from content/writing/<slug>.md.
const SAMPLES = ['reminder-snooze'];

export function buildWriting({ rail, favicon, art }) {
  const sec = { label: 'Enablement', anchor: 'enablement' };
  const pageRail = rail
    .replace(/href="#/g, 'href="/#')
    .replace('<a class="item" href="/#enablement"', '<a class="item" aria-current="true" href="/#enablement"');
  return SAMPLES.map((slug) => {
    const md = read(`content/writing/${slug}.md`);
    const title = md.match(/^# (.+)$/m)[1];
    const body = render(md).replace('<blockquote>', '<blockquote class="raw">');
    const [h1] = body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    const crumb = '';
    const url = `/writing/${slug}/`;
    const article = withHero(body.replace(h1, () => `${crumb}${h1}<p class="note">${esc(NOTE_GUIDES)}</p>`), url, NOTE_GUIDES, art) + '<p class="fine">Tasklane is an imaginary product.</p>';
    write(`.${url}index.html`, pageShell({ title, rail: pageRail, favicon, article, sec }));
    return { url, title };
  });
}

export function pageShell({ title, rail, favicon, article, sec }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Iqrar Rizvi</title>
<meta name="description" content="${esc(title)}, from the ${esc(sec.label)} section of Iqrar Rizvi's portfolio.">
<meta property="og:title" content="${esc(title)} | Iqrar Rizvi">
<meta name="theme-color" content="#0f1115">
<link rel="icon" href="${favicon}">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to Content</a>
${header()}
<div class="layout">
<nav class="rail" id="rail" aria-label="Sections">${rail}</nav>
<main id="main" data-sec="${esc(sec.key || sec.anchor)}"><div class="inner"><article class="prose">
${withSections(article)}
</article></div></main>
</div>
<footer><span>© 2026 Iqrar Rizvi. All rights reserved.</span></footer>
<div class="toast" id="toast" role="status"></div>
<script src="/assets/page.js"></script>
</body>
</html>
`;
}
