// The Schema Docs sample dictionary (assets/schema-docs/sample-dictionary.html) gets extra structure on top of the package's own page:
// KPI cards, a Needs Attention strip, a sticky section bar with a filter, one shared legend for the sample rows, collapsed Indexes and Sample Rows,
// a Relationships toggle (plain text, diagram, grouped by parent), a Missing Docs list and a note on Required for primary keys.
// Every number and name comes from the page's own tables (columns, foreign keys, indexes, masked lists), so nothing is typed here.
// dictionary(html) is safe to run again: each block sits between <!--name:start--> and <!--name:end--> markers and is replaced, never doubled.
// It is called by applyLook() in scripts/sample-look.mjs for the page entry flagged dict:true, so it survives a package regeneration.

const FOOT = /<p>The first \d+ rows\. Text over \d+ characters is cut and ends with an ellipsis\. Masked columns show \*\*\*\.<\/p>\n?/g;
const LEGEND = 'The first 3 rows of each table are shown. Text over 40 characters is cut and ends with an ellipsis. Masked columns show ';
const block = (name, body) => `<!--${name}:start-->\n${body}\n<!--${name}:end-->\n`;
const drop = (html, name) => html.replace(new RegExp(`<!--${name}:start-->[\\s\\S]*?<!--${name}:end-->\\n?`), '');
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function parse(html) {
  const tables = [...html.matchAll(/<section class="table" id="(t\d+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => {
    const body = m[2];
    const name = body.match(/<h3 id="t\d+-h">([^<]*)<\/h3>/)[1];
    const region = (label) => (body.match(new RegExp(`aria-label="${label} of ${name}"[^>]*>([\\s\\S]*?)</table>`)) || [, ''])[1];
    const rows = (label) => [...region(label).matchAll(/<tr(?: [^>]*)?>(<td>[\s\S]*?)<\/tr>/g)].map((r) => r[1]);
    const cell = (r) => [...r.matchAll(/<td>([\s\S]*?)<\/td>/g)].map((c) => c[1]);
    const columns = rows('Columns').map((r) => ({ name: cell(r)[0], flag: r.includes('class="flag"') }));
    const fks = rows('Foreign keys').map((r) => {
      const c = cell(r), p = c[1].match(/^(\S+) \(([^)]*)\)/);
      return { cols: c[0], parent: p[1], pcols: p[2] };
    });
    // the facts list on a fresh package page, or the header line this step wrote before
    const meta = body.match(/<span class="meta" data-kind="([^"]*)" data-pk="([^"]*)" data-masked="([^"]*)"/);
    const li = (k) => (body.match(new RegExp(`<li>${k}: ([^<]*)</li>`)) || [, ''])[1];
    const kindFull = meta ? meta[1] : li('Kind'), pk = meta ? meta[2] : li('Primary Key');
    const masked = (meta ? meta[3] : li('Masked In Samples')).split(', ').filter(Boolean);
    const descHtml = (body.match(/<li>Description: ([\s\S]*?)<\/li>/) || body.match(/<p class="tdesc">([\s\S]*?)<\/p>/))[1];
    return { id: m[1], name, kindFull, pk, descHtml, kind: kindFull.match(/^\w+/)[0], flag: descHtml.includes('class="flag"'), columns, fks, masked, indexes: rows('Indexes').length };
  });
  if (tables.length < 3) throw new Error('dictionary page: table sections not found');
  const names = new Set(tables.map((t) => t.name));
  for (const t of tables) {
    for (const f of t.fks) f.missing = !names.has(f.parent);
    t.issues = [];
    if (t.flag || t.columns.some((c) => c.flag)) t.issues.push('desc');
    if (t.fks.some((f) => f.missing)) t.issues.push('ref');
    if (t.masked.length) t.issues.push('mask');
  }
  return tables;
}

