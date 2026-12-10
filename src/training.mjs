// Builds the Training pages from content/training/<course>/: the course page, its sub-pages and handout previews.
import fs from 'node:fs';
import mammoth from 'mammoth';
import { render, pageShell, read, write, esc } from './pages.mjs';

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
  'test-strategy-and-automation-test-plan-template': 'Test Strategy and Automation Test Plan Template',
};

// File inside the course folder -> address under the course.
const PAGES = {
  'README.md': '',
  'quiz.md': 'quiz/',
  'lesson-plan-day-5-practice.md': 'lesson-plan/',
  'rubric-day-10-practical-round.md': 'scoring-guide/',
  'survey.md': 'survey/',
};

// A course listed here gets a top panel: one line and its facts on the left, an animation on the right.
const HERO = {
  'qa-automation-onboarding': {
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

// The sub-pages of a course, listed at the end of its course page.
function coursePack(course) {
  const dir = `content/training/${course}`;
  const has = (f) => fs.existsSync(new URL(`${dir}/${f}`, root));
  const items = [
    [`full/${course}-full.md`, 'Full version'],
    ['lesson-plan-day-5-practice.md', 'Day 5 lesson plan'],
    ['quiz.md', 'Quiz'],
    ['rubric-day-10-practical-round.md', 'Day 10 scoring guide'],
    ['survey.md', 'Learner survey'],
  ].filter(([f]) => has(f));
  if (has('materials')) {
    for (const f of fs.readdirSync(new URL(`${dir}/materials/`, root)).sort()) {
      const name = f.replace(/\.docx$/, '');
      if (HANDOUTS[name]) items.push([`materials/${f}`, HANDOUTS[name]]);
    }
  }
  const list = items.map(([f, t]) => `- [${t}](${f})`).join('\n');
  return `\n\n## In This Course\n\n${list}\n`;
}

// A quiz answer stays closed until the reader opens it.
const hideAnswers = (md) => md.replace(/^(\d+\. .*?) \*\*Answer:\*\* (.*)$/gm, (_, q, a) => `${q}\n\n   <details><summary>Show answer</summary>${esc(a)}</details>`);

// Word marks every row as a repeating header; keep only the first as a header.
function fixTable(table) {
  const rows = [...table.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map((m) => m[0]);
  if (!rows.length) return table;
  const cols = (rows[0].match(/<t[hd][ >]/g) || []).length;
  const body = rows.slice(1).map((r) => r.replace(/<(\/?)th\b/g, '<$1td').replace(/colspan="(\d+)"/g, (_, n) => `colspan="${Math.min(Number(n), cols)}"`));
  return `<table><thead>${rows[0]}</thead><tbody>${body.join('')}</tbody></table>`;
}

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
    return html.replace(m[0], () => `<p class="crumb">${crumb}</p>${m[0]}<p class="note">${esc(NOTE_COURSE)}</p>`);
  };
  // Moves the heading and the note into a panel beside the animation.
  const withHero = (html, hero) => {
    const h1 = html.match(/<h1[^>]*>[\s\S]*?<\/h1>/)[0];
    const note = `<p class="note">${esc(NOTE_COURSE)}</p>`;
    const text = `<div class="hero-text">${h1}<p class="lead">${esc(hero.line)}</p><ul class="facts">${hero.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>${note}</div>`;
    const show = `<figure class="hero-art" style="--sc:#7c3aed"><div class="thumb run" role="img" aria-label="${esc(hero.alt)}">${art(hero.art)}</div><figcaption>${esc(hero.caption)} <button type="button" class="replay">Replay</button></figcaption></figure>`;
    html = html.replace(/<th>At a Glance<\/th>\s*<th><\/th>/, '<th colspan="2">At a Glance</th>');
    return html.replace(h1 + note, () => `<div class="hero">${text}${show}</div>`);
  };
  const sectionCrumb = `<a href="/#${SEC.anchor}">&larr; ${SEC.label}</a>`;

  for (const course of COURSES) {
    const dir = `content/training/${course}`;
    const courseTitle = read(`${dir}/README.md`).match(/^# (.+)$/m)[1];
    const courseCrumb = `<a href="/training/${course}/">&larr; ${esc(courseTitle)}</a> · <a href="/#${SEC.anchor}">${SEC.label}</a>`;
    const files = ['README.md', `full/${course}-full.md`, ...Object.keys(PAGES).filter((f) => f !== 'README.md')];
    for (const file of files) {
      if (!fs.existsSync(new URL(`${dir}/${file}`, root))) continue;
      const md = hideAnswers(moved(read(`${dir}/${file}`)));
      const url = addressOf(course, file);
      const title = md.match(/^# (.+)$/m)[1];
      const html = render(file === 'README.md' ? md + coursePack(course) : md, '', '', rewriter(course, file));
      const page = withHead(html, file === 'README.md' ? sectionCrumb : courseCrumb);
      emit(url, title, file === 'README.md' && HERO[course] ? withHero(page, HERO[course]) : page);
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
      emit(`/training/${course}/materials/${name}/`, title, withHead(`<h1>${esc(title)}</h1><div class="handout">${moved(body)}</div>`, courseCrumb));
    }
  }
  return made;
}
