// The one look shared by the nine sample pages under assets/ (the six samples; the Enablement Trackers sample is four pages).
// Single sources: scripts/sample-shared.css (colours, top bar, cards, chips, tables, banner) and scripts/sample-shared.js (the light and dark toggle).
// applyLook() puts both into a page between markers, adds the top bar (breadcrumb, Read Only pill, back link, theme toggle) and, for the
// dashboard, rebuilds the daily upload bar chart from the page's own day table. It is safe to run again: it replaces what it put there before.
// Run: node scripts/sample-look.mjs          (restyle every sample page in place)
//      node scripts/sample-look.mjs --check  (exit 1 if any page is out of date; the specs use the same check)
// scripts/build-samples.mjs calls applyLook() after it regenerates a page, so the look survives regeneration.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS_DICT, DICT_JS, dictionary } from './sample-dictionary.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHARED_CSS = fs.readFileSync(path.join(ROOT, 'scripts', 'sample-shared.css'), 'utf8').trim();
export const SHARED_JS = fs.readFileSync(path.join(ROOT, 'scripts', 'sample-shared.js'), 'utf8').trim();
const hashOf = (js) => `'sha256-${crypto.createHash('sha256').update(js).digest('base64')}'`;
const JS_HASH = hashOf(SHARED_JS);
export const DICT_HASH = hashOf(DICT_JS);

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- page-specific CSS (the shared block does the rest)
const CSS_DASHBOARD = `.attn{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 16px;padding:8px 14px;border-radius:12px;background:var(--surface);box-shadow:0 0 0 1px var(--ring)}
.attn .lead{font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--warn-text)}
.attn .filters{margin:0}
.lede{max-width:none;font-size:15px}
@media (min-width:1400px){.lede{white-space:nowrap}}
.two{display:grid;grid-template-columns:minmax(0,2fr) minmax(280px,1fr);gap:16px;margin:0 0 16px;align-items:start}
@media (max-width:900px){.two{grid-template-columns:minmax(0,1fr)}}
.two .card{margin:0}
.bars{list-style:none;margin:0;padding:0;display:grid;gap:12px}
.bar-row{display:grid;grid-template-columns:minmax(120px,170px) 1fr 24px;align-items:center;gap:12px;font-size:14px}
.bar-row .cat{color:var(--muted);text-align:right}
.bar-row .track{display:block;border-left:1px solid var(--axis)}
.bar-row .fill{display:block;height:20px;min-width:4px;border-radius:0 4px 4px 0;background:var(--bad)}
.bar-row .val{font-weight:600;font-variant-numeric:tabular-nums}
.pr-latest{border-top:1px solid var(--grid);padding-top:12px;margin-top:16px;font-size:14px}
:root{--bad:#a94d2b}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bad:#d97757}}
:root[data-theme=dark]{--bad:#d97757}
:root{--bar-a:#2f7a80;--bar-b:#55709b}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bar-a:#5fb0b4;--bar-b:#8aa4d6}}
:root[data-theme=dark]{--bar-a:#5fb0b4;--bar-b:#8aa4d6}
.cw{container-type:inline-size;margin:0 0 4px}
.cw svg{display:block;width:100%;height:auto;font-family:inherit}
.cw .svg-narrow{display:none}
@container (max-width:560px){.cw .svg-wide{display:none}.cw .svg-narrow{display:block}}
.cw .grid{stroke:var(--grid);stroke-width:1}
.cw .tick,.cw .ylab{fill:var(--muted);font-size:12px}
.cw .dbar.w0{fill:var(--bar-a)}
.cw .dbar.w1{fill:var(--bar-b)}
.cw .band{fill:color-mix(in srgb,var(--bad) 16%,transparent)}
.cw .zero{fill:var(--bad)}
.cw .off{stroke:var(--faint);stroke-width:1;stroke-dasharray:3 3}
.cw .lead{stroke:var(--bad);stroke-width:1}
.cw .tag rect{fill:color-mix(in srgb,var(--bad) 12%,var(--surface));stroke:var(--bad);stroke-width:1}
.cw .tag text{fill:var(--bad);font-size:12px;font-weight:600}
.cw .tag .tri{fill:var(--bad)}
.cw .tag .bang{fill:var(--surface);font-size:9px;font-weight:700}
.legend{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:12px 0 0;padding:0;list-style:none;font-size:13px;color:var(--muted)}
.legend li{display:inline-flex;align-items:center;gap:6px}
.sw{display:inline-block;width:14px;height:14px;border-radius:3px}
.sw.w0{background:var(--bar-a)}
.sw.w1{background:var(--bar-b);margin-left:-3px}
.sw.gap{background:color-mix(in srgb,var(--bad) 30%,var(--surface));box-shadow:inset 0 -3px 0 var(--bad)}
.sw.offd{width:0;height:16px;border-radius:0;border-left:1px dashed var(--faint);margin:0 6px}
.chart-sum{margin:12px 0 0;color:var(--fg)}
@media (max-width:520px){.bar-row{grid-template-columns:minmax(90px,120px) 1fr 24px}}`;

