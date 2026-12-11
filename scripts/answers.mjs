// Does an external address answer? A busy site can refuse for a few seconds, so each try waits
// longer than the one before. Social sites that block robots only fail on 404. A 429 means the
// site is alive and slowing us down, so it counts as answering (Pluralsight did this in CI).
const social = /^https:\/\/(www\.)?(linkedin\.com|instagram\.com|x\.com)\//;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// The first GET follows the HEAD at once, for servers that refuse HEAD.
export const WAITS = [0, 0, 2000, 8000, 20000];

// Returns '' when it answers, otherwise why the last try failed.
export async function whyUnreachable(url, { get = fetch, wait = sleep } = {}) {
  let why = '';
  for (const [i, ms] of WAITS.entries()) {
    if (ms) await wait(ms);
    try {
      const r = await get(url, { method: i ? 'GET' : 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'portfolio-link-check' } });
      await r.body?.cancel();
      if (r.status < 400 || r.status === 429 || (social.test(url) && r.status !== 404)) return '';
      why = `status ${r.status}`;
    } catch (e) {
      why = e.cause?.code || e.cause?.message || e.name;
    }
  }
  return why;
}
