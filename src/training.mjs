// Builds the Training pages from content/training/<course>/: the course page, its sub-pages and handout previews.
import fs from 'node:fs';
import mammoth from 'mammoth';
import { render, pageShell, read, write, esc } from './pages.mjs';
import { withHero } from './heroes.mjs';
import { markLesson, withLesson } from './lessons.mjs';
import { markPractice, withPractice } from './practice.mjs';
import { withDesign, withTrainer } from './design.mjs';
import { withTree } from './tree.mjs';

const root = new URL('../', import.meta.url);
const SEC = { dir: 'training', label: 'Training', anchor: 'training' };
export const NOTE_COURSE = 'Drafted with Claude and reviewed by me.';

// Case studies the courses point to now live on this site.
const MOVED = {
  'https://rizvihiqrar.github.io/product-portfolio/case-studies/03-rejected-ticket-triage.html': '/product-management/triaging-tickets/',
  'https://rizvihiqrar.github.io/product-portfolio/case-studies/08-release-notes-to-a-change-brief.html': '/product-management/changes-to-release-notes/',
};

const HANDOUTS = {
  'qa-automation-2-week-schedule': 'Two-Week Schedule',
  'qa-automation-10-day-cheat-sheet': 'Ten-Day Cheat Sheet',
  'testing-types-cheat-sheet': 'Testing Types Cheat Sheet',
  'test-strategy-and-automation-test-plan-template': 'Test Strategy Template',
};

// File inside the course folder -> address under the course.
const PAGES = {
  'README.md': '',
  'quiz.md': 'quiz/',
  'lesson-plan-day-5-practice.md': 'lesson-plan/',
  'rubric-day-10-practical-round.md': 'scoring-guide/',
  'survey.md': 'survey/',
};

const COURSES = ['qa-automation-onboarding', 'git-workflow-guide', 'jira-workflow-guide'];

function addressOf(course, file) {
  const base = `/training/${course}/`;
  if (file === `full/${course}-full.md`) return `${base}full/`;
  if (file in PAGES) return base + PAGES[file];
  const doc = file.match(/^materials\/(.+)\.docx$/);
  if (doc && HANDOUTS[doc[1]]) return `${base}materials/${doc[1]}/`;
  return null;
}

// A relative link written in `from` becomes the address of the page built from the file it names.
function rewriter(course, from) {
  return (href) => {
    const [p, hash] = href.split('#');
    if (!/\.(md|docx)$/.test(p)) return href;
    const parts = from.split('/').slice(0, -1).concat(p.split('/'));
    const out = [];
    for (const seg of parts) {
      if (seg === '..') out.pop();
      else if (seg !== '.') out.push(seg);
    }
    const url = addressOf(course, out.join('/'));
    if (!url) throw new Error(`${course}/${from} links to ${href}, which has no page`);
    return url + (hash ? `#${hash}` : '');
  };
}

// The pages of a course, as cards in three groups: Learn, Check and Reference. Each page says in one
// line what it holds, in a <!-- site:blurb: ... --> comment in its own file; handouts carry a tag instead.
const GROUPS = ['Learn', 'Check', 'Reference'];
const PACK = [
  ['full/{course}-full.md', 'Full version', 'Learn'],
  ['lesson-plan-day-5-practice.md', 'Day 5 lesson plan', 'Learn'],
  ['quiz.md', 'Quiz', 'Check'],
  ['rubric-day-10-practical-round.md', 'Day 10 scoring guide', 'Check'],
  ['survey.md', 'Learner survey', 'Check'],
];
const HANDOUT_GROUP = { 'qa-automation-2-week-schedule': 'Learn' };

export function blurbOf(md, where) {
  const m = md.match(/<!-- site:blurb: ([^>]+?) -->/);
  if (!m) throw new Error(`${where}: add a <!-- site:blurb: one line --> comment, it is shown on the course cards`);
  return m[1];
}

function packItems(course) {
  const dir = `content/training/${course}`;
  const has = (f) => fs.existsSync(new URL(`${dir}/${f}`, root));
  const items = [];
  for (const [tpl, title, group] of PACK) {
    const f = tpl.replace('{course}', course);
    if (!has(f)) continue;
    items.push({ url: addressOf(course, f), title, group, text: blurbOf(read(`${dir}/${f}`), `${course}/${f}`) });
  }
  if (has('materials')) {
    for (const f of fs.readdirSync(new URL(`${dir}/materials/`, root)).sort()) {
      const name = f.replace(/\.docx$/, '');
      if (HANDOUTS[name]) items.push({ url: addressOf(course, `materials/${f}`), title: HANDOUTS[name], group: HANDOUT_GROUP[name] || 'Reference', tag: 'Handout' });
    }
  }
  return items;
}

// The cards; the page being read is left out of its own list.
function packCards(course, except) {
  const items = packItems(course).filter((i) => i.url !== except);
  const used = GROUPS.filter((g) => items.some((i) => i.group === g));
  // Groups of one card each sit side by side, so no card has an empty row beside it.
  const pair = used.length > 1 && used.length === items.length;
  const html = used.map((g) => {
    const mine = items.filter((i) => i.group === g);
    const cards = mine.map((i) => `<a class="pk-card" href="${i.url}"><b>${esc(i.title)}<i aria-hidden="true">&rarr;</i></b>${i.text ? `<span>${esc(i.text)}</span>` : ''}${i.tag ? `<em>${i.tag}</em>` : ''}</a>`).join('');
    const group = `<h3>${g}</h3><div class="pk-grid">${cards}</div>`;
    return pair ? `<div>${group}</div>` : group;
  }).join('');
  return pair ? `<div class="pk-pair">${html}</div>` : html;
}