const CSS_TRACKERS = `.cards .card h2{margin:0 0 4px}
.board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:start;margin:8px 0 24px}
.kcol{background:var(--raise);border-radius:12px;padding:12px 12px 14px;box-shadow:0 0 0 1px var(--ring)}
.kcol h3{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0;font-size:15px;color:var(--fg)}
.kcol h3 .kn{min-width:28px;padding:2px 8px;border-radius:999px;text-align:center;font-size:13px;background:var(--surface);box-shadow:0 0 0 1px var(--ring)}
.kcard{background:var(--surface);border-radius:10px;box-shadow:0 0 0 1px var(--ring);padding:12px;margin-top:10px}
.kcard b{display:block;font-size:15px}
.kcard small{color:var(--muted);font-weight:400}
.kcard .role{display:block;color:var(--muted);font-size:13px;margin-top:2px}
.kcard .bar{display:block;width:100%;margin:10px 0 6px}
.kcard .steps{display:block;font-size:13px;color:var(--muted);margin-bottom:8px}
.kempty{margin:10px 0 0;font-size:13px;color:var(--muted)}
@media (max-width:760px){.board{grid-template-columns:minmax(0,1fr)}}
.cards .card.t-people{box-shadow:0 0 0 1px var(--ring),inset 0 4px 0 color-mix(in srgb,var(--accent) 45%,transparent)}
.cards .card.t-prog{background:color-mix(in srgb,var(--series) 9%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--series) 45%,var(--ring))}
.cards .card.t-prog b{color:var(--series)}
.cards .card.t-gap{background:color-mix(in srgb,var(--gap) 11%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--gap) 55%,var(--ring))}
.cards .card.t-gap b{color:var(--gap)}
.cards .card.t-find{background:color-mix(in srgb,var(--warn) 11%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--warn) 65%,var(--ring))}
.cards .card.t-find b{color:var(--warn-text)}
.cards .card.c-info{background:color-mix(in srgb,var(--series) 9%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--series) 45%,var(--ring))}
.cards .card.c-info b{color:var(--series)}
.cards .card.c-ok{background:color-mix(in srgb,var(--ok) 10%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--ok) 50%,var(--ring))}
.cards .card.c-ok b{color:var(--ok)}
.cards .card.c-bad{background:color-mix(in srgb,var(--bad) 10%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--bad) 50%,var(--ring))}
.cards .card.c-bad b{color:var(--bad)}
.cards .card.c-warn{background:color-mix(in srgb,var(--warn) 11%,var(--surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--warn) 65%,var(--ring))}
.cards .card.c-warn b{color:var(--warn-text)}
.tbar{display:block;width:100%;height:8px;margin-top:10px;border-radius:4px;background:var(--raise);box-shadow:inset 0 0 0 1px var(--ring);overflow:hidden}
.tbar span{display:block;height:100%;background:var(--series)}
.filters button .cnt{display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;margin-left:8px;padding:0 6px;border-radius:999px;background:var(--gap);color:var(--on-gap);font-size:12px;font-weight:600}
.filters button[hidden]{display:none}
.mlegend{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:center}
.mlegend .lg-ok{color:var(--ok);font-weight:700}
.mlegend .lg-gap{color:var(--gap);font-weight:700}
.mx{border-collapse:separate;border-spacing:0;table-layout:fixed;width:100%;min-width:780px}
.mx th:first-child,.mx td:first-child{width:190px}
.mx thead th:not(:first-child){text-align:center;overflow-wrap:anywhere}
.mx tbody th,.mx tbody td{padding-top:4px;padding-bottom:4px}
.mx th[scope=row] .pn{display:block;font-weight:600;color:var(--fg)}
.mx .pr{display:block;font-weight:400;font-size:13px;color:var(--muted)}
.mx td.sk{text-align:center;white-space:nowrap;font-weight:400;padding:6px;line-height:38px;border-radius:14px;background-clip:content-box}
.mx td.ok{background-color:color-mix(in srgb,var(--ok) 15%,var(--surface))}
.mx td.gap{background-color:color-mix(in srgb,var(--gap) 12%,var(--surface))}
.mx td.ok [aria-hidden]{color:var(--ok);font-weight:700}
.mx td.gap .gp{color:var(--gap);font-weight:700}
.mx th,.mx td{border-bottom:0}
.mx tbody th{background:none}
.mx td.na{color:var(--muted);background:none}
.mx .v{font-weight:600;font-variant-numeric:tabular-nums}
.fwrap,.scroll{position:relative}
.fh{display:inline-flex;align-items:center}
.fbtn{position:relative;display:inline-flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;min-width:44px;min-height:44px;margin:-12px -10px -12px 2px;padding:0;border:0;border-radius:10px;background:transparent;color:var(--muted);cursor:pointer}
.fbtn:hover{color:var(--fg);background:var(--raise)}
.fbtn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round}
.fbtn[data-on=true]{color:var(--accent)}
.fbtn[data-on=true] svg{fill:color-mix(in srgb,var(--accent) 25%,transparent)}
.fbtn[data-on=true]::after{content:"\\2713";position:absolute;top:9px;right:7px;font-size:11px;font-weight:700;line-height:1}
.fpop{position:absolute;z-index:5;width:min(280px,100%);padding:6px 14px 8px;background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring),0 8px 24px rgba(0,0,0,.18)}
.fpop label{display:flex;align-items:center;gap:10px;min-height:44px;margin:0;font-weight:400;cursor:pointer}
.fpop label.lab{display:block;min-height:0;margin:8px 0 6px;font-weight:600;cursor:default}
.fpop input[type=checkbox],.fpop input[type=radio]{width:20px;height:20px;margin:0;accent-color:var(--accent)}
.fpop input[type=search]{width:100%;margin-bottom:6px}
:root{--gap:#a9470a;--on-gap:#ffffff}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--gap:#ff9a5c;--on-gap:#0e1013}}
:root[data-theme=dark]{--gap:#ff9a5c;--on-gap:#0e1013}`;

