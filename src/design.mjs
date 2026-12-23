// Course pages: three closed drawers (design decisions, how learning was checked, templates), and
// the trainer notes on a lesson plan as three boxes. The words come from the course's full version
// (content/training/<course>/full/) and the lesson plan, so each piece of text lives in one place.
import { esc, read } from './pages.mjs';

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// Bold and code are the only markdown these sections use. Anything else would print as raw text.
function inline(text, where) {
  if (/\]\(|<|\*[^*]/.test(text.replace(/\*\*[^*]+\*\*/g, ''))) throw new Error(`${where}: only bold and code work here: ${text.slice(0, 60)}`);
  return esc(cap(text)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>');
}

function section(md, name, where, optional = false) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => l === `## ${name}`);
  if (start === -1 && optional) return '';
  if (start === -1) throw new Error(`${where}: no "${name}" section`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^## /.test(l));
  return (end === -1 ? rest : rest.slice(0, end)).join('\n').trim();
}

const card = (decision, why, gave, where) =>
  `<div class="ds-card"><div class="ds-h"><small>Decision</small>${inline(decision, where)}</div><div><small>Why</small>${inline(why, where)}</div>${gave ? `<div class="ds-gave"><small>What I gave up</small>${inline(gave, where)}</div>` : ''}</div>`;

// A table of decision, why and what I gave up, or a list of "**Decision.** Why." with one "What it cost" line.
export function decisionsFrom(md, where) {
  const body = section(md, 'Design Decisions', where);
  const rows = body.split('\n').filter((l) => /^\|/.test(l)).slice(2);
  if (rows.length) {
    return rows.map((r) => {
      const [d, w, g] = r.replace(/^\||\|$/g, '').split(' | ').map((c) => c.trim());
      if (!d || !w || !g) throw new Error(`${where}: a Design Decisions row needs three cells: ${r.slice(0, 60)}`);
      return card(d, w, g, where);
    });
  }
  const items = body.split('\n').filter((l) => /^- /.test(l)).map((l) => l.slice(2));
  const cost = items.find((i) => /^\*\*What it cost:\*\*/.test(i));
  const cards = items.filter((i) => i !== cost).map((i) => {
    const m = i.match(/^\*\*(.+?)\*\* (.+)$/);
    if (!m) throw new Error(`${where}: a decision needs a bold title: ${i.slice(0, 60)}`);
    return card(m[1].replace(/\.$/, ''), m[2], '', where);
  });
  if (cost) cards.push(`<div class="ds-gave ds-cost"><small>What I gave up</small>${inline(cost.replace(/^\*\*What it cost:\*\*\s*/, ''), where)}</div>`);
  return cards;
}

export function checksFrom(md, where) {
  const body = section(md, 'How Learning Was Checked', where);
  const steps = body.split('\n').filter((l) => /^- /.test(l)).map((l) => {
    const m = l.slice(2).match(/^\*\*(.+?):\*\*\s*(.+)$/);
    if (!m) throw new Error(`${where}: a check needs a bold label: ${l.slice(0, 60)}`);
    return { label: m[1], text: m[2] };
  });
  // The note sits under the checks, or in the Results section when the course keeps it there.
  const paras = (t) => t.split('\n').filter((l) => l && !/^- /.test(l)).join(' ');
  const note = [paras(body), paras(section(md, 'Results', where, true))].find((t) => /no learner/i.test(t)) || '';
  if (!steps.length) throw new Error(`${where}: no checks listed`);
  if (!/later/i.test(steps[steps.length - 1].label)) throw new Error(`${where}: the last check must be the one done later ("A week later", "A month later")`);
  if (!/no learner/i.test(note)) throw new Error(`${where}: say that no learner results are published`);
  return { steps, note };
}

