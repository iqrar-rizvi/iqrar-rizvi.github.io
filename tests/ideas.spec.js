import { test, expect } from '@playwright/test';
import fs from 'node:fs';

// Every number about the idea list comes from content/product-management/ideas-numbers.json (npm run ideas:sync writes it from the tracker).
const N = JSON.parse(fs.readFileSync(new URL('../content/product-management/ideas-numbers.json', import.meta.url), 'utf8'));
const PAGES = ['/product-management/organizing-ideas/', '/product-management/organizing-ideas/full/'];

test('the numbers add up on their own', () => {
  expect(N.small + N.medium + N.large).toBe(N.remaining);
  expect(N.done + N.parked + N.remaining).toBe(N.distinct);
  expect(N.listed - N.notes - N.merged + N.kept).toBe(N.distinct);
  expect(N.listed - N.net).toBe(N.distinct);
  expect(N.done + N.remaining).toBe(N.active);
  expect(Math.round((N.done / N.active) * 1000) / 10).toBe(N.pct);
});

test('the numbers file matches the tracker when the tracker is on this machine', async () => {
  const plan = process.env.IDEAS_PLAN || 'D:/Projects/GitHub/ideas-plan.md';
  test.skip(!fs.existsSync(plan), 'ideas-plan.md is local only');
  const { parseTracker } = await import('../scripts/ideas-sync.mjs');
  expect(N, 'ideas-numbers.json is out of date: run npm run ideas:sync, then npm run build').toEqual(parseTracker(fs.readFileSync(plan, 'utf8')));
});

for (const url of PAGES) {
  test(`${url} shows the same funnel numbers as the numbers file, and no placeholder is left`, async ({ page }) => {
    await page.goto(url);
    const strip = page.locator('.fn-strip');
    for (const n of [N.listed, N.distinct, N.done]) await expect(strip).toContainText(String(n));
    await expect(strip).toContainText(`−${N.net}`);
    await expect(page.locator('.fn-cap')).toContainText(`${N.listed} entries − ${N.removed} removed`);
    await expect(page.locator('.fn-cap')).toContainText(`= ${N.distinct} real ideas`);
    await expect(page.locator('.fn-szh')).toContainText(`${N.remaining} ideas`);
    await expect(page.locator('.fn-key')).toContainText(`${N.small} Small`);
    await expect(page.getByRole('cell', { name: new RegExp(`${N.done} of ${N.active} active ideas built \\(${N.pct}%\\)`) })).toHaveCount(1);
    expect(await page.locator('main').innerText()).not.toMatch(/\{\{|undefined|NaN/);
  });
}

test('the funnel does not scroll sideways on a laptop or a phone, in both themes', async ({ page }) => {
  for (const scheme of ['dark', 'light'])
    for (const width of [1366, 390]) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/product-management/organizing-ideas/full/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const fig = await page.locator('figure.fn').evaluate((f) => f.scrollWidth - f.clientWidth);
      expect(fig).toBeLessThanOrEqual(0);
    }
});

test('the short page keeps the prompt and the printed output in closed drawers that wrap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/product-management/organizing-ideas/');
  const folds = page.locator('details.ds-fold');
  await expect(folds.filter({ hasText: 'The prompt I used' })).not.toHaveAttribute('open', '');
  await expect(folds.filter({ hasText: 'What the tool printed' })).not.toHaveAttribute('open', '');
  await folds.evaluateAll((l) => l.forEach((d) => { d.open = true; }));
  const over = await page.locator('.ds-in pre').evaluateAll((l) => l.filter((e) => e.scrollWidth > e.clientWidth + 1).length);
  expect(over).toBe(0);
});

test('the funnel panel and prompt boxes follow the theme', async ({ page }) => {
  for (const [scheme, light] of [['light', true], ['dark', false]]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const url of PAGES) {
      await page.goto(url);
      await page.locator('details.ds-fold').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
      for (const sel of ['figure.fn', '.prose pre']) {
        for (const box of await page.locator(sel).all()) {
          const [r, g, b] = (await box.evaluate((el) => getComputedStyle(el).backgroundColor)).match(/\d+/g).map(Number);
          expect(r + g + b > 600).toBe(light);
        }
      }
    }
  }
});