const CSS_KB = `#count{font-weight:600;margin:12px 0}
#results{list-style:none;margin:0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));align-items:stretch}
#results li,#empty{background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:16px 18px}
#results h2{font-size:17px;margin:0}
@media (min-width:760px){#results h2{min-height:calc(2 * 1.3em)}}
#results li{display:flex;flex-direction:column}
#results li{position:relative;cursor:pointer}
#results h2 a::after{content:"";position:absolute;inset:0;border-radius:12px}
#results li:hover{background:var(--raise);box-shadow:0 0 0 1px var(--accent)}
#results li:hover a{color:var(--fg)}
#results li:has(a:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
#results a:focus-visible{outline:none}
#results a{display:inline-flex;align-items:center;min-height:44px}
.meta{color:var(--muted);font-size:14px;margin:0 0 6px}
.err{margin:6px 0 0;font-size:15px}
code{background:var(--raise);padding:1px 5px;border-radius:4px}
.hint{color:var(--muted)}`;

const PILL = 'Read Only \u00b7 Mock Data';
const T = '../../../enablement/enablement-trackers/';
const trackerPage = (file, name) => ({ file: `assets/enablement-trackers/sample/${file}`, section: 'Enablement', name, back: [T, 'Back To Enablement Trackers'], pill: PILL, w: '1200px', css: CSS_TRACKERS, csp: false });

export const PAGES = [
  { file: 'assets/upload-audit/sample-dashboard.html', section: 'Operations', name: 'Upload Audit Dashboard', back: ['../../operations/upload-audit/', 'Back To Upload Audit'], pill: PILL, w: '1440px', css: CSS_DASHBOARD, chart: true },
  { file: 'assets/rollout-gate/sample-report.html', section: 'Operations', name: 'Rollout Gate Sample Report', back: ['../../operations/rollout-gate/', 'Back To Rollout Gate'], pill: PILL, w: '1200px', css: `.scn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;align-items:start}
.scn{margin:0;background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:4px 16px}
.scn[open]{grid-column:1/-1;margin:0;padding-bottom:12px}
.scn summary{display:grid;grid-template-columns:auto 1fr;column-gap:10px;row-gap:4px;padding:10px 0;min-height:44px;align-items:start;color:var(--fg)}
.scn summary::before{grid-row:1/3}
.scn summary code{font-weight:700}
.scn-meta{grid-column:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:400;color:var(--muted)}` },
  { file: 'assets/ap-controls/sample-report.html', section: 'Operations', name: 'AP Controls Sample Report', back: ['../../operations/ap-controls/', 'Back To AP Controls'], pill: PILL, w: '1200px', css: '' },
  { file: 'assets/schema-docs/sample-dictionary.html', section: 'Operations', name: 'Schema Docs Sample Dictionary', back: ['../../operations/schema-docs/', 'Back To Schema Docs'], pill: PILL, w: '1200px', css: CSS_DICT, csp: true, dict: true },
  { file: 'assets/knowledge-base/sample-search.html', section: 'Enablement', name: 'Knowledge Base Sample Search', back: ['../../enablement/knowledge-base/', 'Back To Knowledge Base'], pill: 'Read Only \u00b7 Illustrative Examples', w: '1200px', css: CSS_KB, topics: true },
  trackerPage('index.html', 'Enablement Trackers Sample'),
  { ...trackerPage('onboarding.html', 'Onboarding Tracker'), board: true },
  { ...trackerPage('close.html', 'Month-End Close'), tint: true },
  { ...trackerPage('health.html', 'Process Health Check'), tint: true },
];

const SUN = '<svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>';
const topbar = (c) => `<!--sample-topbar:start-->
<a class="skip" href="#main">Skip To Main Content</a>
<header class="topbar"><div class="topbar-in"><nav class="crumbs" aria-label="You are here"><strong>Iqrar Rizvi</strong><span class="sep" aria-hidden="true">/</span><span>${esc(c.section)}</span><span class="sep" aria-hidden="true">/</span><span aria-current="page">${esc(c.name)}</span></nav><div class="toplinks"><span class="tb">${esc(c.pill)}</span><a class="tb" href="${c.back[0]}">${esc(c.back[1])} <span aria-hidden="true">&nearr;</span></a><button class="tb" id="theme-toggle" type="button" aria-label="Switch to Dark Mode" title="Switch to Dark Mode">${SUN}${MOON}</button></div></div></header>
<script>${SHARED_JS}</script>
<!--sample-topbar:end-->`;

