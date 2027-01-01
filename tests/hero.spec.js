import { test, expect } from '@playwright/test';
import { HEROES } from '../src/heroes.mjs';

// Named here so that losing a panel fails, not just loses its tests.
test('these pages have a top panel', () => {
  expect(Object.keys(HEROES)).toEqual([
    '/apps/release-triage/', '/apps/release-gate/', '/apps/release-test-plan/', '/apps/escalation-router/', '/apps/claim-finder/', '/apps/alert-enrichment/', '/apps/omitted-steps/', '/apps/delivery-metrics/', '/apps/form-template-linter/', '/apps/test-evidence-pack/', '/apps/image-icon-slot-audit/', '/apps/duration-balanced-shards/', '/apps/tests-as-diagrams/', '/apps/workflow-hygiene-check/', '/apps/sort-option-comparison/', '/apps/shadow-mode-comparator/',
    '/training/qa-automation-onboarding/',
    '/training/git-workflow-guide/',
    '/training/jira-workflow-guide/',
    '/enablement/playbook/',
    '/enablement/release-to-kb/',
    '/product-management/organizing-ideas/',
    '/product-management/testing-decisions/',
    '/product-management/triaging-tickets/',
    '/product-management/changes-to-release-notes/',
    '/writing/reminder-snooze/',
  ]);
});

const COURSES = Object.keys(HEROES).filter((u) => u.startsWith('/training/'));
for (const [url, hero] of Object.entries(HEROES)) {
  test(`${url} opens with text only: the title, one line, the facts and the note, and no picture of the page`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.hero .lead')).toHaveText(hero.line);
    await expect(page.locator('.hero-art, .hero video, .hero img, .hero .replay')).toHaveCount(0);
    const text = await page.locator('.hero-text').boundingBox();
    expect(text.width).toBeGreaterThan(400);
  });

  test(`${url} fits a phone with no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

for (const url of COURSES) {
  test(`${url} puts At a Glance under the panel, heading the whole table`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('.tablewrap th[colspan="2"]')).toHaveText(['At a Glance']);
    await expect(page.locator('.tablewrap th[colspan="2"]')).toHaveAttribute('colspan', '2');
  });
}

// The facts are typed into the panel, so they must stay equal to the table under it.
for (const url of Object.keys(HEROES).filter((u) => u.startsWith('/product-management/'))) {
  test(`${url} shows facts that match At a Glance, with no second copy of the illustration`, async ({ page }) => {
    await page.goto(url);
    const rows = await page.locator('.tablewrap:has(th[colspan="2"]) tbody tr').evaluateAll((r) => r.map((tr) => [...tr.cells].map((c) => c.textContent.trim()).join(': ')));
    for (const fact of HEROES[url].facts) expect(rows).toContain(fact);
    await expect(page.locator('.tablewrap th[colspan="2"]')).toHaveAttribute('colspan', '2');
    await expect(page.locator('img.hero-img:visible')).toHaveCount(0);
  });

  test(`${url}full/ stays a plain reading page`, async ({ page }) => {
    await page.goto(`${url}full/`);
    await expect(page.locator('.hero')).toHaveCount(0);
  });
}

test('the top panels do not take their padding from the home page', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  await expect(page.locator('.hero')).toHaveCSS('padding-top', '0px');
});

test('every tile on the home page is a drawing with the same shape, and the Workbench picture is there', async ({ request, page }) => {
  await page.goto('/');
  const shapes = await page.locator('a.card .shot.thumb').evaluateAll((l) => l.map((e) => Math.round((e.getBoundingClientRect().width / e.getBoundingClientRect().height) * 100)));
  expect(shapes.length).toBe(40);
  expect(new Set(shapes).size).toBe(1);
  for (const src of ['/assets/tiles/workbench-light.svg', '/assets/tiles/workbench-dark.svg']) {
    const r = await request.get(src);
    expect(r.status(), src).toBe(200);
    expect((await r.body()).length, src).toBeGreaterThan(2_000);
  }
});

// A narrower panel than the page pushed the last word of a short line down on its own.
test('the top panel is as wide as the page column, so its line does not wrap early', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const url of ['/product-management/changes-to-release-notes/', '/enablement/release-to-kb/']) {
    await page.goto(url);
    const panel = await page.locator('.hero-text').boundingBox();
    const column = await page.locator('main .inner').boundingBox();
    expect(column.width - panel.width).toBeLessThan(2);
  }
});
