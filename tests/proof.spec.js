import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// A card leads with a figure that the page behind it also shows. A figure with no source on the site fails here.
const FIGURES = [
  ['Organizing Ideas', '/product-management/organizing-ideas/', '29 of 171'],
  ['Testing Decisions', '/product-management/testing-decisions/', '75% fewer'],
  ['Triaging Tickets', '/product-management/triaging-tickets/', 'spec gap'],
  ['QA Automation Onboarding', '/training/qa-automation-onboarding/', '10 days, 1 hour a day'],
  ['Git for New Testers', '/training/git-workflow-guide/', '4 sessions of 30 minutes'],
  ['Jira for New Testers', '/training/jira-workflow-guide/', '3 sessions of 30 minutes'],
];

test('cards that have a result show it as one short line below the sentence', async ({ page }) => {
  await page.goto('/');
  const cards = await page.locator('.card').evaluateAll((c) => c.map((x) => [x.querySelector('h3').textContent.trim(), x.querySelector('.res')?.textContent ?? null, x.querySelectorAll('.body p').length]));
  const withResult = cards.filter(([, r]) => r !== null);
  expect(withResult.length).toBe(15);
  for (const [title, res, sentences] of cards) {
    expect(sentences, title).toBe(1);
    if (res !== null) {
      expect(res.trim(), title).not.toBe('');
      expect(res.trim().split(/\s+/).length, title).toBeLessThanOrEqual(11);
      expect(res, title).toMatch(/\d/);
    }
  }
});

test('the figure on each card is also on the page behind it', async ({ page }) => {
  const fig = { 'Organizing Ideas': '29 of 171', 'Testing Decisions': '75% fewer', 'Triaging Tickets': '1 question', 'QA Automation Onboarding': '10 days', 'Git for New Testers': '4 sessions', 'Jira for New Testers': '3 sessions' };
  for (const [title, url, text] of FIGURES) {
    await page.goto('/');
    await expect(page.locator(`a.card[href="${url}"] .res`), title).toContainText(fig[title]);
    await page.goto(url);
    await expect(page.locator('main'), `${url} shows "${text}"`).toContainText(text);
  }
});

test('the playbook card says 6 guides, and the playbook lists 6', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a.card[href="/enablement/playbook/"] .res')).toContainText('6 guides');
  await page.goto('/enablement/playbook/');
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(6);
});

test('the checks strip names six checks and links to the latest run and the live dashboard', async ({ page }) => {
  await page.goto('/');
  const strip = page.locator('#checks');
  await expect(strip.getByRole('heading', { name: 'How This Site Is Checked' })).toBeVisible();
  await expect(strip.locator('li')).toHaveCount(6);
  await expect(strip.getByRole('link', { name: 'Latest run on GitHub' })).toHaveAttribute('href', 'https://github.com/iqrar-rizvi/iqrar-rizvi.github.io/actions/workflows/ci.yml');
  await expect(strip.getByRole('link', { name: 'Live CI dashboard' })).toHaveAttribute('href', 'https://rizvihiqrar.github.io/qa-automation-platform/');
});

test('each claim in the checks strip is true of this repository', async ({ request }) => {
  const config = await (await request.get('/playwright.config.js')).text();
  expect(config).toContain('failOnFlakyTests: true');
  expect(config).toContain('retries: 0');
  expect(config).toMatch(/chromium/);
  expect(config).toMatch(/firefox/);
  const ci = await (await request.get('/.github/workflows/ci.yml')).text();
  for (const step of ['npm run check:pins', 'Built files match the source', 'npm run check:links', 'npm test']) expect(ci, step).toContain(step);
});

for (const width of [390, 1280]) {
  test(`the strip and the result lines fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: '.card, .card *, .strip, .strip * { font-family: "Courier New", monospace !important }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const over = await page.locator('.res, .strip li').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 40)));
    expect(over).toEqual([]);
  });
}

for (const scheme of ['light', 'dark']) {
  test(`the strip and the result lines have no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const r = await new AxeBuilder({ page }).include('#checks').include('#apps').include('#product').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)}`))).toEqual([]);
  });
}

test('the checks strip is a 3 by 2 grid on a wide screen and one column, name left of rule, on a phone, with hairlines and no side bars', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const pos = () => page.locator('#checks li').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; }));
  const wide = await pos();
  expect(new Set(wide.map((p) => p[0])).size).toBe(3);
  expect(new Set(wide.map((p) => p[1])).size).toBe(2);
  const look = await page.locator('#checks li').first().evaluate((e) => { const c = getComputedStyle(e); return [c.borderLeftWidth, c.borderTopWidth]; });
  expect(parseFloat(look[0])).toBe(0);
  expect(parseFloat(look[1])).toBeGreaterThan(0.5);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(new Set((await pos()).map((p) => p[0])).size).toBe(1);
  const [b, s] = await page.locator('#checks li').first().evaluate((e) => [e.querySelector('b').getBoundingClientRect(), e.querySelector('span').getBoundingClientRect()].map((r) => ({ x: r.x, y: r.y, w: r.width })));
  expect(s.x).toBeGreaterThan(b.x + b.w - 1);
});
