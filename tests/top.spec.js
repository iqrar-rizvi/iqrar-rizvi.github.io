import { test, expect } from '@playwright/test';

const toBottom = (page) => page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
// The page hears about a scroll on its next frame, so a check made sooner proves nothing.
const drawn = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const button = (page) => page.getByRole('button', { name: 'Back to top' });
const PAGES = ['/', '/training/git-workflow-guide/', '/enablement/playbook/'];

for (const url of PAGES) {
  for (const [name, size] of [['wide', { width: 1440, height: 800 }], ['phone', { width: 390, height: 700 }]]) {
    test(`${url} shows the top button only at the bottom, above the footer (${name})`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(url);
      await expect(button(page)).toBeHidden();
      await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }));
      await drawn(page);
      await expect(button(page)).toBeHidden();
      await toBottom(page);
      await expect(button(page)).toBeVisible();
      await expect(button(page)).toHaveCSS('opacity', '1');
      const b = await button(page).boundingBox();
      const f = await page.locator('footer').boundingBox();
      expect(b.y + b.height).toBeLessThanOrEqual(f.y);
      expect(b.x + b.width).toBeLessThanOrEqual(size.width);
      const last = await page.locator('footer span').last().boundingBox();
      const edge = await page.locator('footer').evaluate((n) => n.getBoundingClientRect().right - parseFloat(getComputedStyle(n).paddingRight));
      expect(Math.abs(b.x + b.width - edge)).toBeLessThanOrEqual(1);
      if (name === 'wide') expect(Math.abs(b.x + b.width - (last.x + last.width))).toBeLessThanOrEqual(1);
      await button(page).click();
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(button(page)).toBeHidden();
      await expect(page.locator('#main')).toBeFocused();
    });
  }
}

test('the top button works from the keyboard and jumps for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await toBottom(page);
  await button(page).focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('the top button leaves when the page grows under it', async ({ page }) => {
  await page.goto('/');
  await toBottom(page);
  await expect(button(page)).toBeVisible();
  await page.evaluate(() => document.getElementById('contact').insertAdjacentHTML('beforeend', '<div style="height:300px"></div>'));
  await expect(button(page)).toBeHidden();
});

test('a page too short to scroll has no top button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 6000 });
  await page.goto('/writing/reminder-snooze/');
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  await expect(button(page)).toBeHidden();
});
