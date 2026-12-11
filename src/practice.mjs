// Course pages: pick a day of the schedule, and take the quiz one question at a time.
// The words come from the course README. The plain table and list stay in the page for readers
// without scripts and for printing; the script swaps them for these.
import fs from 'node:fs';
import { esc, read } from './pages.mjs';

const root = new URL('../', import.meta.url);

export const PRACTICE = {
  '/training/qa-automation-onboarding/': {
    course: 'qa-automation-onboarding',
    weeks: [['Week 1: Foundations, VS Code and AI Tools', [1, 2, 3, 4, 5]], ['Week 2: Playwright and AI Help', [6, 7, 8, 9, 10]]],
  },
  '/training/git-workflow-guide/': { course: 'git-workflow-guide' },
  '/training/jira-workflow-guide/': { course: 'jira-workflow-guide' },
};

const between = (md, kind, url) => {
  const m = md.match(new RegExp(`<!-- site:${kind} -->([\\s\\S]*?)<!-- /site:${kind} -->`));
  if (!m) throw new Error(`${url}: no site:${kind} block`);
  return m[1];
};

export function daysFrom(md, url) {
  return [...between(md, 'schedule', url).matchAll(/^\| (\d+) \| (.*?) \| (.*?) \| (.*?) \| (.*?) \|$/gm)].map(([, n, topic, goal, time, source]) => {
    const link = topic.match(/^\[(.*)\]\((https:[^)]+)\)$/);
    const video = link && link[2].match(/youtube\.com\/watch\?v=([\w-]{11})$/);
    return { n: Number(n), title: link ? link[1] : topic, goal, time, source, video: video && video[1], link: link && !video ? link[2] : null };
  });
}

export function questionsFrom(md, url) {
  return [...between(md, 'quiz', url).matchAll(/^\d+\. (.*?) \*\*Answer:\*\* (.*)$/gm)].map(([, q, answer]) => ({ q, answer }));
}

function media(day) {
  if (day.video) return `<div class="vid" data-id="${day.video}"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${day.video}/hqdefault.jpg"><button type="button" class="vid-play" aria-label="Play the video for day ${day.n}"></button></div>`;
  if (day.link) return `<a class="vid card-link" href="${esc(day.link)}" target="_blank" rel="noopener"><b>${esc(day.title)}</b><span>Open the course on ${esc(day.source)} (subscription needed)</span></a>`;
  return '<div class="vid card-link"><b>Hands-on, no video</b><span>Do it yourself</span></div>';
}

function schedule(url, days) {
  const byN = new Map(days.map((d) => [d.n, d]));
  const weeks = PRACTICE[url].weeks.map(([title, list]) => `<p class="wk">${esc(title)}</p><div class="tiles10">${list.map((n) => {
    const d = byN.get(n);
    if (!d) throw new Error(`${url}: no day ${n} in the schedule table`);
    return `<button type="button" class="day" data-day="${n}" aria-pressed="${n === 1}"><b>Day ${n}</b> ${esc(d.title)}</button>`;
  }).join('')}</div>`).join('');
  const panels = days.map((d) => `<div class="daypanel" data-for="${d.n}"${d.n === 1 ? '' : ' hidden'}><div><p class="daytitle">Day ${d.n}: ${esc(d.title)}</p><p>${esc(d.goal)}</p><p class="daymeta">${esc(d.time)} · ${esc(d.source)}</p></div>${media(d)}</div>`).join('');
  return `<div class="sched">${weeks}${panels}</div>`;
}

function quiz(url, questions) {
  const { course } = PRACTICE[url];
  const file = `content/training/${course}/quiz-choices.json`;
  if (!fs.existsSync(new URL(file, root))) throw new Error(`${url}: no ${file}`);
  const set = JSON.parse(read(file));
  if (set.choices.length !== questions.length) throw new Error(`${url}: ${questions.length} questions but ${set.choices.length} sets of choices`);
  const items = questions.map(({ q, answer }, k) => {
    const c = set.choices[k];
    // The right choice must be the start of the answer written on the page.
    const plain = (t) => t.replaceAll('’', "'").replace(/\.$/, '');
    if (!plain(answer).startsWith(plain(c.options[c.answer]))) throw new Error(`${url}: question ${k + 1} marks "${c.options[c.answer]}" right, but the page says "${answer}"`);
    const why = plain(answer).slice(plain(c.options[c.answer]).length).replace(/^[.\s]+/, '');
    return `<div class="qitem" data-answer="${c.answer}" hidden><p class="qtext" tabindex="-1">${esc(q)}</p><div class="opts">${c.options.map((o) => `<button type="button" class="opt">${esc(o)}</button>`).join('')}</div><p class="why" role="status" data-why="${esc(why ? why + '.' : '')}"></p></div>`;
  }).join('');
  return `<div class="quiz" data-pass="${set.pass}" data-pass-message="${esc(set.passMessage)}" data-fail-message="${esc(set.failMessage)}"><p class="qhead"><span class="qn"></span><span class="qs"></span></p><div class="qbar"><i></i></div>${items}<div class="qend" hidden><p tabindex="-1"></p><button type="button" class="tool again">Start again</button></div><button type="button" class="tool next" hidden></button></div>`;
}

const mark = (kind, edge) => `<p>PRACTICE-${kind}-${edge}</p>`;

// Before rendering: mark where each block starts and ends. A link after the table stays outside.
export function markPractice(md, url) {
  if (!PRACTICE[url]) return md;
  let out = md.replace('<!-- site:quiz -->', () => `${mark('quiz', 'A')}\n`).replace('<!-- /site:quiz -->', () => `\n${mark('quiz', 'B')}`);
  if (PRACTICE[url].weeks) {
    out = out.replace(/<!-- site:schedule -->([\s\S]*?)<!-- \/site:schedule -->/, (_, inner) => {
      const [table, ...after] = inner.trim().split('\n\n');
      return `${mark('schedule', 'A')}\n\n${table}\n\n${mark('schedule', 'B')}\n\n${after.join('\n\n')}`;
    });
  }
  return out;
}

export function withPractice(html, md, url) {
  if (!PRACTICE[url]) return html;
  const parts = [['quiz', () => quiz(url, questionsFrom(md, url))]];
  if (PRACTICE[url].weeks) parts.push(['schedule', () => schedule(url, daysFrom(md, url))]);
  for (const [kind, build] of parts) {
    const a = html.indexOf(mark(kind, 'A'));
    const b = html.indexOf(mark(kind, 'B'));
    if (a < 0 || b < a) throw new Error(`${url}: the ${kind} marks were lost`);
    const plain = html.slice(a + mark(kind, 'A').length, b);
    html = html.slice(0, a) + `<div class="practice"><div class="plain">${plain}</div><div class="app" hidden>${build()}</div></div>` + html.slice(b + mark(kind, 'B').length);
  }
  return html;
}
