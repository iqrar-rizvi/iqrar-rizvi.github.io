import { test, expect } from '@playwright/test';
import { LESSONS } from '../src/lessons.mjs';

// Named here so that losing a lesson fails, not just loses its tests.
test('the three courses have a lesson', () => {
  expect(Object.keys(LESSONS)).toEqual(['/training/qa-automation-onboarding/', '/training/git-workflow-guide/', '/training/jira-workflow-guide/']);
});

const opacities = (page) => page.locator('.lesson .l').evaluateAll((l) => l.map((n) => Number(getComputedStyle(n).opacity)));
const settled = (page) => page.locator('.lesson').evaluate((n) => Promise.all(n.getAnimations({ subtree: true }).map((a) => a.ready)).then(() => {}));
const shown = async (page) => (await opacities(page)).filter((o) => o === 1).length;

for (const url of Object.keys(LESSONS)) {
  test(`${url} waits until the lesson is on screen, then fades it all in`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 700 });
    await page.goto(url);
    expect(await shown(page)).toBe(0);
    await page.locator('.lesson').scrollIntoViewIfNeeded();
    const all = await page.locator('.lesson .l').count();
    expect(all).toBeGreaterThan(5);
    await expect.poll(() => shown(page), { timeout: 15000 }).toBe(all);
  });

  test(`${url} has no Play, Pause or Start over under the example`, async ({ page }) => {
    await page.goto(url);
    await page.locator('.lesson').scrollIntoViewIfNeeded();
    const all = await page.locator('.lesson .l').count();
    await expect.poll(() => shown(page), { timeout: 15000 }).toBe(all);
    await expect(page.locator('.lesson').getByRole('button', { name: /^(Play|Pause|Start over)$/ })).toHaveCount(0);
  });

  test(`${url} is all shown for reduced motion and without scripts`, async ({ page, browser }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    expect(await shown(page)).toBe(await page.locator('.lesson .l').count());
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const plain = await ctx.newPage();
    await plain.goto(`http://127.0.0.1:4173${url}`);
    await expect(plain.locator('.lesson pre .l').last()).toHaveCSS('opacity', '1');
    await expect(plain.locator('.copy').first()).toBeHidden();
    await ctx.close();
  });

  test(`${url} copies the prompt from the example as written`, async ({ page }) => {
    // Headless browsers do not share a clipboard permission, so record what would be written.
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: (t) => { window.copied = t; return Promise.resolve(); } } }));
    await page.goto(url);
    const ask = page.locator('.lesson-ask');
    const button = ask.locator('.copy');
    await button.click();
    await expect(button).toHaveText('Copied');
    expect(await page.evaluate(() => window.copied)).toBe(await ask.locator('.ask-text').textContent());
    await expect(button).toHaveText('Copy', { timeout: 5000 });
  });

  test(`${url} shows its prompt once, in the example, and the page does not point back up to it`, async ({ page }) => {
    await page.goto(url);
    const prompt = (await page.locator('.lesson-ask .ask-text').textContent()).split('\n')[0];
    expect(await page.locator('main').innerText().then((s) => s.split(prompt).length - 1), 'the prompt appears once').toBe(1);
    await expect(page.locator('.copybox', { hasText: prompt }), 'no separate prompt box above the example').toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('the prompt above');
  });

  test(`${url} fits a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

const GIT = '/training/git-workflow-guide/';

test('a lesson taller than the screen still fades in', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 200 });
  await page.goto(GIT);
  await page.locator('.lesson').evaluate((n) => n.scrollIntoView());
  await expect.poll(() => shown(page), { timeout: 15000 }).toBeGreaterThan(0);
});

test('the lesson prints in full before anyone has scrolled to it', async ({ page }) => {
  await page.goto(GIT);
  await page.emulateMedia({ media: 'print' });
  expect(await shown(page)).toBe(await page.locator('.lesson .l').count());
});

test('lesson buttons are centred, and the home page buttons keep their shape', async ({ page }) => {
  await page.goto(GIT);
  for (const b of await page.locator('.tool').all()) await expect(b).toHaveCSS('justify-content', 'center');
  await page.goto('/');
  await expect(page.locator('.btn.small').first()).toHaveCSS('border-top-left-radius', '999px');
});

test('the lesson keeps the code indentation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/training/qa-automation-onboarding/');
  const line = page.locator('.lesson pre .l', { hasText: 'page.goto' });
  expect(await line.evaluate((n) => n.textContent.startsWith('  ') && getComputedStyle(n).whiteSpace)).toBe('pre-wrap');
});