const TEMPLATES = `<div class="ds-tpl"><div><h3>Course Page Template</h3><ol><li>What a learner can do afterwards</li><li>Audience, goal, length, format, trainer</li><li>Outline, then Materials</li><li>How Learning Was Checked</li><li>Results, then What I Would Improve</li></ol></div><div><h3>One-Page Lesson Plan Template</h3><div class="ds-row"><span>Open 10</span><span>Explain 15</span><span>Demonstrate 15</span><span>Practise 15</span><span>Close 5</span></div><p>Plus Prepare, If time runs short and Afterwards. 60 minutes in all.</p></div></div><p class="ds-link"><a href="/training/templates/">See both blank templates &rarr;</a></p>`;

export function designBlock(courseMd, where) {
  const cards = decisionsFrom(courseMd, where);
  const { steps, note } = checksFrom(courseMd, where);
  const choices = cards.filter((c) => c.startsWith('<div class="ds-card"')).length;
  const checks = steps.map((s, i) => `<li${i === steps.length - 1 ? ' class="ds-later"' : ''}><small>${esc(s.label.toUpperCase())}</small>${inline(s.text, where)}</li>`).join('');
  const drawer = (title, tag, body) => `<details class="ds-fold"><summary><b>${title}</b><span>${tag}</span></summary><div class="ds-in">${body}</div></details>`;
  return `<h2 id="how-it-was-designed">How It Was Designed</h2><p>What I chose and gave up, how I checked that people learned, and the templates I reuse. Each drawer opens on its own.</p><div class="ds-folds">${[
    drawer('Design Decisions and What I Gave Up', `${choices} choice${choices === 1 ? '' : 's'}`, `<div class="ds-list">${cards.join('')}</div>`),
    drawer('How Learning Was Checked', `${steps.length} checks, the last one later`, `<ol class="ds-steps">${checks}</ol><p class="ds-note">${inline(note, where)}</p>`),
    drawer('Reusable Templates', 'Course page and one-page lesson plan', TEMPLATES),
  ].join('')}</div>`;
}

export function withDesign(html, course, url) {
  if (!/^\/training\/[^/]+\/$/.test(url)) return html;
  const where = `${url}design`;
  const md = read(`content/training/${course}/full/${course}-full.md`);
  if (!html.includes('<h2 id="units">')) throw new Error(`${url}: no Units heading to put the design drawers before`);
  return html.replace('<h2 id="units">', () => `${designBlock(md, where)}<h2 id="units">`);
}

// <!-- site:trainer --> holds the three bold-labelled paragraphs of a lesson plan's trainer notes.
const TRAINER = [['cut', 'If time runs short, cut first'], ['never', 'Never cut'], ['after', 'Afterwards, record']];
export function trainerBoxes(md, where) {
  const m = md.replace(/\r\n/g, '\n').match(/<!-- site:trainer -->\n([\s\S]*?)\n<!-- \/site:trainer -->/);
  if (!m) return null;
  const paras = m[1].split(/\n\n+/);
  if (paras.length !== 3) throw new Error(`${where}: the trainer notes need three paragraphs`);
  const boxes = paras.map((p, i) => {
    const [cls, label] = TRAINER[i];
    if (!p.startsWith(`**${label}:**`)) throw new Error(`${where}: paragraph ${i + 1} of the trainer notes must start with "${label}:"`);
    return `<div class="ds-${cls}"><small>${esc(label)}</small>${inline(p.slice(label.length + 5).trim(), where)}</div>`;
  });
  return `<div class="ds-trainer">${boxes.join('')}</div>`;
}

// The notes stay readable as plain paragraphs without styles: the boxes only wrap them.
export function withTrainer(html, md, url) {
  const boxes = trainerBoxes(md, url);
  if (!boxes) return html;
  const paras = [...html.matchAll(/<p><strong>(If time runs short, cut first|Never cut|Afterwards, record):<\/strong>[\s\S]*?<\/p>/g)].map((x) => x[0]);
  if (paras.length !== 3) throw new Error(`${url}: could not find the three trainer notes in the page`);
  return paras.reduce((h, p, i) => h.replace(p, i === 0 ? () => boxes : () => ''), html);
}