// ---- the diagram: parents on the left, children on the right, built from the foreign keys
const NW = 150, NH = 40, CG = 84, RG = 28, TOP = 40;
function diagram(edges, missing) {
  const nodes = [...new Set(edges.flatMap((e) => [e.child, e.parent]))].sort();
  const parents = new Map(nodes.map((n) => [n, new Set()]));
  for (const e of edges) if (e.child !== e.parent) parents.get(e.child).add(e.parent);
  const depth = (n, seen = new Set()) => (seen.has(n) || !parents.get(n).size ? 0 : 1 + Math.max(...[...parents.get(n)].map((p) => depth(p, new Set([...seen, n])))));
  const layers = [];
  for (const n of nodes) (layers[depth(n)] ||= []).push(n);
  // order each column by the average row of its neighbours, so the lines cross less (two sweeps)
  const kids = new Map(nodes.map((n) => [n, edges.filter((e) => e.parent === n && e.child !== n).map((e) => e.child)]));
  const row = (n) => layers.findIndex((l) => l.includes(n)) >= 0 ? layers[layers.findIndex((l) => l.includes(n))].indexOf(n) : 0;
  const sortBy = (l, nb) => l.sort((a, b) => { const m = (n) => { const r = nb(n).map(row); return r.length ? r.reduce((x, y) => x + y, 0) / r.length : 99; }; return m(a) - m(b) || (a < b ? -1 : 1); });
  for (let i = 0; i < 2; i++) { for (let x = layers.length - 2; x >= 0; x--) sortBy(layers[x], (n) => kids.get(n)); for (let x = 1; x < layers.length; x++) sortBy(layers[x], (n) => [...parents.get(n)]); }
  const pos = new Map();
  layers.forEach((l, x) => l.forEach((n, i) => pos.set(n, { x: 8 + x * (NW + CG), y: TOP + i * (NH + RG) })));
  const W = 16 + layers.length * NW + (layers.length - 1) * CG, H = TOP + Math.max(...layers.map((l) => l.length)) * (NH + RG);
  const path = (e) => {
    const c = pos.get(e.child), p = pos.get(e.parent);
    if (e.child === e.parent) return { d: `M${c.x + 36},${c.y} C${c.x + 36},${c.y - 22} ${c.x + 112},${c.y - 22} ${c.x + 112},${c.y - 1}`, lx: c.x + 74, ly: c.y - 20 };
    const x1 = c.x, y1 = c.y + NH / 2, x2 = p.x + NW + 1, y2 = p.y + NH / 2, dx = Math.max(24, (x1 - x2) / 2);
    return { d: `M${x1},${y1} C${x1 - dx},${y1} ${x2 + dx},${y2} ${x2},${y2}`, lx: (x1 + x2) / 2, ly: (y1 + y2) / 2 - 6 };
  };
  const edgeSvg = edges.map((e) => {
    const p = path(e), m = missing.has(e.parent);
    return `<path class="${m ? 'e miss' : 'e'}" d="${p.d}" marker-end="url(#${m ? 'ahm' : 'ah'})"><title>${e.child} (${e.cols}) to ${e.parent}${m ? ', table is missing' : ''}</title></path>${m || e.child === e.parent ? `<text class="el" x="${p.lx}" y="${p.ly}" text-anchor="middle">${e.cols}</text>` : ''}`;
  }).join('\n');
  const nodeSvg = nodes.map((n) => {
    const { x, y } = pos.get(n), m = missing.has(n);
    return `<g class="${m ? 'nd miss' : 'nd'}"><rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="8"/><text x="${x + NW / 2}" y="${y + (m ? 17 : 25)}" text-anchor="middle">${n}</text>${m ? `<text class="sm" x="${x + NW / 2}" y="${y + 32}" text-anchor="middle">\u2715 table is missing</text>` : ''}</g>`;
  }).join('\n');
  const desc = `Each arrow points from a child table to the parent table it references. ${plural(edges.length, 'foreign key')} link ${plural(nodes.length - missing.size, 'table')}${missing.size ? `. ${[...missing].join(', ')} ${missing.size === 1 ? 'is' : 'are'} referenced but missing, drawn dashed` : ''}. The same relationships are listed in the Plain Text and Grouped By Parent views.`;
  return `<svg class="rel-svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="rel-t rel-d" focusable="false">
<title id="rel-t">Relationship Diagram</title><desc id="rel-d">${desc}</desc>
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="ah"/></marker><marker id="ahm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="ah miss"/></marker></defs>
${edgeSvg}
${nodeSvg}
</svg>`;
}

