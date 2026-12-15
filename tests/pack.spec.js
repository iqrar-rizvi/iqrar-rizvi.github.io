import { test, expect } from '@playwright/test';
import { blurbOf } from '../src/training.mjs';

const COURSES = {
  'qa-automation-onboarding': { groups: ['Learn', 'Check', 'Reference'], cards: 9 },
  'git-workflow-guide': { groups: ['Learn', 'Check'], cards: 2 },
  'jira-workflow-guide': { groups: ['Learn', 'Check'], cards: 2 },
};

for (const [course, want] of Object.entries(COURSES)) {
  test(`${course}: the course page lists its pages as grouped cards`, async ({ page }) => {
    await page.goto(`/training/${course}/`);
    const pk = page.locator('#in-this-course + .pk');
    await expect(pk.locator('h3')).toHaveText(want.groups);
    await expect(pk.locator('.pk-card')).toHaveCount(want.cards);
    await expect(page.locator('#in-this-course ~ ul')).toHaveCount(0);
    // Every card but a handout says what the page holds.
    for (const card of await pk.locator('.pk-card').all()) {
      const handout = (await card.locator('em').count()) > 0;
      if (!handout) await expect(card.locator('span')).not.toBeEmpty();
      await expect(card.locator('i')).toHaveText('→');
    }
  });

  test(`${course}: every card opens a page, and a sub page lists the others but not itself`, async ({ page }) => {
    await page.goto(`/training/${course}/`);
    const hrefs = await page.locator('#in-this-course + .pk .pk-card').evaluateAll((a) => a.map((x) => x.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) {
      const res = await page.goto(href);
      expect(res.status(), href).toBe(200);
      const more = page.locator('#more-in-this-course + .pk .pk-card');
      await expect(more).toHaveCount(hrefs.length - 1);
      expect(await more.evaluateAll((a) => a.map((x) => x.getAttribute('href')))).not.toContain(href);
    }
  });
}

test('the cards sit three across on a wide screen and one across on a phone, without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/training/qa-automation-onboarding/');
  const tops = await page.locator('#in-this-course + .pk .pk-grid').first().locator('.pk-card').evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.reload();
  const tops2 = await page.locator('#in-this-course + .pk .pk-grid').first().locator('.pk-card').evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().top)));
  expect(new Set(tops2).size).toBe(tops2.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a page without a blurb comment stops the build', () => {
  expect(blurbOf('# T\n<!-- site:blurb: One line. -->\n', 'x')).toBe('One line.');
  expect(() => blurbOf('# T\n', 'x')).toThrow(/site:blurb/);
});

const STUDIES = { 'organizing-ideas': ['01-prioritizing', 'organizing-ideas'], 'testing-decisions': ['02-testing', 'testing-decisions'], 'triaging-tickets': ['03-rejected-ticket-triage', 'triaging-tickets'], 'changes-to-release-notes': ['08-release-notes-to-a-change-brief', 'release-notes-brief'] };

for (const [slug, [svg, real]] of Object.entries(STUDIES)) {
  test(`${slug}: the top panel plays the real page, once, and the main page card plays the real page`, async ({ page }) => {
    await page.goto(`/product-management/${slug}/`);
    // The top panel plays a recording of the real page (in the theme's own light or dark file), not the old illustration.
    await expect(page.locator(`.hero .hero-art video.hero-big:visible`)).toHaveAttribute('poster', `/assets/real/${real}-light.png`);
    await expect(page.locator('.hero-art .thumb, .hero-art img')).toHaveCount(0);
    await expect(page.locator('img.hero-img')).toHaveCount(0);
    await expect(page.locator('.hero-art video.hero-big:visible')).toHaveAttribute('aria-label', /.{40,}/);
    // The full version keeps its own copy of the picture.
    await page.goto(`/product-management/${slug}/full/`);
    await expect(page.locator('img.hero-img')).toHaveCount(1);
    await page.goto('/');
    await expect(page.locator(`#product a.card[href="/product-management/${slug}/"] .thumb.big video[poster="/assets/real/${real}-light.png"]`)).toHaveCount(1);
  });
}

test('tables have rounded corners and row lines only, no lines between columns', async ({ page }) => {
  await page.goto('/training/qa-automation-onboarding/');
  const t = page.locator('.prose table').first();
  const s = await t.evaluate((el) => {
    const c = getComputedStyle(el), td = getComputedStyle(el.querySelector('td'));
    return { radius: parseFloat(c.borderTopLeftRadius), left: td.borderLeftWidth, bottom: td.borderBottomWidth };
  });
  expect(s.radius).toBeGreaterThanOrEqual(12);
  expect(s.left).toBe('0px');
  expect(parseFloat(s.bottom)).toBeGreaterThan(0.5);
});