// Triaging Tickets, full version: the picture at the top already shows the relay, so the flow chart starts closed.
const answer = (cls, title, line) => `<div class="fl-n ${cls}"><b>${title}</b><small><span class="fl-tick" aria-hidden="true"></span>${line}</small></div>`;
const link = (cls) => `<div class="fl-lk ${cls}" aria-hidden="true"><i></i><u>›</u><i></i></div>`;
const STRIP = `<div class="flow"><div class="fl-n fl-in"><span class="fl-top"><b>Rejected ticket</b><em>Input</em></span><small>EXPORT-42 · Missing totals row</small></div><div class="fl-a" aria-hidden="true"></div><div class="fl-n fl-gate"><b>In written AC?</b><small>Check acceptance criteria</small></div><div class="fl-out">${link('fl-lk-yes')}${answer('fl-yes', 'Yes → Implementation gap', 'Dev · fix against AC')}${link('fl-lk-no')}${answer('fl-no', 'No → Spec gap', 'Owner · add missing criterion')}</div></div>`;
export function withFlowDrawer(html, url) {
  const re = /<figure class="diagram"([^>]*)><svg[\s\S]*?<\/svg>(<details>[\s\S]*?<\/details>)<\/figure>/;
  if (!re.test(html)) throw new Error(`${url}: no diagram to put in a drawer`);
  return html.replace(re, (_, attrs, text) => `<div class="ds-folds"><details class="ds-fold"><summary><b>Diagram</b><span>1 question, 2 answers</span></summary><div class="ds-in"><figure class="diagram"${attrs}>${STRIP}${text}</figure></div></details></div>`);
}

// Case studies: the "What I Would Change" list sits in a closed drawer, with the count on the summary.
// The link to the full version stays outside it.
// Every "##" section of a sub page sits in a card of its own, so the parts of a page read as separate pieces.
// The reader sections of the writing sample ("For the Customer: Help Article") split their heading into a name and a small tag.
// "The Raw Note" stays open on the page, with its source block, not boxed.
const PLAIN = new Set(['the-raw-note']);
export function withSections(html) {
  const parts = html.split(/(?=<h2[ >])/);
  if (parts.length < 2) return html;
  return parts[0] + parts.slice(1).map((p) => {
    const m = p.match(/^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/);
    // A heading with no id (the handout documents) is left as it is.
    if (!m || PLAIN.has(m[1])) return p;
    const [, id, text] = m;
    const r = id.startsWith('for-the-') && text.match(/^(For the [^:]+): (.+)$/);
    const h2 = r ? `<h2 id="${id}">${r[1]} <span class="tag">${r[2]}</span></h2>` : m[0];
    // A strip of links at the very end of the page sits under the last card, not inside it.
    const [body, ...rest] = p.slice(m[0].length).split(/(?=<nav class="pager"|<p class="fine")/);
    const tail = rest.join('');
    return `<section class="card-sec${r ? ' reader' : ''}" aria-labelledby="${id}">${h2}${body}</section>\n${tail}`;
  }).join('');
}

export function withChanges(html, url) {
  const re = /(<h2 id="what-i-would-change">[^<]*<\/h2>\s*)(<ul>[\s\S]*?<\/ul>)/;
  const m = html.match(re);
  if (!m) throw new Error(`${url}: no "What I Would Change" list to put in a drawer`);
  const n = (m[2].match(/<li>/g) || []).length;
  return html.replace(re, () => `${m[1]}<div class="ds-folds"><details class="ds-fold"><summary><b>Show the changes</b><span>${n} change${n === 1 ? '' : 's'}</span></summary><div class="ds-in">${m[2]}</div></details></div>`);
}