export const CSS_DICT = `main>h1{margin-bottom:6px}
section.table,tr[id],main>h2,.na{scroll-margin-top:136px}
code,.mask,.null,td.id,[aria-label^="Columns of"] td:nth-child(-n+2),[aria-label^="Columns of"] td:nth-child(4),[aria-label^="Foreign keys of"] td:nth-child(-n+2),[aria-label^="Indexes of"] td:nth-child(1),[aria-label^="Indexes of"] td:nth-child(4),[aria-label^="Sample rows of"] th,#overview-table td:first-child a,section.table h3,.jump code,.rel-g b{font-family:ui-monospace,"Cascadia Mono",Consolas,Menlo,monospace;font-size:13px}
section.table h3{font-size:16px}
.null{font-style:normal}
.kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 12px;padding:0;list-style:none}
.kpi{display:block;padding:8px 14px;border-radius:12px;background:var(--surface);box-shadow:0 0 0 1px var(--ring);font-size:14px;color:var(--muted)}
.kpi.warn{box-shadow:0 0 0 1px color-mix(in srgb,var(--warn) 65%,var(--ring))}
.kpi.bad{box-shadow:0 0 0 1px color-mix(in srgb,var(--accent) 70%,var(--ring))}
.kpi .value{font-size:22px;font-weight:600;line-height:1.2;color:var(--fg);font-variant-numeric:tabular-nums}
.kpi .label{margin-left:8px;font-weight:600;color:var(--fg)}
.kpi .note{display:block;font-size:13px}
@media (max-width:900px){.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.flag::before{content:"\\25B2";font-size:9px;color:var(--warn-text)}
.miss-b{font-family:Roboto,"Segoe UI",system-ui,sans-serif;display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;border:1px dashed var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface));font-size:12px;font-weight:600;white-space:nowrap}
.miss-b::before{content:"\\2715";color:var(--accent);font-size:11px}
.na{margin:0 0 16px;padding:12px 16px;border-radius:12px;background:var(--surface);box-shadow:0 0 0 1px var(--ring)}
.na h2{display:flex;align-items:center;gap:8px;font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:var(--warn-text)}
.na ul{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;padding:0;list-style:none}
.na a{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid color-mix(in srgb,var(--warn) 65%,var(--ring));background:color-mix(in srgb,var(--warn) 12%,var(--surface));color:var(--fg);font-size:14px;text-decoration:none}
.na a.ref{border:1px dashed var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--surface))}
.na a:hover{border-color:var(--accent)}
.na a small{color:var(--muted);font-size:12px}
.jump{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin:0 0 8px;padding:8px 0;background:var(--page);border-bottom:1px solid var(--grid)}
.jr{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}
.jump ul{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}
.jump .filters{margin:0;flex-wrap:wrap}
.jump li a,.jump .filters button{display:inline-flex;align-items:center;min-height:44px;min-width:44px;padding:8px 14px;border:1px solid var(--ring);border-radius:999px;background:var(--surface);color:var(--fg);font:inherit;font-size:14px;text-decoration:none;white-space:nowrap}
.jump .filters button{background:var(--page);color:var(--muted)}
.jump .filters button[aria-pressed="true"]{color:var(--fg);background:color-mix(in srgb,var(--accent) 14%,var(--surface));border-color:var(--accent)}
.jump li a:hover{border-color:var(--accent)}
.jump label{width:auto;margin:0}
.jq{flex:1 1 200px;min-width:0;display:flex;justify-content:flex-end}
.jump input[type=search]{flex:0 1 280px;min-width:0;width:100%}
@media (max-width:640px){.jump{gap:6px;padding:6px 0}.jq{order:-1;flex:1 1 100%}.jump input[type=search]{flex:1 1 100%}.jr{flex:1 1 100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:8px}.jr ul,.jr .filters{flex-wrap:nowrap;flex:none}section.table,tr[id],main>h2,.na{scroll-margin-top:130px}}
#dcount{margin:0 0 12px}
.reqnote{margin:0 0 14px;padding:10px 14px;border-radius:12px;background:var(--surface);box-shadow:0 0 0 1px var(--ring);font-size:14px;color:var(--muted)}
.reqnote strong{color:var(--fg)}
a.req{display:inline-block;margin-left:4px;color:var(--accent);font-weight:700;text-decoration:none}
details.sec{margin:6px 0 0}
details.sec[open]{margin-bottom:12px}
details.sec>.scroll{margin:0 0 12px}
.rel-g{margin:0 0 16px;padding:0;list-style:none;display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}
.rel-g li{padding:10px 14px;border-radius:12px;background:var(--surface);box-shadow:0 0 0 1px var(--ring);font-size:14px}
.rel-g li.miss-p{box-shadow:0 0 0 1px var(--accent)}
.rel-g .kids{display:block;margin-top:2px;color:var(--muted)}
.rel-svgwrap{padding:12px}
.rel-svg{display:block;width:100%;min-width:900px;height:auto}
.rel-svg .e{fill:none;stroke:var(--faint);stroke-width:1.6}
.rel-svg .e.miss{stroke:var(--accent);stroke-width:2.2;stroke-dasharray:7 5}
.rel-svg .ah{fill:var(--faint)}
.rel-svg .ah.miss{fill:var(--accent)}
.rel-svg .nd rect{fill:var(--raise);stroke:var(--axis);stroke-width:1.2}
.rel-svg .nd.miss rect{fill:var(--surface);stroke:var(--accent);stroke-width:2;stroke-dasharray:6 4}
.rel-svg text{fill:var(--fg);font:13px ui-monospace,"Cascadia Mono",Consolas,Menlo,monospace}
.rel-svg text.sm{font:600 11px Roboto,"Segoe UI",system-ui,sans-serif}
.rel-svg text.el{font:12px Roboto,"Segoe UI",system-ui,sans-serif;fill:var(--fg);paint-order:stroke;stroke:var(--surface);stroke-width:4px}
.key{display:flex;flex-wrap:wrap;gap:6px 18px;margin:0 0 16px;padding:0;list-style:none;font-size:13px;color:var(--muted)}
.key li{display:inline-flex;align-items:center;gap:8px}
.key .ln{display:inline-block;width:34px;border-top:2px solid var(--faint)}
.key .ln.miss{border-top:2px dashed var(--accent)}
.rel-pre{margin:0 0 16px}
.tcard>summary{flex-wrap:wrap;gap:4px 12px;padding:6px 0;color:var(--fg)}
.tcard>summary h3{font-size:16px}
.tcard .meta{color:var(--muted);font-size:13px;font-weight:400}
.tcard .sep{margin:0 4px}
.tcard .badges{display:inline-flex;flex-wrap:wrap;gap:6px}
.tdesc{margin:4px 0 8px}
.tcard>details.sec{margin-left:0}
tr.grp th{font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);background:var(--page);padding:6px 14px}
tr.auto td{color:var(--muted);font-weight:400}
.miss-t{color:var(--fg);font-weight:600}
.miss-t::before{content:"\\2715\\00a0";color:var(--accent)}
.copyrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 8px}
.copybtn{min-height:44px;min-width:44px;padding:8px 18px;font:inherit;font-size:14px;font-weight:600;border-radius:10px;cursor:pointer;border:1px solid var(--accent);background:var(--accent);color:var(--on-accent)}
.copybtn:hover{filter:brightness(1.08)}
.copystate{font-size:14px;color:var(--muted)}`;

