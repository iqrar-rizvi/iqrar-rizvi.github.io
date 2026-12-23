// Reads the Tracker table in ideas-plan.md and writes the numbers the Organizing Ideas pages, the home card and the tile are built from.
// Run at the end of every build day: npm run ideas:sync. With --check it only compares (exit 1 if the file is out of date).
import fs from 'node:fs';

const PLAN = process.env.IDEAS_PLAN || 'D:/Projects/GitHub/ideas-plan.md';
const OUT = new URL('../content/product-management/ideas-numbers.json', import.meta.url);

export function parseTracker(text) {
  const lines = text.split(/\r?\n/);
  const at = lines.findIndex((l) => /^## Tracker/.test(l));
  if (at < 0) throw new Error('ideas-plan.md has no "## Tracker" heading');
  const asOf = (lines[at].match(/\((\d{4}-\d\d-\d\d)/) || [])[1];
  if (!asOf) throw new Error('The Tracker heading has no date after the bracket');
  const rows = [];
  for (const l of lines.slice(at + 1)) {
    if (/^## /.test(l)) break;
    const m = l.match(/^\| (.+) \| ([^|]+) \|$/);
    if (m) rows.push([m[1].replace(/\*\*/g, '').trim(), m[2].replace(/\*\*/g, '').trim()]);
  }
  const num = (label) => {
    const r = rows.find(([k]) => label.test(k));
    if (!r) throw new Error(`The tracker has no row matching ${label}`);
    return r[1];
  };
  const int = (label) => Number(num(label).replace(/,/g, ''));
  const t = {
    listed: int(/^Bold ideas listed/), notes: int(/^Not ideas/), merged: int(/^Merged near-duplicates/),
    distinct: int(/^Distinct ideas/), done: int(/^Done \(/), parked: int(/^Parked \(/), remaining: int(/^Remaining \(active/),
    smallBundles: int(/^Small bundles still to build/), mediumBundles: int(/^Medium bundles \(1 or 2 ideas\)/), backlogBundles: int(/^Medium bundles, other roles/),
  };
  const [small, medium, large] = num(/^Remaining Small \/ Medium \/ Large/).split('/').map((x) => Number(x.trim()));
  const tracked = Number(num(/^Percent done/).replace('%', ''));
  const active = t.done + t.remaining;
  const pct = Math.round((t.done / active) * 1000) / 10;
  // The page is only as good as the tracker's own sums. If they do not add up, say so here, not on the page.
  const bad = [];
  if (small + medium + large !== t.remaining) bad.push(`Small + Medium + Large is ${small + medium + large}, remaining is ${t.remaining}`);
  if (t.done + t.parked + t.remaining !== t.distinct) bad.push(`done + parked + remaining is ${t.done + t.parked + t.remaining}, distinct is ${t.distinct}`);
  if (Math.abs(pct - tracked) > 0.05) bad.push(`done / (done + remaining) is ${pct}%, the tracker says ${tracked}%`);
  if (bad.length) throw new Error('The tracker does not add up:\n  ' + bad.join('\n  '));
  const removed = t.notes + t.merged;
  return { asOf, ...t, active, small, medium, large, pct, wholePct: Math.round((t.done / t.distinct) * 100), removed, afterClean: t.listed - removed, kept: t.distinct - (t.listed - removed), net: t.listed - t.distinct };
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('ideas-sync.mjs')) {
  const next = JSON.stringify(parseTracker(fs.readFileSync(PLAN, 'utf8')), null, 2) + '\n';
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (process.argv.includes('--check')) {
    if (now !== next) { console.error('ideas-numbers.json is out of date: run npm run ideas:sync, then npm run build'); process.exit(1); }
    console.log('ideas-numbers.json matches the tracker');
  } else {
    fs.writeFileSync(OUT, next);
    console.log(now === next ? 'ideas-numbers.json already matches the tracker' : 'ideas-numbers.json updated: run npm run build');
  }
}