// Testing Decisions, full version: the routing table in the Markdown (the one copy of the rules) is drawn as a
// horizontal pipeline: trigger, scope question, two outcomes. The table's rows become the "Diagram as text" list.
const ROUTE_TABLE = /<div class="tablewrap"[^>]*>\s*<table>(?:(?!<\/table>)[\s\S])*?<th>What runs<\/th>[\s\S]*?<\/table>\s*<\/div>/;
const plain = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
export function withRouting(html, url) {
  const m = html.match(ROUTE_TABLE);
  if (!m) throw new Error(`${url}: no routing table ("When" and "What runs") to draw as a pipeline`);
  const rows = [...m[0].matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/g)].map((r) => `${plain(r[1])} -> ${plain(r[2])}`);
  if (rows.length !== 3) throw new Error(`${url}: the routing table needs three rows, found ${rows.length}`);
  const badge = (t) => `<span class="rt-badge">${t}</span>`;
  const fig = `<figure class="diagram rt" role="group" aria-label="Diagram: which tests run"><div class="rt-win"><div class="rt-top" aria-hidden="true"><i></i><i></i><i></i><span>automation-scope</span></div><div class="rt-body"><div class="rt-trig"><b>Trigger Event</b>${badge('Pull Request Opened')}${badge('Push to Main / Nightly / Manual')}</div><div class="rt-lk" aria-hidden="true"></div><div class="rt-eval"><b>Scope Evaluator</b><span>Changes test code, full-regression label, or unclear change?</span></div><div class="rt-fork"><div class="rt-out rt-go"><b>Smoke Tests Only</b><small>16 of 65 browser tests</small>${badge('PR default')}</div><div class="rt-out rt-stop"><b>Full Regression Suite</b><small>65 of 65 browser tests</small>${badge('Required')}</div></div></div></div><details><summary>Diagram as text</summary><pre tabindex="0">${rows.map((r) => r.replace(/&/g, '&amp;').replace(/</g, '&lt;')).join('\n')}</pre></details></figure>`;
  return html.replace(m[0], () => fig);
}