export const DICT_JS = `(function(){
var q=document.getElementById('dq'),cnt=document.getElementById('dcount'),status='all';
var secs=[].slice.call(document.querySelectorAll('section.table[data-find]'));
var rows=[].slice.call(document.querySelectorAll('#overview-table tbody tr'));
var lis=[].slice.call(document.querySelectorAll('nav[aria-label="Jump to a table"] li'));
var sb=[].slice.call(document.querySelectorAll('#dstatus button'));
function idOf(el){var a=el.querySelector('a');return a?a.getAttribute('href').slice(1):''}
function apply(){var t=q.value.toLowerCase().trim(),n=0,ok={};
secs.forEach(function(s){var f=s.getAttribute('data-find'),i=' '+s.getAttribute('data-issues')+' ';
var show=(!t||f.indexOf(t)>=0)&&(status==='all'||i.indexOf(' '+status+' ')>=0);s.hidden=!show;ok[s.id]=show;if(show)n++});
rows.forEach(function(r){r.hidden=!ok[idOf(r)]});
lis.forEach(function(l){l.hidden=!ok[idOf(l)]});
cnt.textContent=n===0?'No Objects Match. Choose All Objects And Clear The Search To See All '+secs.length+'.':'Showing '+n+' Of '+secs.length+' Objects'}
sb.forEach(function(b){b.addEventListener('click',function(){status=b.getAttribute('data-status');sb.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});apply()})});
q.addEventListener('input',apply);
document.addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;
var el=document.getElementById(a.getAttribute('href').slice(1));
if(el&&el.matches('section.table')){var c=el.querySelector('details.tcard');if(c)c.open=true}
if(el)for(var d=el.closest('details');d;d=d.parentElement?d.parentElement.closest('details'):null)d.open=true;
if(el&&el.closest('[hidden]')){q.value='';status='all';sb.forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-status')==='all'))});apply()}});
var cb=document.getElementById('relcopy'),cs=document.getElementById('copystate'),pre=document.getElementById('relpre');
function said(m){cs.textContent=m;setTimeout(function(){cs.textContent=''},3000)}
function pick(){var r=document.createRange();r.selectNodeContents(pre);var g=getSelection();g.removeAllRanges();g.addRange(r)}
function fallback(){pick();var ok=false;try{ok=document.execCommand('copy')}catch(e){}said(ok?'Copied':'Selected. Press Ctrl+C To Copy')}
cb.addEventListener('click',function(){var t=pre.textContent;
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){said('Copied')},fallback)}else fallback()});
var rb=[].slice.call(document.querySelectorAll('#relview button'));
rb.forEach(function(b){b.addEventListener('click',function(){rb.forEach(function(x){var on=x===b;x.setAttribute('aria-pressed',String(on));document.getElementById(x.getAttribute('data-panel')).hidden=!on})})});
})();`;

