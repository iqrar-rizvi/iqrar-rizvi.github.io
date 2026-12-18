import { test, expect } from '@playwright/test';

// Text, lists, tables, drawers and code boxes on a content page all run the full width of the article,
// so a paragraph never stops short of the table under it.
const PAGES = [
  '/training/qa-automation-onboarding/',
  '/training/qa-automation-onboarding/full/',
  '/training/qa-automation-onboarding/lesson-plan/',
  '/training/qa-automation-onboarding/quiz/',
  '/training/git-workflow-guide/',
  '/training/jira-workflow-guide/',
  '/training/templates/',
  '/enablement/playbook/',
  '/enablement/release-to-kb/',
  '/product-management/organizing-ideas/',
  '/product-management/organizing-ideas/full/',
  '/writing/reminder-snooze/',
];

for (const width of [1280, 1920]) {
  test(`one text width on every content page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const short = [];
    for (const url of PAGES) {
      await page.goto(url);
      const found = await page.evaluate(() => {
        const art = document.querySelector('article.prose');
        // The content area the article sits in, not the article itself: a narrow article would pass any test of its own width.
        const box = art.parentElement, cs = getComputedStyle(box);
        const full = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const kinds = ':scope > p:not(.crumb):not(.note), :scope > ul, :scope > ol, :scope > .tablewrap, :scope > table, :scope > .ds-folds, :scope > .card-sec, :scope > .lesson, :scope > .ds-trainer, :scope > pre';
        return { full, narrow: [...art.querySelectorAll(kinds)].map((e) => [e.tagName + '.' + e.className, Math.round(e.getBoundingClientRect().width)]).filter(([, w]) => w < full - 2), count: art.querySelectorAll(kinds).length };
      });
      expect(found.count, `${url} has content to measure`).toBeGreaterThan(0);
      for (const [what, w] of found.narrow) short.push(`${url} ${what} is ${w}px of ${Math.round(found.full)}px`);
    }
    expect(short).toEqual([]);
  });
}
