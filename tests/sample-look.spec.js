import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { applyLook, PAGES, SHARED_CSS, SHARED_JS } from '../scripts/sample-look.mjs';

// The six sample pages (nine files: the Enablement Trackers sample is four pages) are one family: the same top bar, the same light and dark
// toggle, the same card, chip, table and banner styles. The shared CSS and script live in scripts/sample-shared.css and scripts/sample-shared.js and
// scripts/sample-look.mjs copies them into every page, so this spec fails if a page drifts, or if a package regeneration loses the look.
const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\r\n?/g, '\n');
const urlOf = (f) => `/${f}`;

test('every sample page has the identical shared CSS block and theme script, and is not out of date', () => {
  for (const c of PAGES) {
    const html = read(c.file);
    const css = html.match(/\/\*sample-shared:start\*\/\n([\s\S]*?)\n\/\*sample-shared:end\*\//);
    expect(css, c.file).not.toBeNull();
    expect(css[1], c.file).toBe(SHARED_CSS);
    expect(html.match(/<script>([\s\S]*?)<\/script>/)[1], c.file).toBe(SHARED_JS);
    expect(html, c.file).not.toMatch(/https?:\/\/(?!github\.com\/rizvihiqrar\/success-enablement-playbook\/blob\/main\/playbook\/knowledge-base\/)/);
    expect(applyLook(html, c) === html, `${c.file} is out of date: run node scripts/sample-look.mjs`).toBe(true);
  }
});

for (const c of PAGES) {
  test(`${c.file}: shared top bar with breadcrumb, Read Only pill, back link and theme toggle`, async ({ page }) => {
    await page.goto(urlOf(c.file));
    const bar = page.locator('header.topbar');
    await expect(bar.locator('nav.crumbs strong')).toHaveText('Iqrar Rizvi');
    await expect(bar.locator('nav.crumbs')).toContainText(c.section);
    await expect(bar.locator('nav.crumbs [aria-current="page"]')).toHaveText(c.name);
    await expect(bar.locator('.toplinks .tb').first()).toContainText('Read Only');
    await expect(bar.locator('a.tb')).toHaveAttribute('href', c.back[0]);
    await expect(bar.locator('a.tb')).toContainText(c.back[1]);
    await expect(bar.locator('button#theme-toggle')).toHaveCount(1);
    // One size, radius and border for the pill, the link and the toggle (44px high, 10px radius like the site header buttons).
    const boxes = await bar.locator('.toplinks .tb').evaluateAll((l) => l.map((e) => { const s = getComputedStyle(e); return { h: e.getBoundingClientRect().height, r: s.borderTopLeftRadius, b: s.borderTopWidth }; }));
    expect(boxes).toHaveLength(3);
    for (const b of boxes) { expect(b.h).toBeGreaterThanOrEqual(44); expect(b.r).toBe('10px'); expect(parseFloat(b.b)).toBeGreaterThan(0.9); }
    expect(new Set(boxes.map((b) => b.h)).size).toBe(1);
    // The back link reaches the case study.
    const r = await page.request.get(new URL(c.back[0], page.url()).href);
    expect(r.status()).toBe(200);
    // Roboto first in the font stack, the dark surface and the coral accent come from the shared tokens.
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^Roboto/);
  });

  test(`${c.file}: the toggle changes the theme, a reload keeps it, and it uses the site's own storage key`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(urlOf(c.file));
    const theme = () => page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    const toggle = page.locator('#theme-toggle');
    // Same default as the site: no stored choice means the system setting.
    expect(await theme()).toBe('dark');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to Light Mode');
    const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(dark).toBe('rgb(14, 16, 19)');
    await toggle.click();
    expect(await theme()).toBe('light');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to Dark Mode');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(247, 247, 245)');
    await page.reload();
    expect(await theme()).toBe('light');
    await page.locator('#theme-toggle').click();
    await page.reload();
    expect(await theme()).toBe('dark');
    // A choice made on the site (key "theme") carries into the page.
    await page.evaluate(() => localStorage.setItem('theme', 'light'));
    await page.reload();
    expect(await theme()).toBe('light');
  });

  test(`${c.file}: cards, tables and chips share one radius, and nothing scrolls sideways at 390px`, async ({ page }) => {
    await page.goto(urlOf(c.file));
    const radii = await page.evaluate(() => {
      const pick = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => getComputedStyle(e).borderTopLeftRadius);
      return [...pick('.card, .stat, section.table, #results li'), ...pick('main > .scroll, details > .scroll'), ...pick('.banner, .status')];
    });
    for (const r of radii) expect(r).toBe('12px');
    for (const r of await page.evaluate(() => [...document.querySelectorAll('.pill, .chip, .tag')].map((e) => getComputedStyle(e).borderTopLeftRadius))) expect(parseFloat(r)).toBeGreaterThanOrEqual(100);
    await page.setViewportSize({ width: 390, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

// Like the main site pages, every sample page gets a Top button once the bottom is reached; it returns to the top and puts focus on the main area.
for (const c of PAGES) {
  test(`${c.file}: a Top button appears at the bottom of the page and returns to the top`, async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 500 });
    await page.goto(urlOf(c.file));
    const top = page.getByRole('button', { name: 'Back to top' });
    await expect(top).toBeHidden();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(top).toBeVisible();
    const box = await top.boundingBox();
    expect(Math.round(box.height)).toBeGreaterThanOrEqual(44);
    await top.click();
    await expect(page.locator('#main')).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });
}
