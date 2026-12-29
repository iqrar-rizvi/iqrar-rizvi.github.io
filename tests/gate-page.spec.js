// The Release Gate portfolio page: a sample verdict under the title, two buttons, short copy, proof numbers, one-line table cells.
import { test, expect } from '@playwright/test';

const URL = '/apps/release-gate/';

test('the page opens with Open the App and View package and proofs, and the sample verdict right under the top panel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(URL);
  const links = page.locator('.hero .crumb a');
  await expect(links).toHaveCount(2);
  await expect(links.nth(0)).toContainText('Open the App');
  await expect(links.nth(1)).toContainText('View package and proofs');
  expect(await links.nth(1).getAttribute('href')).toContain('packages/release-gate');
  const hero = await page.locator('.hero').boundingBox();
  const card = await page.locator('.rg-preview').boundingBox();
  const first = await page.locator('article section').first().boundingBox();
  expect(card.y).toBeGreaterThanOrEqual(hero.y + hero.height - 1);
  expect(card.y + card.height).toBeLessThanOrEqual(first.y + 1);
  expect(card.y + card.height, 'inside the first screen of a 900px window').toBeLessThan(900);
});

test('the sample verdict is the real 1.4.0 example: NO-GO, api-contract 18/20, one blocking reason', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(URL);
  const svg = page.locator('.rg-preview svg.rg-d');
  for (const w of ['NO-GO', 'RELEASE 1.4.0', '1 blocking reason', 'smoke-tests', 'api-contract', 'performance', '18/20 responses match the spec', '10/10 passed, 0 failed, 0 flaky', '6/6 thresholds met']) await expect(svg.locator('text', { hasText: w }), w).toHaveCount(1);
  await expect(svg.locator('text', { hasText: /^Fail$/ })).toHaveCount(1);
  await expect(svg.locator('text', { hasText: /^Pass$/ })).toHaveCount(2);
});

test('the sample verdict is readable on a phone: the stacked version shows, the wide one is hidden, no text under 11px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(URL);
  await expect(page.locator('.rg-preview svg.rg-d')).toBeHidden();
  await expect(page.locator('.rg-preview svg.rg-m')).toBeVisible();
  const sizes = await page.locator('.rg-preview svg.rg-m text').evaluateAll((l) => l.map((t) => parseFloat(t.getAttribute('font-size')) * (t.ownerSVGElement.getBoundingClientRect().width / 480)));
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('no text in the sample verdict leaves its picture or overlaps another line', async ({ page }) => {
  for (const [w, sel, vw] of [[1280, 'svg.rg-d', 960], [390, 'svg.rg-m', 480]]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto(URL);
    const bad = await page.locator('.rg-preview ' + sel).evaluate((svg, W) => {
      const H = svg.viewBox.baseVal.height, out = [];
      const t = [...svg.querySelectorAll('text')].map((e) => ({ b: e.getBBox(), s: e.textContent }));
      for (const { b, s } of t) if (b.x < 0 || b.y < 0 || b.x + b.width > W || b.y + b.height > H) out.push(s + ' leaves the picture');
      for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const a = t[i].b, c = t[j].b; if (a.x < c.x + c.width - 1 && c.x < a.x + a.width - 1 && a.y + 3 < c.y + c.height && c.y + 3 < a.y + a.height) out.push(t[i].s + ' overlaps ' + t[j].s); }
      return out;
    }, vw);
    expect(bad, sel).toEqual([]);
  }
});

test('the copy is short: no Who It Is For card, two sentences in The Problem, the policy as three bullets, Limits folded', async ({ page }) => {
  await page.goto(URL);
  await expect(page.getByRole('heading', { name: 'Who It Is For' })).toHaveCount(0);
  const problem = await page.locator('#the-problem + p').innerText();
  expect(problem.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(2);
  const bullets = page.locator('section[aria-labelledby="how-it-decides"] > ul > li');
  await expect(bullets).toHaveCount(3);
  await expect(page.locator('section[aria-labelledby="limits"] details')).toHaveCount(1);
  await expect(page.locator('section[aria-labelledby="limits"] details')).not.toHaveAttribute('open', '');
  await expect(page.locator('main')).toContainText('Every example is illustrative');
});

test('the checks table keeps each check name on one line, and the proof numbers sit under How It Was Checked', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(URL);
  const lines = await page.locator('.card-sec td:first-child').evaluateAll((l) => l.map((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.round(r.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); }));
  expect(lines.length).toBe(3);
  for (const n of lines) expect(n).toBe(1);
  const pills = await page.locator('ul.proof li').allInnerTexts();
  const radius = await page.locator('ul.proof li').first().evaluate((e) => getComputedStyle(e).borderTopLeftRadius);
  expect(radius, 'rounded rectangles, not full pills').toBe('8px');
  expect(pills.map((p) => p.replace(/\s+/g, ' '))).toEqual(['213 package tests', '23/23 built-in plan faults found', '16/16 built-in note faults found', '20 runs in the drift baseline']);
});
