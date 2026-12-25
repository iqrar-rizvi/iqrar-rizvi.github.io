// The platform's package and check totals come from one place: the sentence "N packages, about N automated tests and checks" in
// the qa-automation-platform README, which that repo's own test keeps equal to its package tables. scripts/tiles-sync.mjs copies
// the two numbers into content/ci-numbers.json. Text on the site says {{platform.packages}} and {{platform.checks}}; the build fills them in.
import fs from 'node:fs';

const N = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
export const PLATFORM = { packages: N.platformPackages, checks: N.platformChecks, checksText: Number(N.platformChecks).toLocaleString('en-US') };

export const fillPlatform = (text) => text.replace(/\{\{platform\.(\w+)\}\}/g, (_, k) => {
  const v = k === 'checks' ? PLATFORM.checksText : PLATFORM[k];
  if (v === undefined || v === 'NaN') throw new Error(`{{platform.${k}}} is not a number in ci-numbers.json (run npm run tiles:sync)`);
  return String(v);
});
