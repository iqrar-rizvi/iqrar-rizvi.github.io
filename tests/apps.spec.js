import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The apps themselves live in the small-apps repository. Here each one has a detail page and a card.
const APPS = [
  ['release-triage', 'Release Triage'],
];
const SECTIONS = ['The Problem', 'Who It Is For', 'How It Decides', 'How It Was Checked', 'Limits'];

test('the Apps section lists the app with a large picture, and each card opens its detail page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#apps a.card')).toHaveCount(1);
  for (const [slug, title] of APPS) {
    const card = page.locator(`#apps a.card[href="/apps/${slug}/"]`);
    await expect(card).toHaveCount(1);
    await expect(card.locator('.thumb.big img')).toHaveAttribute('src', `/assets/apps/${slug}.svg`);
    await expect(card.locator('h3')).toHaveText(title);
  }
  await page.locator('#apps a.card').first().click();
  await expect(page).toHaveURL(/\/apps\/release-triage\/$/);
});

for (const [slug, title] of APPS) {
  const url = `/apps/${slug}/`;
  test(`${url} has the top panel, the open button, every detail section and no sideways scroll at 390px`, async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is invented.');
    await expect(page.locator('.hero .hero-text > .crumb + h1')).toHaveCount(1);
    await expect(page.locator('.hero-art img.hero-big')).toHaveAttribute('alt', /.{40,}/);
    await expect(page.locator('.hero .facts li')).toHaveText([/^For: /, /^Decides: /, /^Stack: /, /^Privacy: /]);
    const open = page.getByRole('link', { name: /Open the App/ });
    await expect(open).toHaveAttribute('href', `https://iqrar-rizvi.github.io/small-apps/#/${slug}`);
    await expect(open).toHaveAttribute('target', '_blank');
    await expect(open).toHaveAttribute('rel', /noopener/);
    await expect(open).toContainText('opens in a new tab');
    expect(await open.evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color, e.getBoundingClientRect().height >= 38])).toEqual(['rgb(3, 105, 161)', 'rgb(255, 255, 255)', true]);
    // The button sits in the same row as the back pill, right beside it.
    const [back, btn] = await Promise.all([page.locator('.hero .crumb a').first().boundingBox(), open.boundingBox()]);
    expect(Math.abs(back.y - btn.y)).toBeLessThan(2);
    expect(btn.x).toBeGreaterThan(back.x + back.width);
    const headings = await page.locator('article h2').allTextContents();
    expect(headings).toEqual(SECTIONS);
    await expect(page.locator('main')).toHaveAttribute('data-sec', 'apps');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  for (const scheme of ['light', 'dark']) {
    test(`${url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('each detail page links to the page its app is based on, and that page exists', async ({ page, request }) => {
  const bases = { 'release-triage': '/enablement/release-to-kb/' };
  for (const [slug, href] of Object.entries(bases)) {
    await page.goto(`/apps/${slug}/`);
    await expect(page.locator(`article a[href="${href}"]`).first()).toBeVisible();
    expect((await request.get(href)).status(), href).toBe(200);
  }
});

test('each page an app is based on has a Try the App card that opens the detail page', async ({ page }) => {
  const from = { 'release-triage': '/enablement/release-to-kb/' };
  for (const [slug, url] of Object.entries(from)) {
    await page.goto(url);
    const card = page.locator('aside.ap-try');
    await expect(card).toHaveCount(1);
    await expect(card.locator('a')).toHaveAttribute('href', `/apps/${slug}/`);
  }
  await page.locator('aside.ap-try a').click();
  await expect(page).toHaveURL(/\/apps\/release-triage\/$/);
});

for (const scheme of ['light', 'dark']) {
  test(`the Try the App card has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('/enablement/release-to-kb/');
    const r = await new AxeBuilder({ page }).include('aside.ap-try').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)}`))).toEqual([]);
  });
}

test('Release Triage: the four pieces are a table, the drawing is drawn in steps, and Replay starts it again', async ({ page, request }) => {
  await page.goto('/apps/release-triage/');
  const table = page.locator('article table').first();
  await expect(table.locator('th')).toHaveText(['Piece', 'Needed when', 'What to do', 'Skipped when']);
  await expect(table.locator('tbody tr')).toHaveCount(4);
  await expect(table.locator('tbody tr td:first-child')).toHaveText(['Release note', 'KB article update', 'Support macro', 'Training note']);
  // The same statement is not made twice: the privacy line is in the top panel only.
  const text = await page.locator('main').innerText();
  expect((text.match(/nothing is sent/gi) ?? []).length).toBe(1);
  const svg = await (await request.get('/assets/apps/release-triage.svg')).text();
  expect(svg).toContain('@keyframes');
  expect(svg).toMatch(/prefers-reduced-motion:reduce\)\{[^}]*animation:none/);
  const img = page.locator('.hero-art img.hero-big');
  const before = await img.getAttribute('src');
  expect(before).not.toContain('?r=');
  await page.getByRole('button', { name: 'Replay' }).click();
  await expect(img).toHaveAttribute('src', /\?r=\d+$/);
  expect(await img.evaluate((e) => e.complete && e.naturalWidth > 0)).toBe(true);
  await expect(page.locator('.hero-art figcaption')).toContainText('A summary becomes a checklist, one piece at a time.');
});
