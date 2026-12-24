// Reads the live CI dashboard numbers and writes the ones the home page tiles are drawn from:
// content/ci-numbers.json. Run before a build when the tiles should show today's CI figures: npm run tiles:sync.
// With --check it compares the file with the live figures (exit 1 if they differ); that needs the network, so
// the tests do not run it. The tests check the file against itself (the median really is the median of the runs).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const URL_LIVE = process.env.CI_METRICS_URL || 'https://rizvihiqrar.github.io/qa-automation-platform/metrics.json';
const OUT = new URL('../content/ci-numbers.json', import.meta.url);

const round1 = (n) => Math.round(n * 10) / 10;
export function median(list) {
  const s = [...list].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** The metrics file the dashboard publishes, reduced to what the tiles need. */
export function fromMetrics(m) {
  const trend = (m.trend ?? []).map((r) => ({ n: r.number, min: round1(r.minutes), ok: r.conclusion === 'success', event: r.event }));
  if (!trend.length) throw new Error('The dashboard metrics have no runs in "trend"');
  const o = m.overall;
  const last = m.trend[m.trend.length - 1].createdAt.slice(0, 10);
  return {
    asOf: last,
    runs: trend.length,
    // Worked out from the runs drawn, so the figure always matches the chart beside it.
    passPct: round1((100 * trend.filter((r) => r.ok).length) / trend.length),
    medianMinutes: round1(o.medianRunMinutes),
    flakyJobs: o.flakyJobs,
    failingNow: o.failingNow,
    packages: o.distinctPackages,
    trend,
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const res = await fetch(URL_LIVE);
  if (!res.ok) throw new Error(`${URL_LIVE}: ${res.status}`);
  const next = JSON.stringify(fromMetrics(await res.json()), null, 2) + '\n';
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (process.argv.includes('--check')) {
    if (now !== next) { console.error('ci-numbers.json differs from the live dashboard: run npm run tiles:sync, then npm run build'); process.exit(1); }
    console.log('ci-numbers.json matches the live dashboard');
  } else {
    fs.writeFileSync(OUT, next);
    console.log(now === next ? 'ci-numbers.json already matches the live dashboard' : 'ci-numbers.json updated: run npm run build');
  }
}
