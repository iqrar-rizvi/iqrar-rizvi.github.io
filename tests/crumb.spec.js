import { test, expect } from '@playwright/test';

// The back link on every sub-page is a dark pill with an arrow, right above the title.
const PAGES = [
  '/training/qa-automation-onboarding/',
  '/training/qa-automation-onboarding/full/',
  '/training/qa-automation-onboarding/quiz/',
  '/training/qa-automation-onboarding/materials/qa-automation-2-week-schedule/',
  '/training/git-workflow-guide/',
  '/training/jira-workflow-guide/',
  '/training/templates/',
  '/enablement/playbook/',
  '/enablement/release-to-kb/',
  '/product-management/organizing-ideas/',
  '/product-management/organizing-ideas/full/',
  '/writing/reminder-snooze/',
];

for (const scheme of ['light', 'dark']) {
  test(`every sub-page has a back pill just above its title (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 800 });
      for (const url of PAGES) {
        await page.goto(url);
        // CI's Linux fonts are wider than a developer machine's, so the link row can wrap there: test with the widest case.
        await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
        const pill = page.locator('article.prose .crumb a').first();
        await expect(pill, url).toContainText('←');
        const m = await page.evaluate(() => {
          const row = document.querySelector('article.prose .crumb');
          const a = row.querySelector('a');
          const h1 = document.querySelector('article.prose h1');
          const r = a.getBoundingClientRect(), t = h1.getBoundingClientRect(), s = getComputedStyle(a);
          const root = getComputedStyle(document.documentElement);
          return { height: Math.round(r.height), radius: parseFloat(s.borderTopLeftRadius), bg: s.backgroundColor, fg: s.color, gap: Math.round(t.top - row.getBoundingClientRect().bottom), above: r.bottom <= t.top, underline: s.textDecorationLine, primary: root.getPropertyValue('--primary').trim() };
        });
        expect(m.height, `${url} height`).toBe(38);
        expect(m.radius, `${url} round`).toBeGreaterThanOrEqual(19);
        expect(m.above, `${url} is above the title`).toBe(true);
        expect(m.gap, `${url} link row sits right above the title, not at the top of the page`).toBeLessThanOrEqual(24);
        expect(m.underline, `${url} no underline`).toBe('none');
        expect(m.bg, `${url} same colour as the Start Tour pill`).not.toBe('rgba(0, 0, 0, 0)');
        expect(m.bg).not.toBe(m.fg);
      }
    }
  });
}

test('the pill carries the same colours as Start Tour on the home page', async ({ page }) => {
  await page.goto('/');
  const tour = await page.locator('.titlebtn').first().evaluate((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color]; });
  await page.goto('/training/git-workflow-guide/');
  const pill = await page.locator('article.prose .crumb a').first().evaluate((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.color]; });
  expect(pill).toEqual(tour);
});

test('on every page with a top panel the pill sits inside the panel, above the title', async ({ page }) => {
  for (const url of ['/training/qa-automation-onboarding/', '/training/git-workflow-guide/', '/training/jira-workflow-guide/', '/enablement/playbook/', '/product-management/organizing-ideas/', '/writing/reminder-snooze/']) {
    await page.goto(url);
    await expect(page.locator('.hero .hero-text > .crumb + h1'), url).toHaveCount(1);
    await expect(page.locator('article.prose > .crumb'), url).toHaveCount(0);
  }
});