export function dictionary(html) {
  // 1. put back to plain: take out our blocks and the per-table footnotes, and the package's own summary line and Relationships section
  for (const n of ['dict-top', 'dict-ov', 'dict-rel', 'dict-note', 'dict-missing', 'dict-js']) html = drop(html, n);
  html = html.replace(/<p class="status" role="status">[^<]*<\/p>\n?/, '').replace(FOOT, '');
  html = html.replace(/<h2>Relationships<\/h2>[\s\S]*?(?=<h2(?: id="tables")?>Tables<\/h2>)/, '');
  html = html.replace(/<h2(?: id="[^"]*")?>(Overview|Tables)<\/h2>/g, (m, t) => `<h2 id="${t.toLowerCase()}">${t}</h2>`);
  html = html.replace(/<table(?: id="overview-table")?>/, '<table id="overview-table">');

  // 2. the page's own data
  const tables = parse(html);
  const edges = tables.flatMap((t) => t.fks.map((f) => ({ child: t.name, cols: f.cols, parent: f.parent, pcols: f.pcols, missing: f.missing })))
    .sort((a, b) => (a.child < b.child ? -1 : a.child > b.child ? 1 : a.parent < b.parent ? -1 : a.parent > b.parent ? 1 : 0));
  const missing = new Set(edges.filter((e) => e.missing).map((e) => e.parent));
  const nCols = tables.reduce((n, t) => n + t.columns.length, 0);
  const undoc = tables.flatMap((t) => t.columns.filter((c) => c.flag).map((c) => ({ table: t.name, col: c.name, id: t.id })));
  const noDocTables = tables.filter((t) => t.flag);
  const maskedCols = [...new Set(tables.flatMap((t) => t.masked))];
  const nTables = tables.filter((t) => t.kind === 'Table').length, nViews = tables.filter((t) => t.kind === 'View').length;
  const brokenFk = edges.filter((e) => e.missing);
  const idxTotal = tables.reduce((n, t) => n + t.indexes, 0);
  const by = (k) => tables.filter((t) => t.issues.includes(k)).length;

  // 3. per-table: data for the filter, ids on the columns that need a description, mono and mask spans, collapsed Indexes and Sample Rows
  html = html.replace(/<section class="table" id="(t\d+)"[^>]*>([\s\S]*?)<\/section>/g, (m, id, body) => {
    const t = tables.find((x) => x.id === id);
    const words = { desc: 'needs a description', ref: 'missing reference', mask: 'masked' };
    const find = [t.name, t.kind.toLowerCase(), ...t.issues.map((i) => words[i])].join(' ').toLowerCase();
    // one collapsible card per object: the header line (kind, primary key, masked columns, issue badges) replaces the facts list
    if (body.includes('<ul class="facts">')) {
      const badges = (t.issues.includes('desc') ? '<span class="flag">Needs A Description</span>' : '') + (t.issues.includes('ref') ? '<span class="miss-b">Missing Reference</span>' : '');
      const sep = '<span class="sep" aria-hidden="true"> \u00b7 </span>';
      const head = `<h3 id="${id}-h">${t.name}</h3><span class="meta" data-kind="${t.kindFull}" data-pk="${t.pk}" data-masked="${t.masked.join(', ')}">Kind: ${t.kindFull}${sep}Primary Key: ${t.pk}${t.masked.length ? `${sep}Masked: ${t.masked.join(', ')}` : ''}</span>${badges ? `<span class="badges">${badges}</span>` : ''}`;
      body = body.replace(/\n?<h3 id="t\d+-h">[^<]*<\/h3>\n?/, '\n').replace(/<ul class="facts">[\s\S]*?<\/ul>\n?/, '');
      body = `\n<details class="tcard" open><summary>${head}</summary>\n<p class="tdesc">${t.descHtml}</p>${body.replace(/^\n/, '')}</details>\n`;
    }
    body = body.replace(/<tr(?: id="[^"]*")?><td>([^<]*)<\/td>((?:(?!<\/tr>)[\s\S])*class="flag"[\s\S]*?)<\/tr>/g, (r, c, rest) => `<tr id="c-${t.name}-${c}"><td>${c}</td>${rest}</tr>`);
    body = body.replace(/<td>No<\/td><td><\/td><td>Primary Key<\/td>/g, '<td>No <a class="req" href="#reqnote" aria-label="Why Required is No on a primary key">*</a></td><td></td><td>Primary Key</td>');
    body = body.replace(/ \(table is missing\)<\/td>/g, ' <span class="miss-b">Table Is Missing</span></td>');
    body = body.replace(/<td>\*\*\*<\/td>/g, '<td><span class="mask">***</span></td>');
    // automatic indexes: named ones first, then a small label, then the sqlite_autoindex_ rows in quieter text
    body = body.replace(/(aria-label="Indexes of [^"]*"[^>]*>[\s\S]*?<tbody>\n?)([\s\S]*?)(<\/tbody>)/, (x, a, rowsHtml, z) => {
      const rs = [...rowsHtml.matchAll(/<tr(?: [^>]*)?><td[\s\S]*?<\/tr>/g)].map((r) => r[0].replace(/^<tr class="auto">/, '<tr>'));
      const auto = rs.filter((r) => /<td>sqlite_autoindex_/.test(r)), named = rs.filter((r) => !auto.includes(r));
      return a + [...named, ...(auto.length ? ['<tr class="grp"><th scope="rowgroup" colspan="5">Automatic Indexes</th></tr>', ...auto.map((r) => r.replace(/^<tr>/, '<tr class="auto">'))] : [])].join('\n') + '\n' + z;
    });
    body = body.replace(/<h4>(Columns|Foreign Keys|Indexes|Sample Rows)<\/h4>\n(<div class="scroll"[^>]*>[\s\S]*?<\/table><\/div>)/g, (x, h, div) => `<details class="sec"${h === 'Columns' ? ' open' : ''}><summary>${h} (${(div.match(/<tr(?: [^>]*)?><td/g) || []).length})</summary>\n${div}\n</details>`);
    return `<section class="table" id="${id}" aria-labelledby="${id}-h" data-find="${find}" data-issues="${t.issues.join(' ')}">${body}</section>`;
  });

  // 4. top: disclosure, four KPI cards, Needs Attention strip, sticky section bar
  const pills = [
    ...noDocTables.map((t) => `<li><a href="#${t.id}"><span aria-hidden="true">\u25B2</span> <code>${t.name}</code> <small>Table Description</small></a></li>`),
    ...undoc.map((u) => `<li><a href="#c-${u.table}-${u.col}"><span aria-hidden="true">\u25B2</span> <code>${u.table}.${u.col}</code> <small>Column Description</small></a></li>`),
    ...[...missing].map((n) => `<li><a class="ref" href="#relationships"><span aria-hidden="true">\u2715</span> <code>${n}</code> <small>Missing Table</small></a></li>`),
  ];
  const top = `<p class="lede">Mock data for an illustrative bike repair shop. This page is read only, and personal details in the sample rows are masked.</p>
<ul class="kpis" aria-label="Summary">
<li class="kpi"><span class="value">${tables.length}</span><span class="label">Objects</span><span class="note">${plural(nTables, 'table')} and ${plural(nViews, 'view')}</span></li>
<li class="kpi warn"><span class="value">${nCols - undoc.length} of ${nCols}</span><span class="label">Documented Columns</span><span class="note"><span aria-hidden="true">\u25B2</span> ${undoc.length} need a description</span></li>
<li class="kpi bad"><span class="value">${brokenFk.length}</span><span class="label">Broken Foreign Keys</span><span class="note"><span aria-hidden="true">\u2715</span> of ${edges.length}, ${[...missing].join(', ')} is missing</span></li>
<li class="kpi"><span class="value">${maskedCols.length}</span><span class="label">Masked Columns</span><span class="note">${maskedCols.join(', ')}</span></li>
</ul>
<section class="na" aria-labelledby="na-h"><h2 id="na-h">Needs Attention <span class="count">${pills.length}</span></h2>
<ul>
${pills.join('\n')}
</ul></section>
<nav class="jump" aria-label="Sections"><div class="jr"><ul class="jl"><li><a href="#overview">Overview</a></li><li><a href="#relationships">Relationships</a></li><li><a href="#tables">Tables</a></li><li><a href="#missing">Missing Docs</a></li></ul>
<div class="filters jf" id="dstatus" role="group" aria-label="Filter By Status"><button type="button" data-status="all" aria-pressed="true">All (${tables.length})</button><button type="button" data-status="desc" aria-pressed="false">Needs Docs (${by('desc')})</button><button type="button" data-status="ref" aria-pressed="false">Broken Foreign Keys (${by('ref')})</button></div></div>
<div class="jq"><label class="sr" for="dq">Filter Tables By Name Or Issue</label><input type="search" id="dq" placeholder="Filter By Name Or Issue" autocomplete="off"></div></nav>`;
  html = html.replace(/(<h1>[^<]*<\/h1>\n?)/, (m) => m + block('dict-top', top));

  // 5. Overview: one shared legend for the sample rows, and the status filter
  const ov = `<p class="sub" id="sample-note">${LEGEND}<span class="mask">***</span>.</p>
<p class="sub" id="dcount" role="status">Showing ${tables.length} Of ${tables.length} Objects</p>`;
  html = html.replace(/(<h2 id="overview">Overview<\/h2>\n?)/, (m) => m + block('dict-ov', ov));

  // 6. Relationships: plain text, diagram, grouped by parent
  const line = (e) => `${e.child} (${e.cols}) -&gt; ${e.parent} (${e.pcols})${e.missing ? ' <span class="miss-t">(table is missing)</span>' : ''}`;
  const groups = new Map();
  for (const e of edges) (groups.get(e.parent) || groups.set(e.parent, []).get(e.parent)).push(e);
  const grouped = [...groups].map(([p, es]) => `<li${missing.has(p) ? ' class="miss-p"' : ''}><b>${p}</b> (${[...new Set(es.map((e) => e.pcols))].join('; ')})${missing.has(p) ? ' <span class="miss-b">Table Is Missing</span>' : ''}<span class="kids"><span aria-hidden="true">\u2190</span><span class="sr">is referenced by</span> ${es.map((e) => `${e.child} (${e.cols})`).join(', ')}</span></li>`).join('\n');
  const rel = `<h2 id="relationships">Relationships</h2>
<p>${plural(edges.length, 'foreign key')}, each shown as the child columns pointing at the parent columns. ${brokenFk.length ? `${plural(brokenFk.length, 'foreign key')} point${brokenFk.length === 1 ? 's' : ''} at a table that is missing.` : ''}</p>
<div class="filters" id="relview" role="group" aria-label="Relationship View"><button type="button" data-panel="rel-text" aria-pressed="true">Plain Text</button><button type="button" data-panel="rel-diagram" aria-pressed="false">Diagram</button><button type="button" data-panel="rel-group" aria-pressed="false">Grouped By Parent</button></div>
<div id="rel-text"><div class="copyrow"><button type="button" id="relcopy" class="copybtn">Copy Relationships</button><span id="copystate" class="copystate" aria-live="polite"></span></div>
<pre class="rel-pre" id="relpre" tabindex="0" role="region" aria-label="Relationship map, child to parent"><code>${edges.map(line).join('\n')}</code></pre></div>
<div id="rel-diagram" hidden><div class="scroll rel-svgwrap" role="region" aria-label="Relationship diagram" tabindex="0">
${diagram(edges, missing)}
</div>
<ul class="key" aria-label="Diagram key"><li><span class="ln" aria-hidden="true"></span>Solid line: foreign key, from child to parent</li><li><span class="ln miss" aria-hidden="true"></span>Dashed line: the parent table is missing</li></ul></div>
<div id="rel-group" hidden><ul class="rel-g">
${grouped}
</ul></div>`;
  html = html.replace(/(<\/div>\n)(<h2 id="tables">Tables<\/h2>)/, (m, a, b) => a + block('dict-rel', rel) + b);

  // 7. note on Required, after the jump list of tables
  const note = `<p class="reqnote" id="reqnote"><strong>Required on a primary key:</strong> an INTEGER PRIMARY KEY column in SQLite is filled in automatically, so it is never empty even though Required says No. Other primary key types are only required when the column says so.</p>`;
  html = html.replace(/(<nav aria-label="Jump to a table">[\s\S]*?<\/nav>\n?)/, (m) => m + block('dict-note', note));

  // 8. Missing Docs, at the end
  const md = `<h2 id="missing">Missing Docs</h2>
<p>${plural(noDocTables.length + undoc.length, 'item')} still ${noDocTables.length + undoc.length === 1 ? 'needs' : 'need'} a description. Each name links to its table.</p>
<div class="scroll" role="region" aria-label="Missing descriptions" tabindex="0"><table><thead><tr><th scope="col">Name</th><th scope="col">Missing</th><th scope="col">Status</th></tr></thead><tbody>
${[...noDocTables.map((t) => `<tr><td><a href="#${t.id}">${t.name}</a></td><td>Table description</td><td><span class="flag">Needs A Description</span></td></tr>`),
    ...undoc.map((u) => `<tr><td><a href="#c-${u.table}-${u.col}">${u.table}.${u.col}</a></td><td>Column description</td><td><span class="flag">Needs A Description</span></td></tr>`)].join('\n')}
</tbody></table></div>`;
  html = html.replace(/\n<\/main>/, (m) => '\n' + block('dict-missing', md) + '</main>');

  // 9. the page script, allowed by hash in the page's security policy
  html = html.replace(/\n<\/body>/, () => `\n${block('dict-js', `<script>${DICT_JS}</script>`)}</body>`);
  return html;
}