// ---- the bar chart: one bar per working day, built from the page's own day table (inline SVG, two layouts: wide and narrow)
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (iso) => `${MONTH[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
const GEOM = {
  wide: { id: 'w', W: 760, H: 330, L: 56, R: 12, T: 52, B: 34, fs: 12, tagRows: 1, every: 2 },
  narrow: { id: 'n', W: 340, H: 372, L: 44, R: 8, T: 78, B: 34, fs: 12, tagRows: 3, every: 4 },
};

function svgChart(days, g) {
  const byDay = new Map(days.map((d) => [d.day, d.lines]));
  const utc = (s) => new Date(`${s}T00:00:00Z`);
  const iso = (d) => d.toISOString().slice(0, 10);
  const start = new Date(utc(days[0].day)); start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  const last = utc(days[days.length - 1].day);
  const slots = [];
  for (const w = new Date(start); w <= last; w.setUTCDate(w.getUTCDate() + 7)) {
    for (let i = 0; i < 5; i += 1) { const d = new Date(w); d.setUTCDate(d.getUTCDate() + i); slots.push(iso(d)); }
  }
  const YMAX = 20, plotW = g.W - g.L - g.R, plotH = g.H - g.T - g.B, slot = plotW / slots.length, bw = Math.max(2.5, slot * 0.72);
  const y = (n) => +(g.T + plotH - (n / YMAX) * plotH).toFixed(1);
  const f = (n) => +n.toFixed(1);
  const out = [];
  for (const t of [0, 5, 10, 15, 20]) out.push(`<line class="grid" x1="${g.L}" x2="${g.W - g.R}" y1="${y(t)}" y2="${y(t)}"/><text class="tick" x="${g.L - 6}" y="${y(t) + 4}" text-anchor="end">${t}</text>`);
  out.push(`<text class="ylab" transform="translate(${g.fs} ${f(g.T + plotH / 2)}) rotate(-90)" text-anchor="middle">Lines Uploaded</text>`);
  const gaps = [];
  slots.forEach((day, i) => {
    const cx = g.L + slot * i + slot / 2, x = f(cx - bw / 2);
    if (!byDay.has(day)) { out.push(`<line class="off" x1="${f(cx)}" x2="${f(cx)}" y1="${g.T}" y2="${y(0)}"/>`); return; }
    const n = byDay.get(day);
    if (n === 0) {
      gaps.push({ day, cx });
      out.push(`<rect class="band" x="${f(cx - slot / 2)}" y="${g.T}" width="${f(slot)}" height="${f(plotH)}"/><rect class="dbar zero" x="${x}" y="${y(0) - 3}" width="${f(bw)}" height="3"/>`);
      return;
    }
    out.push(`<rect class="dbar w${Math.floor(i / 5) % 2}" x="${x}" y="${y(n)}" width="${f(bw)}" height="${f(y(0) - y(n))}"><title>${day}: ${n} ${n === 1 ? 'line' : 'lines'}</title></rect>`);
  });
  slots.forEach((day, i) => {
    if (i % 5 !== 0) return;
    const wk = i / 5, last = wk === slots.length / 5 - 1;
    if (wk % g.every !== 0 && !(g.every === 2 && last)) return;
    out.push(`<text class="tick" x="${f(g.L + slot * i + slot / 2)}" y="${g.H - g.B + 18}" text-anchor="middle">${short(day)}</text>`);
  });
  gaps.forEach((gp, k) => {
    const label = `No Upload (${short(gp.day)})`, tw = label.length * 6.3 + 28, row = k % g.tagRows;
    const ty = g.T - 14 - (g.tagRows - 1 - row) * 24;
    const tx = Math.min(Math.max(gp.cx - tw / 2, 0), g.W - tw);
    out.push(`<line class="lead" x1="${f(gp.cx)}" x2="${f(gp.cx)}" y1="${ty + 9}" y2="${g.T}"/><g class="tag" transform="translate(${f(tx)} ${ty - 9})"><rect width="${f(tw)}" height="20" rx="10"/><path class="tri" d="M12 4l6 11H6z"/><text class="bang" x="12" y="14" text-anchor="middle">!</text><text x="24" y="14.5">${label}</text></g>`);
  });
  const total = `${days.length} working days`;
  const nums = days.map((d) => d.lines), none = days.filter((d) => d.lines === 0).map((d) => short(d.day));
  const desc = `Vertical bars, one per working day, ${total}, ${days[0].day} to ${days[days.length - 1].day}. The most in one day is ${Math.max(...nums)}. ${none.length} working days have no upload: ${none.join(', ')}. The numbers are in the table below the chart.`;
  return `<svg class="svg-${g.id === 'w' ? 'wide' : 'narrow'}" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-labelledby="ct-${g.id} cd-${g.id}" focusable="false"><title id="ct-${g.id}">Lines uploaded per working day</title><desc id="cd-${g.id}">${esc(desc)}</desc>
${out.join('\n')}
</svg>`;
}

export function chart(days) {
  const nums = days.map((d) => d.lines);
  const max = Math.max(...nums), maxDay = days.find((d) => d.lines === max).day;
  const none = days.filter((d) => d.lines === 0).map((d) => short(d.day));
  const avg = (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
  return `<!--chart:start-->
<div class="cw">
${svgChart(days, GEOM.wide)}
${svgChart(days, GEOM.narrow)}
<ul class="legend" aria-label="Legend"><li><span class="sw w0"></span><span class="sw w1"></span>Lines uploaded (the shade changes each week)</li><li><span class="sw gap"></span>No upload</li><li><span class="sw offd"></span>Dashed line: not a working day</li></ul></div>
<p class="sub chart-sum">Average ${avg} lines/day \u00b7 Peak: ${max} on ${short(maxDay)} \u00b7 ${none.length} days with no upload: ${none.join(', ')}</p>
<!--chart:end-->`;
}

function dayRows(html) {
  const m = html.match(/<details><summary>Show The Numbers Behind The Chart<\/summary>[\s\S]*?<\/details>/);
  if (!m) throw new Error('The numbers table behind the chart was not found');
  return [...m[0].matchAll(/<tr><td>(\d{4}-\d{2}-\d{2})<\/td><td class="n">\d+<\/td><td class="n">(\d+)<\/td>/g)].map((r) => ({ day: r[1], lines: Number(r[2]) }));
}

// ---- topic pills for the knowledge base search: built from each article's own area, so no new content
const TOPIC_JS = `  var topic = '';
  var topicBox = document.getElementById('topics');
  var areas = [];
  data.forEach(function (a) { if (areas.indexOf(a.area) < 0) areas.push(a.area); });
  areas.sort();
  function inTopic(area) { return data.filter(function (a) { return !area || a.area === area; }).length; }
  function buildTopics() {
    topicBox.textContent = '';
    [''].concat(areas).forEach(function (area) {
      var b = make('button', '', (area || 'All Topics') + ' (' + inTopic(area) + ')');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(topic === area));
      b.addEventListener('click', function () { topic = topic === area ? '' : area; buildTopics(); show(box.value); });
      topicBox.appendChild(b);
    });
  }
  buildTopics();
