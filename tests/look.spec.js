import { test, expect } from '@playwright/test';
import { tsLine, bashLine, yamlLine, highlight } from '../src/highlight.mjs';
import { treeNodes, withTree } from '../src/tree.mjs';

test('the code colours mark comments, strings, keywords, calls and flags', () => {
  const ts = tsLine("await page.goto('/login'); // go");
  expect(ts).toContain('<span class="tk-kw">await</span>');
  expect(ts).toContain('<span class="tk-fn">goto</span>');
  expect(ts).toContain(`<span class="tk-str">'/login'</span>`);
  expect(ts).toContain('<span class="tk-com">// go</span>');
  const sh = bashLine('$ git commit -m "Add it" # note');
  expect(sh).toContain('<span class="tk-fn">git</span>');
  expect(sh).toContain('<span class="tk-flag">-m</span>');
  expect(sh).toContain('tk-str');
  expect(sh).toContain('<span class="tk-com"># note</span>');
  expect(yamlLine("name: 'CI' # why")).toContain('<span class="tk-flag">name</span>');
  expect(yamlLine("name: 'CI' # why")).toContain('tk-com');
  expect(highlight('plain words', 'text')).toBeNull();
  expect(highlight('<b>', 'ts')).not.toContain('<b>');
});

test('the tree needs a wrong depth, a missing line or a wrong kind to be refused', () => {
  const ok = { depth: 0, kind: 'o', name: 'a', title: 't', text: 'x', like: 'l' };
  expect(treeNodes([ok, { ...ok, depth: 1, name: 'b' }], 'x')[1].path).toBe('a / b');
  expect(() => treeNodes([{ ...ok, depth: 2 }], 'x')).toThrow(/depth/);
  expect(() => treeNodes([{ ...ok, like: '' }], 'x')).toThrow(/like/);
  expect(() => treeNodes([{ ...ok, kind: 'zip' }], 'x')).toThrow(/kind/);
  expect(() => withTree('<p>no layout here</p>', 'qa-automation-onboarding')).toThrow(/no text layout/);
});

test('the QA course page has a folder explorer: pick a row or press Next to read what it is for', async ({ page }) => {
  await page.goto('/training/qa-automation-onboarding/');
  const tw = page.locator('.tw');
  await expect(tw.locator('.tr')).toHaveCount(10);
  await expect(tw.locator('.ttitle')).toHaveText('The project folder');
  await tw.getByRole('button', { name: 'playwright.config.ts' }).click();
  await expect(tw.locator('.ttitle')).toHaveText('The settings');
  await expect(tw.locator('.nav span')).toHaveText('10 of 10');
  await expect(tw.getByRole('button', { name: 'playwright.config.ts' })).toHaveAttribute('aria-pressed', 'true');
  await tw.getByRole('button', { name: 'Next' }).click();
  await expect(tw.locator('.ttitle')).toHaveText('The project folder');
  // The text version stays on the page, in a drawer.
  await expect(page.locator('details.tree-text pre')).toHaveCount(1);
  await expect(page.locator('details.tree-text')).not.toHaveAttribute('open', '');
});

test('the explorer stacks on a phone and does not push the page sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/training/qa-automation-onboarding/');
  const ex = await page.locator('.tw .ex').boundingBox();
  const info = await page.locator('.tw .info').boundingBox();
  expect(info.y).toBeGreaterThanOrEqual(ex.y + ex.height - 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the text uses Poppins and the code uses JetBrains Mono, from this site and nowhere else', async ({ page }) => {
  const fonts = [];
  page.on('request', (r) => { if (r.resourceType() === 'font') fonts.push(new URL(r.url()).host); });
  await page.goto('/training/qa-automation-onboarding/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px Poppins') && document.fonts.check('16px "JetBrains Mono"'))).toBe(true);
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  expect(loaded).toContain('Poppins');
  expect(loaded).toContain('JetBrains Mono');
  expect(fonts.length).toBeGreaterThan(1);
  expect([...new Set(fonts)]).toEqual([new URL(page.url()).host]);
});

test('code blocks are dark in both themes and coloured', async ({ page }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/training/qa-automation-onboarding/');
    await expect(page.locator('.lesson')).toHaveCSS('background-color', 'rgb(30, 30, 30)');
    await expect(page.locator('.lesson .tk-kw').first()).toHaveCSS('color', 'rgb(197, 134, 192)');
    await expect(page.locator('.tw')).toHaveCSS('background-color', 'rgb(37, 37, 38)');
  }
  await page.goto('/training/git-workflow-guide/');
  await expect(page.locator('.lesson .tk-fn').first()).toHaveCSS('color', 'rgb(220, 220, 170)');
});
