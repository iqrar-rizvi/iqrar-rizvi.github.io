import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

// Every built page, found on disk, so a new page cannot be left out.
const SKIP = ['node_modules', 'content', 'src', 'tests', 'scripts', 'assets', 'test-results', 'playwright-report', '.git', '.github'];
function pages(dir = '.', url = '/') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return url === '/' && SKIP.includes(e.name) ? [] : pages(path.join(dir, e.name), url + e.name + '/');
    return e.name === 'index.html' ? [url] : [];
  });
}

test('every page has the one footer line', async ({ request }) => {
  const all = pages();
  expect(all.length).toBeGreaterThan(30);
  for (const url of all) {
    const html = await (await request.get(url)).text();
    expect(html, url).toContain('<footer><span>© 2026 Iqrar Rizvi. All rights reserved.</span></footer>');
  }
});

for (const url of ['/', '/writing/reminder-snooze/']) {
  test(`the footer has one line, at the right on a wide screen and with no sideways scroll on a phone: ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 800 });
    await page.goto(url);
    await expect(page.locator('footer span')).toHaveCount(1);
    const f = await page.locator('footer').boundingBox();
    const s = await page.locator('footer span').boundingBox();
    expect(s.x + s.width).toBeGreaterThan(f.x + f.width - 40);
    await page.setViewportSize({ width: 390, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}
