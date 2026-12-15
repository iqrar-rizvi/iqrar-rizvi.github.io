import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The apps themselves live in the small-apps repository. Here each one has a detail page and a card.
const APPS = [
  ['release-triage', 'Release Triage'],
  ['release-gate', 'Release Gate'],
];
const SECTIONS = ['The Problem', 'Who It Is For', 'How It Decides', 'How It Was Checked', 'Limits'];

test('the Apps section lists the app with a large picture, and each card opens its detail page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#apps a.card')).toHaveCount(2);
  for (const [slug, title] of APPS) {
    const card = page.locator(`#apps a.card[href="/apps/${slug}/"]`);
    await expect(card).toHaveCount(1);
    await expect(card.locator('.thumb.big video:visible')).toHaveAttribute('poster', `/assets/apps/${slug}-light.png`);
    await expect(card.locator('.thumb.big video:visible source')).toHaveAttribute('src', `/assets/apps/${slug}-light.webm`);
    await expect(card.locator('h3')).toContainText(title);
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
    await expect(page.locator('.hero-art video.hero-big:visible')).toHaveAttribute('aria-label', /.{40,}/);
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

test('Release Triage: the four pieces are a table, the top panel plays a recording of the real app, and has no Replay or Pause', async ({ page, request }) => {
  await page.goto('/apps/release-triage/');
  const table = page.locator('article table').first();
  await expect(table.locator('th')).toHaveText(['Piece', 'Needed when', 'What to do', 'Skipped when']);
  await expect(table.locator('tbody tr')).toHaveCount(4);
  await expect(table.locator('tbody tr td:first-child')).toHaveText(['Release note', 'KB article update', 'Support macro', 'Training note']);
  // The same statement is not made twice: the privacy line is in the top panel only.
  const text = await page.locator('main').innerText();
  expect((text.match(/nothing is sent/gi) ?? []).length).toBe(1);
  // The recording and its still picture are real files of a sensible size.
  for (const theme of ['light', 'dark']) {
    const vid = await request.get(`/assets/apps/release-triage-${theme}.webm`);
    expect(vid.status()).toBe(200);
    expect((await vid.body()).length).toBeGreaterThan(50_000);
    expect((await vid.body()).length).toBeLessThan(1_500_000);
    const still = await request.get(`/assets/apps/release-triage-${theme}.png`);
    expect(still.status()).toBe(200);
  }
  const v = page.locator('.hero-art video.hero-big:visible');
  await expect(v).toHaveAttribute('muted', '');
  await expect(v).toHaveAttribute('poster', '/assets/apps/release-triage-light.png');
  await expect(page.locator('.hero-art figcaption')).toContainText('The real app:');
  await expect(page.locator('.hero-art').getByRole('button')).toHaveCount(0);
  await expect.poll(() => v.evaluate((e) => !e.paused || e.ended || e.currentTime > 0.5), { timeout: 8000 }).toBe(true);
});

test('Release Triage: with reduced motion the recording does not start by itself, and the home card shows the same recording', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/apps/release-triage/');
  await page.waitForTimeout(800);
  expect(await page.locator('.hero-art video.hero-big:visible').evaluate((e) => e.paused && e.currentTime <= (+e.dataset.start || 0) + 0.3)).toBe(true);
  await expect(page.locator('.hero-art').getByRole('button')).toHaveCount(0);
  await page.goto('/');
  const card = page.locator('#apps a.card[href="/apps/release-triage/"] video:visible');
  await expect(card).toHaveCount(1);
  await expect(card).toHaveAttribute('aria-hidden', 'true');
  expect(await card.evaluate((e) => e.paused && e.currentTime <= (+e.dataset.start || 0) + 0.3)).toBe(true);
});

test('Release Triage: on the home page the card plays once when it comes into view', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#apps a.card[href="/apps/release-triage/"] video:visible');
  await card.scrollIntoViewIfNeeded();
  await expect.poll(() => card.evaluate((e) => e.currentTime > 0.5 || e.ended), { timeout: 10000 }).toBe(true);
});

test('Release Gate: the card and the top panel play a recording of the real app, once, and have no Replay or Pause', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#apps a.card[href="/apps/release-gate/"] video:visible');
  await card.scrollIntoViewIfNeeded();
  await expect.poll(() => card.evaluate((e) => e.currentTime > 1.5 || e.ended), { timeout: 15000 }).toBe(true);
  await page.goto('/apps/release-gate/');
  const v = page.locator('.hero-art video.hero-big:visible');
  await expect(v).toHaveAttribute('poster', '/assets/apps/release-gate-light.png');
  await expect(v).toHaveAttribute('aria-label', /real app/);
  await expect(page.locator('.hero-art').getByRole('button')).toHaveCount(0);
});
