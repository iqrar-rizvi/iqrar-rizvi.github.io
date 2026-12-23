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

test('the short page has one metric line and no pipeline, and its numbers match the file', async ({ page }) => {
  await page.goto(PAGES[0]);
  await expect(page.locator('figure.fn, figure.pf, .fn-strip')).toHaveCount(0);
  const sz = page.locator('.fn-sz');
  await expect(sz.locator('.fn-szh')).toContainText(`${N.remaining} ideas remaining, by size`);
  await expect(sz.locator('.fn-szh')).toContainText(`${Math.round((N.remaining / N.distinct) * 100)}% of ${N.distinct} real ideas`);
  await expect(sz.locator('.fn-key li')).toHaveCount(3);
  for (const [k, v, e] of [['Small', N.small, '1 session'], ['Medium', N.medium, 'new package or tool'], ['Large', N.large, 'several stages']]) await expect(sz.locator('.fn-key')).toContainText(new RegExp(`${v}\\s+${k}\\s*${Math.round((v / N.remaining) * 100)}% · ${e}`));
  // Segment widths are the counts themselves, so Small is not drawn wider than 33% or Medium narrower than 61%.
  const w = await sz.locator('.fn-bar i').evaluateAll((l) => { const t = l.reduce((n, e) => n + e.getBoundingClientRect().width, 0); return l.map((e) => Math.round((e.getBoundingClientRect().width / t) * 100)); });
  expect(w).toEqual([N.small, N.medium, N.large].map((v) => Math.round((v / N.remaining) * 100)));
  const line = page.locator('.prose > p').filter({ hasText: 'raw →' });
  await expect(line).toHaveText(new RegExp(`${N.listed} raw → ${N.distinct} real → ${N.done} built \\(${N.pct}% of active, ${N.wholePct}% of all\\) · ${N.remaining} still to build · Full breakdown`));
  await expect(line.getByRole('link', { name: 'Full breakdown' })).toHaveAttribute('href', PAGES[1]);
  await expect(page.getByRole('cell', { name: new RegExp(`${N.done} of ${N.active} active ideas built \\(${N.pct}%\\)`) })).toHaveCount(1);
  expect(await page.locator('main').innerText()).not.toMatch(/\{\{|undefined|NaN/);
});

for (const url of [PAGES[1]]) {
  test(`${url} shows the same pipeline numbers as the numbers file, and no placeholder is left`, async ({ page }) => {
    await page.goto(url);
    const strip = page.locator('.fn-strip');
    for (const n of [N.listed, N.distinct, N.done]) await expect(strip).toContainText(String(n));
    await expect(strip).toContainText(`−${N.net}`);
    const math = page.locator('details.fn-math');
    await expect(math).not.toHaveAttribute('open', '');
    await expect(math).toContainText(`${N.listed} entries − ${N.removed} removed (${N.notes} notes + ${N.merged} duplicates) = ${N.afterClean}, plus ${N.kept} roadmap projects kept = ${N.distinct} real ideas`);
    await expect(page.locator('.fn-sz')).toHaveCount(0); // the size bar lives on the short page only
    const pf = page.locator('figure.pf');
    await expect(pf).toContainText(`${N.listed} Raw entries`);
    await expect(pf).toContainText(`−${N.removed} removed (${N.notes} notes, ${N.merged} duplicates), then ${N.kept} roadmap projects kept`);
    await expect(pf).toContainText(`${N.distinct} Real ideas`);
    await expect(pf).toContainText(`${N.done} Built so far`);
    await expect(pf).toContainText(`${N.remaining} Still to build`);
    await expect(pf).toContainText(`${N.parked} Parked on purpose`);
    for (const [k, v] of [['Small', N.small], ['Medium', N.medium], ['Large', N.large]]) await expect(pf.locator('.pf-tree')).toContainText(`${v} ${k}`);
    // Built + still to build + parked is every real idea: the three boxes under the split add up.
    expect(N.done + N.remaining + N.parked).toBe(N.distinct);
    await expect(page.getByRole('cell', { name: new RegExp(`${N.done} of ${N.active} active ideas built \\(${N.pct}%\\)`) })).toHaveCount(1);
    expect(await page.locator('main').innerText()).not.toMatch(/\{\{|undefined|NaN/);
  });
}

test('the pipeline and process diagram do not scroll sideways on a laptop or a phone, in both themes', async ({ page }) => {
  for (const scheme of ['dark', 'light'])
    for (const width of [1366, 390]) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/product-management/organizing-ideas/full/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      const fig = await page.locator('figure.fn').evaluate((f) => f.scrollWidth - f.clientWidth);
      expect(fig).toBeLessThanOrEqual(0);
      expect(await page.locator('figure.pf').evaluate((f) => f.scrollWidth - f.clientWidth)).toBeLessThanOrEqual(0);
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

test('the pipeline panel and prompt boxes follow the theme', async ({ page }) => {
  for (const [scheme, light] of [['light', true], ['dark', false]]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const url of PAGES) {
      await page.goto(url);
      await page.locator('details.ds-fold').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
      for (const sel of ['figure.fn', 'figure.pf', '.fn-sz', '.prose pre']) {
        for (const box of await page.locator(sel).all()) {
          const [r, g, b] = (await box.evaluate((el) => getComputedStyle(el).backgroundColor)).match(/\d+/g).map(Number);
          expect(r + g + b > 600).toBe(light);
        }
      }
    }
  }
});

test('the At a Glance card is as wide as the cards around it', async ({ page }) => {
  for (const url of PAGES) {
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      const glance = await page.locator('.prose .tablewrap:has(th[colspan="2"]) table').first().evaluate((t) => t.getBoundingClientRect().width);
      const card = await page.locator('.prose .card-sec').first().evaluate((c) => c.getBoundingClientRect().width);
      expect(Math.abs(glance - card), `${url} at ${width}px: At a Glance ${glance}px vs card ${card}px`).toBeLessThanOrEqual(2);
    }
  }
});