`;
export function topics(html) {
  if (html.includes('<!--topics:start-->')) return html;
  const swap = (a, b) => { if (!html.includes(a)) throw new Error('knowledge base page changed: ' + a.slice(0, 40)); html = html.replace(a, () => b); };
  swap('</form>', '</form>\n<!--topics:start--><div id="topics" class="filters" role="group" aria-label="Filter by topic"></div><!--topics:end-->');
  swap('data.forEach(function (a) {\n      var s = words.length', 'data.forEach(function (a) {\n      if (topic && a.area !== topic) return;\n      var s = words.length');
  swap("text(count, n + (n === 1 ? ' Article' : ' Articles'))", "text(count, n + (n === 1 ? ' Article' : ' Articles') + (topic ? ' In ' + topic : ''))");
  swap("text(count, n === 0 ? 'No Results' : n + (n === 1 ? ' Result' : ' Results'))", "text(count, n === 0 ? 'No Results' : n + (n === 1 ? ' Result' : ' Results') + (topic ? ' In ' + topic : ''))");
  swap("document.getElementById('all').addEventListener('click', function () { box.value = '';", "document.getElementById('all').addEventListener('click', function () { topic = ''; buildTopics(); box.value = '';");
  swap("  form.addEventListener('submit'", TOPIC_JS + "  form.addEventListener('submit'");
  return html;
}

// ---- onboarding board: a read-only kanban built from the page's own people table (no new numbers)
const COLS = [['Just Started', 'under a quarter of the path done', (p) => p < 25], ['Under Way', 'a quarter to under half done', (p) => p >= 25 && p < 50], ['Past Halfway', 'half or more done', (p) => p >= 50]];
export function board(html) {
  const rows = [...html.matchAll(/<tr data-tags="([^"]*)"><th scope="row">([^<]*?) <small>\(([^)]*)\)<\/small><\/th><td>([^<]*)<\/td><td><span class="bar" aria-hidden="true"><span style="width:(\d+)%"><\/span><\/span>([^<]*)<\/td><td>(<span class="tag[^>]*>[^<]*<\/span>)<\/td><\/tr>/g)];
  if (rows.length < 3) throw new Error('onboarding page: people table not found');
  const people = rows.map((m) => ({ tags: m[1], name: m[2], id: m[3], role: m[4], pct: Number(m[5]), text: m[6], tag: m[7] }));
  const col = ([title, note, test]) => {
    const ps = people.filter((p) => test(p.pct));
    const cards = ps.map((p) => `<div class="kcard" data-col="${title}" data-tags="${p.tags}"><b>${p.name} <small>(${p.id})</small></b><span class="role">${p.role}</span><span class="bar" aria-hidden="true"><span style="width:${p.pct}%"></span></span><span class="steps">${p.text}</span>${p.tag}</div>`).join('\n');
    return `<section class="kcol" aria-label="${title}, ${note}"><h3>${title} <span class="kn">${ps.length}</span></h3>\n${cards}</section>`;
  };
  return `<!--board:start-->
<h2>Onboarding Board</h2>
<p class="sub">Each card is one person, placed by the share of path steps done. Read-only: nothing here can be dragged.</p>
<div class="board">
${COLS.map(col).join('\n')}
</div>
<!--board:end-->`;
}

// ---- onboarding tiles: each stat tile gets a meaning colour and keeps its text label; the gaps button gets a count badge from the tile
const TILE_CLASS = { 'People': 't-people', 'Average Steps Done': 't-prog', 'People With Gaps': 't-gap', 'Findings': 't-find' };
export function tiles(html) {
  const m = html.match(/<div class="cards">((?:<div class="card[^"]*">[\s\S]*?<\/div>)+)<\/div>/);
  if (!m) throw new Error('onboarding page: stat tiles not found');
  const cards = [...m[1].matchAll(/<div class="card[^"]*"><b>([^<]*)<\/b>([^<]*)/g)].map((c) => ({ value: c[1], label: c[2].trim() }));
  for (const c of cards) if (!TILE_CLASS[c.label]) throw new Error('onboarding page: unknown stat tile ' + c.label);
  const out = cards.map((c) => `<div class="card ${TILE_CLASS[c.label]}"><b>${c.value}</b>${c.label}${c.label === 'Average Steps Done' ? `<span class="tbar" aria-hidden="true"><span style="width:${parseInt(c.value, 10)}%"></span></span>` : ''}</div>`).join('');
  html = html.replace(m[0], () => `<div class="cards">${out}</div>`);
  const gaps = cards.find((c) => c.label === 'People With Gaps').value;
  const btn = /<button type="button" data-filter="gaps" aria-pressed="(\w+)">People With Gaps(?:<span class="cnt">\d+<\/span>)?<\/button>/;
  if (!btn.test(html)) throw new Error('onboarding page: People With Gaps button not found');
  return html.replace(btn, (_, p) => `<button type="button" data-filter="gaps" aria-pressed="${p}">People With Gaps<span class="cnt">${gaps}</span></button>`);
}

// ---- onboarding skills matrix: a compact value and a tint per cell, one legend, role under the name. Numbers come from the page's own cells.
const nice = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
export function matrix(html) {
  if (html.includes('<!--matrix:start-->')) return html;
  const re = /<h2>Skills Matrix<\/h2><p class="sub">[^<]*<\/p>\n<div class="scroll" role="region" aria-label="Skills matrix" tabindex="0"><table>(<thead>[\s\S]*?<\/thead>)<tbody>\n([\s\S]*?)<\/tbody><\/table><\/div>/;
  const m = html.match(re);
  if (!m) throw new Error('onboarding page: skills matrix not found');
  const rows = [...m[2].matchAll(/<tr><th scope="row">([^<]*?) <small>\(([^)]*)\)<\/small><\/th>([\s\S]*?)<\/tr>/g)].map((r) => {
    const cells = [...r[3].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((c) => {
      const v = c[1].match(/^(\d+) of (\d+) <span class="tag (ok|bad)">/);
      if (v) {
        const sr = v[3] === 'ok' ? ' <span aria-hidden="true">\u2713</span><span class="sr">Meets target</span>' : ' <span class="gp">Gap</span>';
        return `<td class="sk ${v[3] === 'ok' ? 'ok' : 'gap'}"><span class="v">${v[1]} of ${v[2]}</span>${sr}</td>`;
      }
      if (/Not Needed/.test(c[1])) return '<td class="sk na"><span aria-hidden="true">\u2013</span><span class="sr">Not needed</span></td>';
      throw new Error('onboarding page: unknown matrix cell ' + c[1]);
    });
    return `<tr data-mx="${r[1]}"><th scope="row"><span class="pn">${r[1]}</span><small class="pr">${nice(r[2])}</small></th>${cells.join('')}</tr>`;
  });
  if (rows.length < 3) throw new Error('onboarding page: matrix rows not found');
  return html.replace(re, () => `<!--matrix:start-->
