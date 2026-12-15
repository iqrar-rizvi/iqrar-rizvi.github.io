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
  expect(withResult.length).toBe(16);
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
  await expect(strip.getByRole('heading', { name: 'Checked on Every Change' })).toBeVisible();
  await expect(strip.locator('li')).toHaveCount(6);
  await expect(strip.locator('#ci-badge')).toHaveAttribute('href', 'https://github.com/iqrar-rizvi/iqrar-rizvi.github.io/actions/workflows/ci.yml');
  await expect(strip.getByRole('link', { name: 'Live Dashboard' })).toHaveAttribute('href', 'https://rizvihiqrar.github.io/qa-automation-platform/');
  await expect(strip.getByText('38 test packages')).toBeVisible();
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

test('the checks strip is a 3 by 2 grid on a wide screen and one column, name left of its line, on a phone, with grid lines between cells', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const lis = page.locator('#checks li');
  const pos = () => lis.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y)]; }));
  const wide = await pos();
  expect(new Set(wide.map((p) => p[0])).size).toBe(3);
  expect(new Set(wide.map((p) => p[1])).size).toBe(2);
  // The lines are the one-pixel gaps between cells, drawn by the grid's own colour, plus its outline.
  const g = await page.locator('#checks ul').evaluate((e) => { const c = getComputedStyle(e); return [c.rowGap, c.columnGap, c.backgroundColor !== 'rgba(0, 0, 0, 0)', parseFloat(c.borderTopWidth)]; });
  expect(g.slice(0, 3)).toEqual(['1px', '1px', true]);
  expect(g[3]).toBeGreaterThan(0.5);
  const cell = await lis.first().evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(cell).not.toBe('rgba(0, 0, 0, 0)');
  await page.setViewportSize({ width: 390, height: 900 });
  expect(new Set((await pos()).map((p) => p[0])).size).toBe(1);
  const [b, s] = await lis.first().evaluate((e) => [e.querySelector('b').getBoundingClientRect(), e.querySelector('span').getBoundingClientRect()].map((r) => ({ x: r.x, y: r.y, w: r.width })));
  expect(s.x).toBeGreaterThan(b.x + b.w - 1);
});

// ---- the checks strip: one shared line under the grid ----
test('the checks strip sits right above the footer, after Contact', async ({ page }) => {
  await page.goto('/');
  const [contact, strip, footer] = await Promise.all(['#contact', '#checks', 'footer'].map((s) => page.locator(s).evaluate((e) => { const r = e.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY }; })));
  expect(strip.top).toBeGreaterThan(contact.bottom - 1);
  expect(strip.bottom).toBeLessThanOrEqual(footer.top);
  expect(footer.top - strip.bottom).toBeLessThan(120);
  expect(await page.locator('main > :last-child, main > div > :last-child').evaluateAll((els) => els.some((e) => e.id === 'checks'))).toBe(true);
});

test('hover, focus and click show one line about how a check is enforced, and nothing moves', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const strip = page.locator('#checks');
  await strip.scrollIntoViewIfNeeded();
  const shown = () => strip.locator('.chk-notes p.on').evaluateAll((p) => p.map((e) => e.textContent));
  expect(await shown()).toEqual(['Hover or select any check to see how it is enforced in CI.']);
  const size = () => strip.evaluate((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  const before = await size();
  const items = strip.locator('.chk');
  // The strip slides in as it is reached, so wait for that to finish before the pointer lands on a row.
  await expect.poll(() => strip.evaluate((e) => getComputedStyle(e).transform), { timeout: 5000 }).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  await items.nth(2).hover();
  expect(await shown()).toEqual(['Every test runs in Chromium and Firefox with retries set to zero, so a test that fails once fails the run.']);
  expect(await size()).toEqual(before);
  await items.nth(5).hover();
  expect((await shown())[0]).toMatch(/^A script fails the build if any dependency is a version range/);
  expect(await size()).toEqual(before);
  await page.mouse.move(5, 5);
  expect(await shown()).toEqual(['Hover or select any check to see how it is enforced in CI.']);
  // A click pins a check: it stays when the pointer leaves, and a second click lets it go.
  await items.nth(1).click();
  await expect(items.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(5, 5);
  expect((await shown())[0]).toMatch(/^A script follows every internal link/);
  await items.nth(1).click();
  await page.mouse.move(5, 5);
  await expect(items.nth(1)).toHaveAttribute('aria-pressed', 'false');
  expect((await shown())[0]).toMatch(/^Hover or select/);
  // The keyboard reaches every check and shows the same line.
  await items.nth(0).focus();
  expect((await shown())[0]).toMatch(/^The browser tests scan the pages with axe/);
  await page.keyboard.press('Tab');
  expect((await shown())[0]).toMatch(/^A script follows every internal link/);
  expect(await size()).toEqual(before);
});

test('the active check row gets a tinted background, an accent name and stronger text, and each button is described by its own line', async ({ page }) => {
  await page.goto('/');
  const strip = page.locator('#checks');
  await strip.scrollIntoViewIfNeeded();
  const li = strip.locator('li').nth(3);
  const look = () => li.evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e.querySelector('b')).color, getComputedStyle(e.querySelector('span')).color]);
  const idle = await look();
  await li.locator('.chk').hover();
  await expect.poll(look).not.toEqual(idle);
  for (let i = 0; i < 6; i++) {
    const id = await strip.locator('.chk').nth(i).getAttribute('aria-describedby');
    expect(await strip.locator(`#${id}`).textContent()).toMatch(/\.$/);
  }
  // Lines that are not showing are hidden from screen readers too.
  // The hide is delayed by the fade, so wait for it to finish.
  await expect.poll(() => strip.locator('.chk-notes p:not(.on)').evaluateAll((p) => p.every((e) => getComputedStyle(e).visibility === 'hidden'))).toBe(true);
});

test('with reduced motion the strip changes at once, and the badges lift on hover', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const strip = page.locator('#checks');
  await strip.scrollIntoViewIfNeeded();
  expect(await strip.locator('.chk-notes p').first().evaluate((e) => getComputedStyle(e).transitionDuration)).toBe('0s');
  expect(await strip.locator('li').first().evaluate((e) => getComputedStyle(e).transitionDuration)).toBe('0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const link = strip.getByRole('link', { name: 'Live Dashboard' });
  expect(await link.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
  await link.hover();
  await expect.poll(() => link.evaluate((e) => getComputedStyle(e).transform)).not.toBe('none');
});
