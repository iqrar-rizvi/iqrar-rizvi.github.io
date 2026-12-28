import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const URL_PAGE = '/operations/upload-audit/';

test('Upload Audit has a tile in Operations that opens its page', async ({ page }) => {
  await page.goto('/');
  const card = page.locator(`#operations a.card[href="${URL_PAGE}"]`);
  await expect(card).toHaveCount(1);
  await expect(card.locator('b')).toContainText('Upload Audit');
  await card.click();
  await expect(page).toHaveURL(/\/operations\/upload-audit\/$/);
});

test('the page has its four sections, the numbers that match the package, and two buttons that open in a new tab', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(URL_PAGE);
  await expect(page.locator('h1')).toHaveText('Upload Audit');
  await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is invented.');
  expect(await page.locator('article h2').allTextContents()).toEqual(['The Problem', 'How It Decides', 'How It Was Checked', 'Limits']);
  await expect(page.locator('main')).toHaveAttribute('data-sec', 'operations');
  await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#operations');
  const sample = page.getByRole('link', { name: /Open The Sample Dashboard/ });
  await expect(sample).toHaveAttribute('href', '/assets/upload-audit/sample-dashboard.html');
  await expect(sample).toHaveAttribute('target', '_blank');
  await expect(sample).toHaveAttribute('rel', /noopener/);
  await expect(sample).toContainText('opens in a new tab');
  const repo = page.getByRole('link', { name: /View Package And Proofs/ });
  await expect(repo).toHaveAttribute('href', /qa-automation-platform\/tree\/main\/packages\/upload-audit$/);
  await expect(repo).toHaveAttribute('target', '_blank');
  await expect(page.locator('.proof')).toContainText('507');
  await expect(page.locator('.proof')).toContainText('20 of 20');
  await expect(page.locator('.proof')).toContainText('43 of 45');
  await expect(page.locator('main tbody tr')).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('the sample dashboard is the package file: one self-contained page with 8 queries and 20 problems, and no web address', async ({ request }) => {
  const r = await request.get('/assets/upload-audit/sample-dashboard.html');
  expect(r.status()).toBe(200);
  const html = await r.text();
  expect(html).toContain('8 queries run. 20 problems flagged in 6 of 6 problem checks.');
  expect(html).not.toMatch(/https?:\/\//);
  expect(html).not.toMatch(/<(link|img|iframe)\b|<script[^>]*\ssrc=/i);
  expect(fs.statSync(new URL('../assets/upload-audit/sample-dashboard.html', import.meta.url)).size).toBeLessThan(40 * 1024);
});

for (const scheme of ['light', 'dark']) {
  test(`${URL_PAGE} has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(URL_PAGE);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}