<h2>Skills Matrix</h2>
<p class="sub mlegend"><span class="lg"><span class="lg-ok" aria-hidden="true">\u2713</span> Meets target</span><span class="lg"><span class="lg-gap">Gap</span> Below target</span><span class="lg"><span aria-hidden="true">\u2013</span> Not needed for the role</span><span class="lg">Each cell is level of target. Levels run from 0 (new) to 3 (can teach it).</span></p>
<div class="scroll" role="region" aria-label="Skills matrix" tabindex="0"><table class="mx">${m[1]}<tbody>
${rows.join('\n')}
</tbody></table></div>
<!--matrix:end-->`);
}

// ---- onboarding funnel filters on the Progress Per Person headers; the board and the matrix follow the same filters (see FILTER_JS)
const FUNNEL = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/></svg>';
const FCOLS = [['Person', 'name', 'person'], ['Role', 'role', 'role'], ['Skill Gaps', 'gaps', 'skill gaps']];
export function funnels(html) {
  const a = html.indexOf('<h2>Progress Per Person</h2>');
  const z = html.indexOf('<!--matrix:start-->');
  if (a < 0 || z < a) throw new Error('onboarding page: progress table or matrix marker not found');
  let seg = html.slice(a, z);
  seg = seg.replace('<!--fui:start--><div class="fwrap">\n', '').replace(/<!--fui-pops:start-->[\s\S]*?<!--fui-pops:end-->\n?<\/div><!--fui:end-->\n?/, '');
  const roles = [];
  const names = [...seg.matchAll(/<tr data-tags="[^"]*"><th scope="row">([^<]*?) ?<small>/g)].map((r) => r[1].trim());
  if (!names.length) throw new Error('onboarding page: people names not found');
  for (const r of seg.matchAll(/<tr data-tags="[^"]*"><th scope="row">[^<]*<small>[^<]*<\/small><\/th><td>([^<]*)<\/td>/g)) if (!roles.includes(r[1])) roles.push(r[1]);
  if (!roles.length) throw new Error('onboarding page: roles not found');
  for (const [label, key, words] of FCOLS) {
    const re = new RegExp(`<th scope="col">(?:<span class="fh">)?${label}(?:<button[\\s\\S]*?<\\/button><\\/span>)?<\\/th>`);
    if (!re.test(seg)) throw new Error('onboarding page: header not found ' + label);
    seg = seg.replace(re, () => `<th scope="col"><span class="fh">${label}<button type="button" class="fbtn" data-f="${key}" aria-expanded="false" aria-controls="fp-${key}">${FUNNEL}<span class="sr">Filter by ${words}</span><span class="sr act"></span></button></span></th>`);
  }
  const radio = (v, t, on) => `<label><input type="radio" name="fgap" value="${v}"${on ? ' checked' : ''}> ${t}</label>`;
  const pops = `<!--fui-pops:start-->
