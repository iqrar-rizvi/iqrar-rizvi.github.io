import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = '/writing/reminder-snooze/';

test('the writing sample shows the three readers, the note and no sideways scroll at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(URL);
  await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.hero .meta')).toHaveText('Tasklane · Reminder Snooze · Release 4.1 · Drafted with Claude, reviewed by me.');
  await expect(page.locator('.fine')).toHaveText('Tasklane is an imaginary product.');
  await expect(page.locator('h2')).toHaveText(['The Raw Note', 'For the Customer Help Article', 'For the Support Agent Quick Reference', 'For the Manager Summary', 'What Changed Between Versions']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const scheme of ['light', 'dark']) {
  test(`the writing sample has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(URL);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}

test('the One Change, Three Readers tile opens the sample, which links to the troubleshooting guide', async ({ page }) => {
  await page.goto('/');
  await page.locator('#enablement a.card', { hasText: 'One Change, Three Readers' }).click();
  await expect(page).toHaveURL(/\/writing\/reminder-snooze\/$/);
  await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#enablement');
  await page.getByRole('link', { name: 'Reminders Not Arriving' }).click();
  await expect(page.locator('h1')).toHaveText('Reminders Not Arriving');
});
