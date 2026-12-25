// One source for the platform numbers: the platform README sentence, copied into content/ci-numbers.json by npm run tiles:sync.
// The site never types them by hand. Two packages counts (the README's and the dashboard's) must agree, because a visitor sees both.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { fromReadme } from '../scripts/tiles-sync.mjs';

const CI = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
const files = (dir) => fs.readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true }).map((f) => `${dir}/${f}`);

test('the README sentence is read into the two platform numbers', () => {
  expect(fromReadme('- **Scale:** 39 packages, about 3,390 automated tests and checks, one CI')).toEqual({ platformPackages: 39, platformChecks: 3390 });
  expect(() => fromReadme('no sentence here')).toThrow(/has no sentence/);
});

test('the package count on the platform README and on the dashboard is the same number', () => {
  expect(CI.platformPackages, 'README says one number, the dashboard another: run npm run tiles:sync').toBe(CI.packages);
  expect(CI.platformChecks % 10, 'the README rounds to ten').toBe(0);
});

test('no page types the platform totals by hand: they come from {{platform.*}}', () => {
  const bad = [];
  for (const f of ['src/data.js', 'src/home.mjs', 'src/body.html', ...files('content').filter((x) => /\.(md|json)$/.test(x) && !x.endsWith('ci-numbers.json'))]) {
    const t = fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    if (/\b\d+ (test )?packages\b|about 3,\d{3}|~3,\d{3}/.test(t)) bad.push(f);
  }
  expect(bad, 'write {{platform.packages}} or {{platform.checks}} instead of the number').toEqual([]);
});

test('the Automation Platform card shows the same numbers as the README', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('a.card', { hasText: 'Automation Platform' });
  await expect(card).toContainText(`${CI.platformPackages} packages, about ${CI.platformChecks.toLocaleString('en-US')} checks`);
  await expect(card, 'the picture on the same card says the same count').toContainText(`${CI.packages} packages in CI`);
});

test('every page that shows a package count shows the same one', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const counts = new Set([...html.replace(/<[^>]*>/g, ' ').matchAll(/\b(\d{2}) (?:test )?packages\b/g)].map((m) => m[1]));
  expect([...counts], 'one package count on the home page').toEqual([String(CI.platformPackages)]);
});