<p class="kempty" id="nomatch" hidden>No people match these filters.</p>
<div class="fpop" id="fp-name" role="group" aria-label="Filter by person" hidden>${names.map((r) => `<label><input type="checkbox" name="fname" value="${r}"> ${r}</label>`).join('')}</div>
<div class="fpop" id="fp-role" role="group" aria-label="Filter by role" hidden>${roles.map((r) => `<label><input type="checkbox" name="frole" value="${r}"> ${r}</label>`).join('')}</div>
<div class="fpop" id="fp-gaps" role="group" aria-label="Filter by skill gaps" hidden>${radio('all', 'All', true)}${radio('none', 'No Gaps')}${radio('has', 'Has A Gap')}</div>
<!--fui-pops:end-->`;
  seg = seg.replace('<h2>Progress Per Person</h2>\n', () => '<h2>Progress Per Person</h2>\n<!--fui:start--><div class="fwrap">\n');
  seg = seg.replace(/(<\/table><\/div>)\n?$/, (_, t) => `${t}\n${pops}\n</div><!--fui:end-->\n`);
  html = html.slice(0, a) + seg + html.slice(z);
  html = html.replace(/<button type="button" id="clearf" hidden>Clear Filters<\/button>/, '');
  return html.replace(/(<\/button>)(<\/div>\n<div class="cards">)/, (_, b, d) => `${b}<button type="button" id="clearf" hidden>Clear Filters</button>${d}`);
}

// ---- the matrix has its own person picker; it shares one selection with the people table (see FILTER_JS)
export function matrixFunnel(html) {
  const a = html.indexOf('<!--matrix:start-->'), z = html.indexOf('<!--matrix:end-->');
  if (a < 0 || z < a) throw new Error('onboarding page: matrix markers not found');
  let seg = html.slice(a, z);
  seg = seg.replace('<!--mfui:start--><div class="fwrap">\n', '').replace(/<!--mfui-pops:start-->[\s\S]*?<!--mfui-pops:end-->\n?<\/div><!--mfui:end-->\n?/, '');
  const names = [...seg.matchAll(/<tr data-mx="([^"]*)"/g)].map((r) => r[1]);
  if (!names.length) throw new Error('onboarding page: matrix names not found');
  const re = /<th scope="col">(?:<span class="fh">)?Person(?:<button[\s\S]*?<\/button><\/span>)?<\/th>/;
  if (!re.test(seg)) throw new Error('onboarding page: matrix Person header not found');
  seg = seg.replace(re, () => `<th scope="col"><span class="fh">Person<button type="button" class="fbtn" data-f="mname" aria-expanded="false" aria-controls="fp-mname">${FUNNEL}<span class="sr">Filter matrix by person</span><span class="sr act"></span></button></span></th>`);
  seg = seg.replace('<div class="scroll" role="region" aria-label="Skills matrix"', () => '<!--mfui:start--><div class="fwrap">\n<div class="scroll" role="region" aria-label="Skills matrix"');
  seg = seg.replace(/(<\/table><\/div>)\n?$/, (_, t) => `${t}\n<!--mfui-pops:start-->\n<div class="fpop" id="fp-mname" role="group" aria-label="Filter matrix by person" hidden>${names.map((r) => `<label><input type="checkbox" name="fmname" value="${r}"> ${r}</label>`).join('')}</div>\n<!--mfui-pops:end-->\n</div><!--mfui:end-->\n`);
  return html.slice(0, a) + seg + html.slice(z);
}

// ---- close and health tiles: a meaning colour each (blue total, green good, red bad, amber watch); the text label stays, so colour is never the only cue
const TINT = { 'Score': 'c-info', 'No Answers': 'c-bad', 'Sometimes Answers': 'c-warn', 'Yes Answers': 'c-ok', 'Tasks': 'c-info', 'Done': 'c-ok', 'Overdue': 'c-bad', 'Tasks Blocking Sign-Off': 'c-warn' };
export function tint(html) {
  let n = 0;
  html = html.replace(/<div class="card(?: c-\w+)?"><b>([^<]*)<\/b>([^<]*)<\/div>/g, (m, v, l) => {
    if (!TINT[l.trim()]) throw new Error('tracker page: unknown stat tile ' + l);
    n++;
    return `<div class="card ${TINT[l.trim()]}"><b>${v}</b>${l}</div>`;
  });
  if (n !== 4) throw new Error('tracker page: expected 4 stat tiles, found ' + n);
  return html;
}

const FILTER_JS = `<script>(function(){/*onb*/var g=document.getElementById('filters');if(!g)return;
var s=document.getElementById('status'),base=s.textContent,clear=document.getElementById('clearf'),none=document.getElementById('nomatch');
var btns=[].slice.call(g.querySelectorAll('button[data-filter]')),prow=[].slice.call(document.querySelectorAll('tr[data-tags]')),cards=[].slice.call(document.querySelectorAll('.kcard')),mrows=[].slice.call(document.querySelectorAll('tr[data-mx]')),fb=[].slice.call(document.querySelectorAll('.fbtn'));
function nameOf(el){return el.firstChild.textContent.trim()}
var ppl={},N=prow.length,st={f:'all',names:[],roles:[],gap:'all'},open=null,pops={};
prow.forEach(function(r){ppl[nameOf(r.firstElementChild)]={role:r.children[1].textContent.trim(),gaps:r.getAttribute('data-tags').indexOf('gaps')>=0}});
function ok(n){var p=ppl[n];if(!p)return true;if(st.f==='gaps'&&!p.gaps)return false;if(st.names.length&&st.names.indexOf(n)<0)return false;if(st.roles.length&&st.roles.indexOf(p.role)<0)return false;if(st.gap==='none'&&p.gaps)return false;if(st.gap==='has'&&!p.gaps)return false;return true}
function apply(){var n=0;prow.forEach(function(r){var k=ok(nameOf(r.firstElementChild));r.hidden=!k;if(k)n++});
cards.forEach(function(c){c.hidden=!ok(nameOf(c.querySelector('b')))});
mrows.forEach(function(r){r.hidden=!ok(r.getAttribute('data-mx'))});
[].forEach.call(document.querySelectorAll('.kcol'),function(c){c.querySelector('.kn').textContent=c.querySelectorAll('.kcard:not([hidden])').length});
btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-filter')===st.f?'true':'false')});
var on={name:st.names.length>0,mname:st.names.length>0,role:st.roles.length>0,gaps:st.gap!=='all'};
fb.forEach(function(b){var k=on[b.getAttribute('data-f')];b.setAttribute('data-on',k?'true':'false');b.querySelector('.act').textContent=k?' (filter on)':''});
var any=st.f!=='all'||on.name||on.role||on.gaps;clear.hidden=!any;none.hidden=n>0;
s.textContent=any?'Showing '+n+' of '+N+' people':base}
function close(back){if(!open)return;var b=open;pops[b.getAttribute('data-f')].hidden=true;b.setAttribute('aria-expanded','false');open=null;if(back)b.focus()}
function show(b){close(false);var p=pops[b.getAttribute('data-f')];p.hidden=false;b.setAttribute('aria-expanded','true');open=b;var w=p.parentNode.getBoundingClientRect(),r=b.getBoundingClientRect();p.style.left=Math.max(0,Math.min(r.left-w.left,w.width-p.offsetWidth))+'px';p.style.top=(r.bottom-w.top+4)+'px';var f=p.querySelector('input:checked')||p.querySelector('input');if(f)f.focus()}
fb.forEach(function(b){pops[b.getAttribute('data-f')]=document.getElementById(b.getAttribute('aria-controls'));b.addEventListener('click',function(){if(open===b)close(true);else show(b)})});
btns.forEach(function(b){b.addEventListener('click',function(){st.f=b.getAttribute('data-filter');apply()})});
[].forEach.call(document.querySelectorAll('input[name=fname],input[name=fmname]'),function(i){i.addEventListener('change',function(){var g=i.name;st.names=[].filter.call(document.querySelectorAll('input[name='+g+']'),function(x){return x.checked}).map(function(x){return x.value});[].forEach.call(document.querySelectorAll('input[name=fname],input[name=fmname]'),function(x){x.checked=st.names.indexOf(x.value)>=0});apply()})});
[].forEach.call(document.querySelectorAll('input[name=frole]'),function(i){i.addEventListener('change',function(){st.roles=[].filter.call(document.querySelectorAll('input[name=frole]'),function(x){return x.checked}).map(function(x){return x.value});apply()})});
[].forEach.call(document.querySelectorAll('input[name=fgap]'),function(i){i.addEventListener('change',function(){st.gap=i.value;apply()})});
clear.addEventListener('click',function(){st={f:'all',names:[],roles:[],gap:'all'};[].forEach.call(document.querySelectorAll('input[name=fname],input[name=fmname]'),function(x){x.checked=false});[].forEach.call(document.querySelectorAll('input[name=frole]'),function(x){x.checked=false});document.querySelector('input[name=fgap][value=all]').checked=true;close(false);apply();btns[0].focus()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close(true)});
document.addEventListener('click',function(e){if(open&&!pops[open.getAttribute('data-f')].contains(e.target)&&!open.contains(e.target))close(false)});
})();</script>`;
export function filterScript(html) {
  const re = /<script>\(function\(\)\{(?:\/\*onb\*\/)?var g=document\.getElementById\('filters'\)[\s\S]*?<\/script>/;
  if (!re.test(html)) throw new Error('onboarding page: filter script not found');
  return html.replace(re, () => FILTER_JS);
}

export function applyLook(html, c) {
  html = html.replace(/\r\n?/g, '\n');
  const style = `<style>\n/*sample-shared:start*/\n${SHARED_CSS}\n/*sample-shared:end*/\n:root{--w:${c.w}}\n${c.css}\n</style>`;
  if (!/<style>[\s\S]*?<\/style>/.test(html)) throw new Error(`${c.file}: no style block`);
  html = html.replace(/<style>[\s\S]*?<\/style>/, () => style);
  // top bar: replace ours, or the first-time page's own skip link and header
  html = html.replace(/<!--sample-topbar:start-->[\s\S]*?<!--sample-topbar:end-->\n?/, '');
  html = html.replace(/<a class="skip"[^>]*>[^<]*<\/a>\n?/, '').replace(/<header class="topbar">[\s\S]*?<\/header>\n?/, '');
  html = html.replace(/<body>\n?/, () => `<body>\n${topbar(c)}\n`);
  if (!/<main[^>]* id="main"/.test(html)) html = html.replace('<main>', '<main id="main">');
  if (c.csp) html = html.replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]*(")/, `$1default-src 'none'; style-src 'unsafe-inline'; script-src ${JS_HASH}${c.dict ? ' ' + DICT_HASH : ''}$2`);
  if (c.dict) html = dictionary(html);
  if (c.topics) html = topics(html);
  if (c.board) {
    const b = board(html.replace(/<!--board:start-->[\s\S]*?<!--board:end-->\n?/, ''));
    html = html.replace(/<!--board:start-->[\s\S]*?<!--board:end-->\n?/, '');
    html = html.replace('<h2>Progress Per Person</h2>', () => b + '\n<h2>Progress Per Person</h2>');
    if (!html.includes('cardsK')) {
      html = html.replace("querySelectorAll('[data-tags]'));", () => "querySelectorAll('tr[data-tags]'));var cardsK=[].slice.call(document.querySelectorAll('.kcard'));");
      html = html.replace("btns.forEach(function(x){", () => "cardsK.forEach(function(k){var ok=f==='all'||(' '+k.getAttribute('data-tags')+' ').indexOf(' '+f+' ')>=0;k.hidden=!ok});[].forEach.call(document.querySelectorAll('.kcol'),function(c){c.querySelector('.kn').textContent=c.querySelectorAll('.kcard:not([hidden])').length});btns.forEach(function(x){");
    }
    html = filterScript(matrixFunnel(funnels(matrix(tiles(html)))));
  }
  if (c.tint) html = tint(html);
  if (c.chart) {
    const ch = chart(dayRows(html));
    if (html.includes('<!--chart:start-->')) html = html.replace(/<!--chart:start-->[\s\S]*?<!--chart:end-->/, () => ch);
    else throw new Error('Put <!--chart:start--><!--chart:end--> where the chart goes first');
  }
  return html;
}

const here = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === here) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const c of PAGES) {
    const file = path.join(ROOT, c.file);
    const before = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
    const after = applyLook(before, c);
    if (after === before) continue;
    stale += 1;
    if (check) console.log(`${c.file} is out of date`);
    else { fs.writeFileSync(file, after); console.log(`${c.file}: ${(Buffer.byteLength(after) / 1024).toFixed(1)} KB`); }
  }
  if (check && stale) process.exit(1);
}