const coursePack = (course) => `<h2 id="in-this-course">In This Course</h2><div class="pk">${packCards(course, null)}</div>`;
const moreInCourse = (course, url) => `<h2 id="more-in-this-course">More in This Course</h2><div class="pk">${packCards(course, url)}</div>`;

// A quiz answer stays closed until the reader opens it.
const hideAnswers = (md) => md.replace(/^((\d+)\. .*?) \*\*Answer:\*\* (.*)$/gm, (_, q, n, a) => `${q}\n\n${' '.repeat(n.length + 2)}<details><summary>Show answer</summary>${esc(a)}</details>`);

// Word marks every row as a repeating header; keep only the first as a header.
function fixTable(table) {
  const rows = [...table.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map((m) => m[0]);
  if (!rows.length) return table;
  const cols = (rows[0].match(/<t[hd][ >]/g) || []).length;
  const body = rows.slice(1).map((r) => r.replace(/<(\/?)th\b/g, '<$1td').replace(/colspan="(\d+)"/g, (_, n) => `colspan="${Math.min(Number(n), cols)}"`));
  return `<table><thead>${rows[0]}</thead><tbody>${body.join('')}</tbody></table>`;
}

const FOLD = /<!-- site:fold -->[\s\S]*?<!-- \/site:fold -->\n?/;
const moved = (md) => Object.entries(MOVED).reduce((s, [a, b]) => s.replaceAll(a, b), md);

export async function buildTraining({ rail, favicon, art }) {
  const pageRail = rail
    .replace(/href="#/g, 'href="/#')
    .replace(`<a class="item" href="/#${SEC.anchor}"`, `<a class="item" aria-current="true" href="/#${SEC.anchor}"`);
  const made = [];
  const emit = (url, title, article) => {
    write(`.${url}index.html`, pageShell({ title, rail: pageRail, favicon, article, sec: SEC }));
    made.push({ url, title, section: SEC.dir });
  };
  const withHead = (html, crumb) => {
    const m = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/);
    return html.replace(m[0], () => `${crumb ? `<p class="crumb">${crumb}</p>` : ''}${m[0]}<p class="note">${esc(NOTE_COURSE)}</p>`);
  };
  // A page one level down has no back link: the left list already shows its section. A page two levels down links to its parent.
    const sectionCrumb = '';

  for (const course of COURSES) {
    const dir = `content/training/${course}`;
    const courseTitle = read(`${dir}/README.md`).match(/^# (.+)$/m)[1];
    const courseCrumb = `<a href="/#${SEC.anchor}">${SEC.label}</a> / <a href="/training/${course}/">${esc(courseTitle)}</a>`;
    const files = ['README.md', `full/${course}-full.md`, ...Object.keys(PAGES).filter((f) => f !== 'README.md')];
    for (const file of files) {
      if (!fs.existsSync(new URL(`${dir}/${file}`, root))) continue;
      // The course page's pack leads with a Full version card, so the README's own link to it (a GitHub reader's way in) is left off the site.
      const text = moved(read(`${dir}/${file}`));
      const md = hideAnswers(file === 'README.md' ? text.replace(FOLD, '') : text);
      const url = addressOf(course, file);
      const title = md.match(/^# (.+)$/m)[1];
      const rendered = render(markPractice(markLesson(md, url), url), '', '', rewriter(course, file));
      const html = file === 'README.md' ? withTree(rendered, course) : rendered;
      const tail = file === 'README.md' ? coursePack(course) : moreInCourse(course, url);
      const page = withHead(withPractice(withLesson(withTrainer(withDesign(html, course, url), md, url), md, url), moved(read(`${dir}/${file}`)), url) + tail, file === 'README.md' ? sectionCrumb : courseCrumb);
      emit(url, title, withHero(page, url, NOTE_COURSE, art));
    }

    const materials = new URL(`${dir}/materials/`, root);
    if (!fs.existsSync(materials)) continue;
    for (const f of fs.readdirSync(materials).filter((x) => x.endsWith('.docx')).sort()) {
      const name = f.replace(/\.docx$/, '');
      const title = HANDOUTS[name];
      if (!title) throw new Error(`No title for handout ${f}`);
      const { value } = await mammoth.convertToHtml({ buffer: fs.readFileSync(new URL(f, materials)) });
      // One h1 per page: headings inside the document move down a level.
      const body = value
        .replace(/<(\/?)h([1-5])>/g, (_, slash, n) => `<${slash}h${Number(n) + 1}>`)
        .replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"')
        .replace(/<table>[\s\S]*?<\/table>/g, (t) => `<div class="tablewrap" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens">${fixTable(t)}</div>`);
      emit(`/training/${course}/materials/${name}/`, title, withHead(`<h1>${esc(title)}</h1><div class="handout">${moved(body)}</div>${moreInCourse(course, `/training/${course}/materials/${name}/`)}`, courseCrumb));
    }
  }
  // The two blank templates the course pages point to.
  const tplMd = read('content/training/templates.md');
  const tplUrl = '/training/templates/';
  emit(tplUrl, tplMd.match(/^# (.+)$/m)[1], withHead(withTrainer(render(tplMd, '', ''), tplMd, tplUrl), sectionCrumb));
  return made;
}
