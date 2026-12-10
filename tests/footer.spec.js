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

test('every page has the two footer lines', async ({ request }) => {
  const all = pages();
  expect(all.length).toBeGreaterThan(30);
  for (const url of all) {
    const html = await (await request.get(url)).text();
    expect(html, url).toContain('<footer><span>Built with help from Claude Code, using plain HTML, CSS and a little JavaScript.</span> <span>© 2026 Iqrar Rizvi. All rights reserved.</span></footer>');
  }
});

for (const url of ['/', '/writing/reminder-snooze/']) {
  test(`the footer lines sit left and right on a wide screen and stack on a phone: ${url}`, async ({ page }) => {
    const boxes = async () => Promise.all([0, 1].map((i) => page.locator('footer span').nth(i).boundingBox()));
    await page.setViewportSize({ width: 1400, height: 800 });
    await page.goto(url);
    let [a, b] = await boxes();
    expect(b.x).toBeGreaterThan(a.x + a.width);
    expect(Math.abs(b.y - a.y)).toBeLessThan(4);
    await page.setViewportSize({ width: 390, height: 800 });
    [a, b] = await boxes();
    expect(b.y).toBeGreaterThan(a.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}
