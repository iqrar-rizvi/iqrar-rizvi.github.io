import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const API = '**/api.github.com/repos/iqrar-rizvi/iqrar-rizvi.github.io/actions/workflows/ci.yml/runs**';
const runs = (conclusion) => ({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ workflow_runs: [{ conclusion, updated_at: '2026-12-15T10:00:00Z' }] }) });

test('every section title has one accent word in the section colour, and no underline', async ({ page }) => {
  await page.goto('/');
  const heads = await page.locator('#sections section h2').evaluateAll((hs) => hs.map((h) => {
    const a = h.querySelectorAll('.acc');
    return { text: h.textContent, acc: a.length === 1 ? a[0].textContent : null, line: a.length ? getComputedStyle(a[0]).textDecorationLine : '', bg: a.length ? getComputedStyle(a[0]).backgroundImage : '' };
  }));
  expect(heads.map((h) => h.acc)).toEqual(['Enablement', 'Training', 'Automation', 'Product', 'Apps', 'Writing', 'Art', 'Roadmap']);
  for (const h of heads) { expect(h.text).toContain(h.acc); expect(h.line).toBe('none'); expect(h.bg).toBe('none'); }
  expect(heads[4].text).toBe('Apps');
});

for (const scheme of ['light', 'dark']) {
  test(`titles with an accent, the chips, the badges and the live panel have no accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.route(API, (r) => r.fulfill(runs('success')));
    await page.goto('/');
    await page.locator('#checks').scrollIntoViewIfNeeded();
    await expect(page.locator('#ci-badge')).toBeVisible();
    const r = await new AxeBuilder({ page }).include('#sections').include('.live').include('#checks').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)}`))).toEqual([]);
  });
}

test('the checks strip shows All passing only when the latest run on main passed, and a failure says so', async ({ page }) => {
  await page.route(API, (r) => r.fulfill(runs('success')));
  await page.goto('/');
  await page.locator('#checks').scrollIntoViewIfNeeded();
  const chip = page.locator('#ci-badge');
  await expect(chip).toHaveText('All passing');
  await expect(chip).toHaveClass(/ ok/);
  await expect(chip).toHaveAttribute('title', /success, 2026-12-15/);
  await expect(chip).toHaveAttribute('href', 'https://github.com/iqrar-rizvi/iqrar-rizvi.github.io/actions/workflows/ci.yml');
  const failing = await page.context().newPage();
  await failing.route(API, (r) => r.fulfill(runs('failure')));
  await failing.goto('/');
  await failing.locator('#checks').scrollIntoViewIfNeeded();
  await expect(failing.locator('#ci-badge')).toHaveText('Latest run failed');
  await expect(failing.locator('#ci-badge')).toHaveClass(/bad/);
});

test('if GitHub cannot be reached, or sends nothing, no status badge is shown', async ({ page }) => {
  await page.route(API, (r) => r.abort());
  await page.goto('/');
  await page.locator('#checks').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await expect(page.locator('#ci-badge')).toBeHidden();
  const empty = await page.context().newPage();
  await empty.route(API, (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ workflow_runs: [] }) }));
  await empty.goto('/');
  await empty.locator('#checks').scrollIntoViewIfNeeded();
  await empty.waitForTimeout(600);
  await expect(empty.locator('#ci-badge')).toBeHidden();
});

test('the Release Triage card has a Live chip, and the live panel plays the real app with steps that follow it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#apps a.card h3 .chip')).toHaveText(['Live', 'Live']);
  const panel = page.locator('.live');
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByRole('heading', { name: 'See a release triaged' })).toBeVisible();
  await expect(panel.locator('.live-steps li')).toHaveText(['Start with a clear page', 'Paste the release', 'Tick who is affected', 'Get the writing it needs']);
  await expect(panel.getByRole('link', { name: /Open the app/ })).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/small-apps/#/release-triage');
  await expect(panel.getByRole('link', { name: /Open the app/ })).toHaveAttribute('target', '_blank');
  const v = panel.locator('video:visible');
  await expect(v).toHaveAttribute('aria-label', /real Release Triage app/);
  await expect.poll(() => v.evaluate((e) => e.currentTime), { timeout: 10000 }).toBeGreaterThan(1.5);
  await expect.poll(() => panel.locator('.live-steps li.on').count(), { timeout: 10000 }).toBeGreaterThanOrEqual(2);
  // No Replay or Pause here: the link opens the real app, and the arrow points up and to the right like the Open the App button.
  await expect(panel.getByRole('button')).toHaveCount(0);
  await expect(panel.locator('.live-open span[aria-hidden]')).toHaveText('↗');
});

test('cards below the first screen slide in as you reach them, and the first screen is left alone', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const state = () => page.evaluate(() => ({ hidden: [...document.querySelectorAll('.appear:not(.in)')].length, first: document.querySelector('#home').classList.contains('appear') }));
  const s0 = await state();
  expect(s0.first).toBe(false);
  expect(s0.hidden).toBeGreaterThan(5);
  await page.locator('#art').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await page.locator('#art a.card').first().evaluate((e) => e.classList.contains('in')))).toBe(true);
  await expect.poll(() => page.locator('#art a.card').first().evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
});

test('with reduced motion nothing is hidden or moved, and the steps show as done', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.locator('.appear').count()).toBe(0);
  expect(await page.locator('.live-steps li.on').count()).toBe(4);
  expect(await page.locator('.live video:visible').evaluate((e) => e.paused && e.currentTime <= (+e.dataset.start || 0) + 0.3)).toBe(true);
  expect(await page.locator('#art a.card').first().evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
});

for (const [name, size] of [['wide', { width: 1280, height: 900 }], ['phone', { width: 390, height: 700 }]]) {
  test(`the page does not change height when the status badge arrives (${name})`, async ({ page }) => {
    await page.setViewportSize(size);
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route(API, async (r) => { await gate; await r.fulfill(runs('success')); });
    await page.goto('/');
    await page.locator('#checks').scrollIntoViewIfNeeded();
    const height = () => page.evaluate(() => document.documentElement.scrollHeight);
    const before = await height();
    await expect(page.locator('#ci-badge')).toBeHidden();
    release();
    await expect(page.locator('#ci-badge')).toBeVisible();
    expect(await height()).toBe(before);
  });
}

test('each recording comes in a light and a dark file, and the one that matches the theme is the one shown', async ({ page, request }) => {
  // The theme can come from the system or from the Light and Dark button; both show the matching file.
  const shown = () => page.evaluate(() => [...document.querySelectorAll('video.appvid')].filter((v) => v.offsetParent !== null).map((v) => v.getAttribute('poster')));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const light = await shown();
  expect(light.length).toBeGreaterThan(15);
  expect(light.filter((p) => p.endsWith('-light.png')).length).toBeGreaterThan(15);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const dark = await shown();
  expect(dark.length).toBe(light.length);
  expect(dark.some((p) => p.endsWith('-light.png'))).toBe(false);
  // The two files are different recordings, not the same one twice.
  const [a, b] = await Promise.all(['/assets/real/playbook-light.webm', '/assets/real/playbook-dark.webm'].map((u) => request.get(u).then((r) => r.body())));
  expect(a.equals(b)).toBe(false);
  // The button wins over the system: dark system, light chosen.
  await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
  expect((await shown()).some((p) => p.endsWith('-dark.png') && !p.includes('lost-tones') && !p.includes('hum-of-windows'))).toBe(false);
});
