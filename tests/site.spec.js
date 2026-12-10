import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const EMAIL = 'iqrar.h.rizvi+portfolio@gmail.com';

for (const scheme of ['light', 'dark']) {
  test(`no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}

test('no horizontal scroll at 390px wide', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('home page content is in the page without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#rail a.item')).toHaveCount(11);
  await expect(page.locator('section[data-sec]')).toHaveCount(8);
  await expect(page.locator('.card')).toHaveCount(20);
  await expect(page.locator('#stitle')).toHaveText('Enablement');
  await ctx.close();
});

test('email address is not in the page source or any script file', async ({ request }) => {
  for (const f of ['/', '/assets/site.js', '/assets/site.css']) {
    const t = await (await request.get(f)).text();
    expect(t).not.toContain(EMAIL);
    expect(t).not.toMatch(/rizvi\+portfolio/);
  }
});

test('email appears only after the sum is answered correctly', async ({ page }) => {
  await page.goto('/');
  await page.locator('#showmail').click();
  await expect(page.locator('#reveal')).toBeHidden();
  const q = await page.locator('#q').textContent();
  const [, a, b] = q.match(/(\d+) \+ (\d+)/).map(Number);
  await page.locator('#ans').fill(String(a + b + 1));
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.locator('#err')).toContainText('Not quite');
  await expect(page.locator('#addr')).toBeEmpty();
  const q2 = await page.locator('#q').textContent();
  const [, c, d] = q2.match(/(\d+) \+ (\d+)/).map(Number);
  await page.locator('#ans').fill(String(c + d));
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.locator('#addr')).toHaveText(EMAIL);
});

test('LinkedIn button points at the profile', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#li')).toHaveAttribute('href', 'https://www.linkedin.com/in/iqrar-rizvi');
});

test('theme toggle switches and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('pause button stops the slideshow and play resumes it', async ({ page }) => {
  await page.goto('/');
  const pp = page.locator('#pp');
  await expect(pp).toHaveAttribute('aria-label', 'Pause slideshow');
  await pp.click();
  await expect(pp).toHaveAttribute('aria-label', 'Play slideshow');
  await page.locator('#next').click();
  await expect(page.locator('#stitle')).toHaveText('Training');
});

test('reduced motion keeps the first scene still, with no timer running', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.clock.fastForward(30000);
  await expect(page.locator('#stitle')).toHaveText('Enablement');
  await expect(page.locator('#pp')).toHaveAttribute('aria-label', 'Play slideshow');
});

test('side panel highlights the section being read', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('training').scrollIntoView());
  await expect(page.locator('#rail a[href="#training"]')).toHaveAttribute('aria-current', 'true');
});

test('cards link where they say, and coming-soon cards are not links', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a.card[href="https://rizvihiqrar.github.io/iqrar-ai-art/lost-tones/"]')).toHaveCount(1);
  expect(await page.locator('a.card[href="#"]').count()).toBe(0);
  expect(await page.locator('div.card.soon').count()).toBeGreaterThan(0);
});

test('page stays under the size budget', async () => {
  const total = ['index.html', 'assets/site.css', 'assets/site.js'].reduce((n, f) => n + fs.statSync(f).size, 0);
  expect(total).toBeLessThan(160 * 1024);
});

test('clicking the name goes to the site home page', async ({ page }) => {
  await page.goto('/#contact');
  await page.locator('a.brand').click();
  await expect(page).toHaveURL(/127\.0\.0\.1:4173\/$/);
});

test('contact icons link to LinkedIn, Instagram, X and GitHub', async ({ page }) => {
  await page.goto('/');
  for (const h of ['https://www.linkedin.com/in/iqrar-rizvi', 'https://www.instagram.com/iqrar.rizvi.ai/', 'https://x.com/iqrar_rizvi_ai', 'https://github.com/rizvihiqrar'])
    await expect(page.locator(`.cicons a[href="${h}"]`)).toHaveCount(1);
});

test('roadmap holds only future cards and no empty group, and Enablement and Writing have no placeholders', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#roadmap .grp')).toHaveText(['Next']);
  await expect(page.locator('#roadmap div.card.soon')).toHaveCount(3);
  await expect(page.locator('#enablement div.card.soon, #writing div.card.soon')).toHaveCount(0);
  await expect(page.locator('#writing a.card')).toHaveAttribute('href', '/writing/reminder-snooze/');
  expect(await page.locator('.why').count()).toBe(17);
});

test('Apps sits between Product and Writing, with its own icon and slideshow scene', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const ids = await page.locator('section[data-sec]').evaluateAll((s) => s.map((x) => x.id));
  expect(ids.indexOf('apps')).toBe(ids.indexOf('product') + 1);
  expect(ids.indexOf('writing')).toBe(ids.indexOf('apps') + 1);
  await expect(page.locator('#apps .nocards')).toBeVisible();
  await expect(page.locator('#dots i')).toHaveCount(7);
  await page.locator('#dots i').nth(4).click();
  await expect(page.locator('#stitle')).toHaveText('Apps');
  await expect(page.locator('#rail a[href="#apps"] svg rect')).toHaveCount(5);
});

test('each test automation card opens its own page in a new tab', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('#test-automation a[target="_blank"]');
  await expect(links).toHaveCount(4);
  const hrefs = await links.evaluateAll(a => a.map(x => x.href));
  expect(new Set(hrefs).size).toBe(4);
});