// Organizing Ideas: two small tables in the Markdown (the one copy of the numbers) are drawn as a pipeline strip and a size bar.
// The tables stay on the page, in a closed "Diagram as text" drawer. The line after the pipeline table is its caption.
const STEPS = /<div class="tablewrap"[^>]*>\s*<table>(?:(?!<\/table>)[\s\S])*?<th>Number<\/th>[\s\S]*?<\/table>\s*<\/div>\s*(?:<p>([\s\S]*?)<\/p>)?/;
const SIZES = /<div class="tablewrap"[^>]*>\s*<table>(?:(?!<\/table>)[\s\S])*?<th>Still to build<\/th>[\s\S]*?<\/table>\s*<\/div>\s*(?:<p>([\s\S]*?)<\/p>)?/;
const cells = (t) => [...t.matchAll(/<tr>\s*((?:<td>[\s\S]*?<\/td>\s*)+)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((c) => plain(c[1])));
const FLOW = /<div class="tablewrap"[^>]*>\s*<table>(?:(?!<\/table>)[\s\S])*?<th>Flow<\/th>[\s\S]*?<\/table>\s*<\/div>/;
// The vertical process diagram: real HTML text, so it reads the same with styles off. Rows come from the Flow table:
// raw entries, cleaning, real ideas, built, still to build, parked, then the three sizes.
function flowDiagram(r) {
  const [raw, clean, real, built, todo, parked, ...sz] = r;
  const tree = sz.map((x) => `<li><b>${esc(x[1])}</b> ${esc(x[0])} <small>${esc(x[2])}</small></li>`).join('');
  return `<figure class="diagram pf" role="group" aria-label="Process diagram: pipeline and backlog flow"><figcaption>Process Diagram: Pipeline &amp; Backlog Flow</figcaption>
<div class="pf-grid"><div class="pf-box pf-a"><b>${esc(raw[1])} ${esc(raw[0])}</b><span>${esc(raw[2])}</span></div>
<div class="pf-arrow"><i aria-hidden="true"></i><span>${esc(clean[1])} ${esc(clean[2])}</span></div>
<div class="pf-box pf-b"><b>${esc(real[1])} ${esc(real[0])}</b><span>${esc(real[2])}</span></div>
<div class="pf-arrow"><i aria-hidden="true"></i></div>
<div class="pf-box pf-c"><b>${esc(built[1])} ${esc(built[0])}</b><span>${esc(built[2])}</span></div>
<div class="pf-side"><div class="pf-h"><i aria-hidden="true"></i><b>${esc(todo[1])} ${esc(todo[0])}</b></div><ul class="pf-tree">${tree}</ul>
<div class="pf-box pf-e"><b>${esc(parked[1])} ${esc(parked[0])}</b><span>${esc(parked[2])}</span></div></div></div></figure>`;
}

export function withSteps(html, url) {
  const f = html.match(STEPS), w = html.match(FLOW);
  if (!f || !w) throw new Error(`${url}: needs the pipeline table (Number) and the flow table (Flow)`);
  const flow = cells(w[0]);
  if (flow.length !== 9) throw new Error(`${url}: the flow table needs 9 rows, found ${flow.length}`);
  const stages = cells(f[0]);
  if (stages.length !== 4) throw new Error(`${url}: the pipeline needs 4 stages`);
  // The step-by-step cleaning math sits in a closed drawer, so it is there to check without being a third copy on screen.
  const cap = f[1] ? `<details class="ds-fold fn-math"><summary><b>Show the math</b><span>cleaning, step by step</span></summary><div class="ds-in"><p>${f[1]}</p></div></details>` : '';
  const strip = stages.map(([n, label, detail, tag, badge], i) => `<li class="fn-${i + 1}"><b class="fn-n">${esc(n)}</b><span class="fn-l">${esc(label)}</span>${badge ? `<span class="fn-b">${esc(badge)}</span>` : ''}<span class="fn-d">${esc(detail)}</span>${tag ? `<span class="fn-t">${esc(tag)}</span>` : ''}</li>`).join('');
  const fig = `<div class="fn-wrap"><figure class="diagram fn" role="group" aria-label="Diagram: from ${esc(stages[0][0])} entries to ${esc(stages[3][0])} built"><ol class="fn-strip">${strip}</ol></figure>${cap}${flowDiagram(flow)}</div>`;
  // The At a glance header spans both columns, like the short page, so its card is as wide as the sections around it.
  return html.replace(w[0], () => '').replace(f[0], () => fig).replace(/<th>At a glance<\/th>\s*<th><\/th>/, '<th colspan="2">At a glance</th>');
}

// Organizing Ideas, short page: the Still to build table is drawn as one slim bar with a key. Columns: Size | Still to build | Effort;
// the line under the table reads "N of M real ideas" and becomes the muted context label.
export function withSizeBar(html, url) {
  const s = html.match(SIZES);
  if (!s) throw new Error(`${url}: needs the size table (Still to build)`);
  const sizes = cells(s[0]);
  if (sizes.length !== 3 || sizes.some((r) => r.length < 3)) throw new Error(`${url}: the size table needs 3 rows with an effort column`);
  const total = sizes.reduce((n, r) => n + Number(r[1]), 0);
  const ctx = s[1] && plain(s[1]).match(/^(\d+) of (\d+) real ideas/);
  if (!ctx || Number(ctx[1]) !== total) throw new Error(`${url}: the line under the size table must read "${total} of N real ideas"`);
  const names = ['s', 'm', 'l'];
  const bar = sizes.map((r, i) => `<i class="fz-${names[i]}" style="flex:${r[1]}" title="${esc(r[0])}: ${r[1]}"></i>`).join('');
  const key = sizes.map((r, i) => `<li><i class="fz-${names[i]}" aria-hidden="true"></i><b>${r[1]}</b> ${esc(r[0])}<small>${Math.round((Number(r[1]) / total) * 100)}% · ${esc(r[2])}</small></li>`).join('');
  const card = `<div class="fn-sz"><div class="fn-szh"><b>Still to build</b><span>${total} ideas remaining, by size <em>${Math.round((total / Number(ctx[2])) * 100)}% of ${ctx[2]} real ideas</em></span></div><div class="fn-bar" aria-hidden="true">${bar}</div><ul class="fn-key">${key}</ul></div>`;
  return html.replace(s[0], () => card);
}
