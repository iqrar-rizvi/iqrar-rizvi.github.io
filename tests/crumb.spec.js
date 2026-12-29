import { test, expect } from '@playwright/test';

// The left list already shows which section a page belongs to, so a page one level down has no back pill.
// A page two levels down has a plain text trail: its section, then the page above it. The apps keep only their Open the App button.
const ONE_LEVEL = [
  '/training/qa-automation-onboarding/',
  '/training/git-workflow-guide/',
  '/training/jira-workflow-guide/',
  '/training/templates/',
  '/enablement/playbook/',
  '/enablement/release-to-kb/',
  '/product-management/organizing-ideas/',
  '/writing/reminder-snooze/',
];
const COURSE = ['Training', 'QA Automation Onboarding'];
const TWO_LEVELS = [
  ['/training/qa-automation-onboarding/full/', COURSE],
  ['/training/qa-automation-onboarding/quiz/', COURSE],
  ['/training/qa-automation-onboarding/materials/qa-automation-2-week-schedule/', COURSE],
  ['/training/git-workflow-guide/quiz/', ['Training', 'Git for New Testers']],
  ['/product-management/organizing-ideas/full/', ['Operations', 'Organizing Ideas']],
  ['/enablement/playbook/changelog/', ['Enablement', 'Playbook']],
];

test('a page one level down has no back pill above its title', async ({ page }) => {
  for (const url of ONE_LEVEL) {
    await page.goto(url);
    await expect(page.locator('article.prose .crumb'), url).toHaveCount(0);
    await expect(page.locator('article.prose h1'), url).toHaveCount(1);
  }
});

for (const scheme of ['light', 'dark']) {
  test(`a page two levels down has a Section / Parent page trail (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 800 });
      for (const [url, trail] of TWO_LEVELS) {
        await page.goto(url);
        await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
        const links = page.locator('article.prose .crumb a');
        await expect(links, url).toHaveText(trail);
        await expect(page.locator('article.prose .crumb'), url).not.toContainText('←');
        const m = await links.last().evaluate((a) => {
          const h1 = document.querySelector('article.prose h1');
          const row = a.closest('.crumb');
          const r = a.getBoundingClientRect(), s = getComputedStyle(a);
          return { height: Math.round(r.height), radius: parseFloat(s.borderTopLeftRadius), bg: s.backgroundColor, fg: s.color, above: r.bottom <= h1.getBoundingClientRect().top, gap: Math.round(h1.getBoundingClientRect().top - row.getBoundingClientRect().bottom), underline: s.textDecorationLine };
        });
        expect(m.height, `${url} is a line of text, not a pill`).toBeLessThan(30);
        expect(m.radius, `${url} has no round shape`).toBe(0);
        expect(m.above, `${url} is above the title`).toBe(true);
        expect(m.gap, `${url} sits right above the title`).toBeLessThanOrEqual(24);
        expect(m.underline, `${url} no underline`).toBe('none');
        expect(m.bg, url).toBe('rgba(0, 0, 0, 0)');
      }
    }
  });
}

test('the page content has room above it, not tight to the header', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const url of [...ONE_LEVEL, ...TWO_LEVELS.map((t) => t[0])]) {
      await page.goto(url);
      const [top, header] = await page.evaluate(() => [document.querySelector('article.prose').getBoundingClientRect().top + window.scrollY, document.querySelector('header.site').getBoundingClientRect().bottom]);
      expect(top - header, `${url} at ${width}`).toBeGreaterThanOrEqual(width > 700 ? 28 : 16);
    }
  }
});

test('on every page with a top panel the title is the first thing in the panel text', async ({ page }) => {
  for (const url of ['/training/qa-automation-onboarding/', '/training/git-workflow-guide/', '/training/jira-workflow-guide/', '/enablement/playbook/', '/product-management/organizing-ideas/', '/writing/reminder-snooze/']) {
    await page.goto(url);
    await expect(page.locator('.hero .hero-text > h1:first-child'), url).toHaveCount(1);
    await expect(page.locator('article.prose > .crumb'), url).toHaveCount(0);
  }
});

test('an app page puts the title first and the Open the App button under the one-line subtitle, with no back pill beside it', async ({ page }) => {
  for (const slug of ['release-triage', 'release-gate']) {
    await page.goto(`/apps/${slug}/`);
    await expect(page.locator('.hero .hero-text > h1:first-child + .lead + .crumb a.ap-btn:first-child')).toHaveCount(1);
    await expect(page.locator('.hero .hero-text > .crumb a'), 'no back pill, only the app button and the package link').toHaveCount(slug === 'release-gate' ? 2 : 1);
    await expect(page.locator('.hero .hero-text > .crumb a.ap-btn:first-child')).toBeVisible();
  }
});
