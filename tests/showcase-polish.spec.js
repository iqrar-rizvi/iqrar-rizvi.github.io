// The Data Analysis Portfolio tile, the Training companion, the clearer mockups and the Workbench label (added 2026-12-29).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const CI = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
const card = (page, title) => page.locator('a.card', { has: page.locator('b', { hasText: title }) }).first();

test('the Data Analysis Portfolio tile opens the repo in a new tab and marks each project as made up, generated or public', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'Data Analysis Portfolio');
  await expect(c).toHaveAttribute('href', 'https://github.com/rizvihiqrar/data-analysis-portfolio');
  await expect(c).toHaveAttribute('target', '_blank');
  const svg = c.locator('svg');
  await expect(svg.locator('g.pill text', { hasText: 'Made up' })).toHaveCount(3);
  await expect(svg.locator('g.pill text', { hasText: 'Generated' })).toHaveCount(1);
  await expect(svg.locator('g.pill text', { hasText: 'Public' })).toHaveCount(3);
  await expect(svg.locator('text', { hasText: '63 tests' })).not.toHaveCount(0);
  // The retention project's figure is being changed, so the tile quotes none for it.
  await expect(svg.locator('text', { hasText: '19.9' })).toHaveCount(0);
});

test('the AI Product Plan is linked from the Organizing Ideas page', async ({ page }) => {
  await page.goto('/product-management/organizing-ideas/');
  await expect(page.locator('a[href="https://github.com/rizvihiqrar/product-portfolio/tree/main/ai-pm-plan"]')).toHaveCount(1);
});

test('the last row of Operations and of Training ends on a pair, not a single tile', async ({ page }) => {
  for (const width of [1440, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const id of ['operations', 'training']) {
      const boxes = await page.locator(`#${id} .cards > .card`).evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(boxes.length % 2, `${id} at ${width}px has an even number of tiles`).toBe(0);
      expect(boxes.at(-1) - boxes.at(-2), `${id} last two tiles share a row`).toBeLessThanOrEqual(1);
    }
  }
  await expect(page.locator('#training .card.path li')).toHaveCount(3);
});

test('AP Controls labels its three bars, Rollout Gate fades the stages it never reached, Organizing Ideas says it is a planning tracker', async ({ page }) => {
  await page.goto('/');
  const ap = card(page, 'AP Controls').locator('svg');
  for (const w of ['20 matched', '2 partial', '7 exceptions', 'Read only']) await expect(ap.locator('text', { hasText: w }), w).toHaveCount(1);
  const rg = card(page, 'Rollout Gate').locator('svg');
  await expect(rg.locator('g[opacity]')).toHaveCount(2);
  await expect(rg.locator('text', { hasText: 'Not reached' })).toHaveCount(2);
  const ideas = card(page, 'Organizing Ideas').locator('svg');
  await expect(ideas.locator('text', { hasText: /^Planning tracker/ })).toHaveCount(1);
  await expect(page.locator('a.card[href="/product-management/organizing-ideas/"] svg text', { hasText: 'of ' })).not.toHaveCount(0);
});

test('the Automation Platform tile ties its footer to the package count, and the playbook rows differ', async ({ page }) => {
  await page.goto('/');
  const ap = card(page, 'Automation Platform').locator('svg');
  await expect(ap.locator('text', { hasText: 'Same run on every push' })).toHaveCount(1);
  await expect(ap.locator('text', { hasText: `${CI.packages} packages in CI` })).toHaveCount(1);
  expect(CI.packages).toBe(CI.platformPackages);
  const rows = await card(page, 'Success Enablement Playbook').locator('svg text').allTextContents();
  expect(rows.filter((t) => /^[A-Z][a-z]+( [a-z]+)*$/.test(t) && ['Onboarding', 'Troubleshooting', 'Release notes'].includes(t)).length).toBeGreaterThanOrEqual(2);
  expect(rows).toContain('I. Rizvi');
});

test('the Workbench picture says 9 tools, and the Release row keeps a gap above Support', async ({ page, request }) => {
  for (const f of ['light', 'dark']) {
    const svg = await (await request.get(`/assets/tiles/workbench-${f}.svg`)).text();
    expect(svg).toContain('TOOLS (9)');
    expect(svg).toContain('+ 5 more');
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const cats = await page.locator('.try .cat').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()));
  expect(cats[1].top - cats[0].bottom).toBeGreaterThanOrEqual(16);
  expect(await page.locator('.try .cat dd').first().evaluate((e) => parseFloat(getComputedStyle(e).rowGap))).toBeGreaterThanOrEqual(8);
});

const DETAIL = ['/apps/release-test-plan/', '/apps/escalation-router/', '/apps/alert-enrichment/', '/apps/delivery-metrics/', '/operations/upload-audit/'];

test('the five Workbench detail pages put the title first, then one line, then the buttons, then a two-row facts strip', async ({ page }) => {
  for (const url of DETAIL) {
    await page.goto(url);
    await expect(page.locator('.hero-text > h1:first-child + .lead + .crumb + .meta-strip'), url).toHaveCount(1);
    await expect(page.locator('.meta-strip dt'), url).toHaveText(['Audience', 'Output', 'Stack', 'Privacy']);
    await expect(page.locator('.meta-strip .badge'), url).toHaveText('Local only');
    const tops = await page.locator('.meta-strip > div').evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(tops[0] === tops[1] && tops[2] === tops[3] && tops[2] > tops[0], `${url} facts sit in two rows`).toBe(true);
    await expect(page.locator('details summary .count'), url).toHaveCount(1);
  }
});

for (const width of [1440, 1280, 390]) {
  test(`proof tiles on every detail page are level and leave no orphan row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const url of DETAIL) {
      await page.goto(url);
      const r = await page.locator('ul.proof li').evaluateAll((l) => l.map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.left), Math.round(b.width), Math.round(b.height)]; }));
      const rows = [...new Set(r.map((x) => x[0]))];
      for (const top of rows) { const row = r.filter((x) => x[0] === top); expect(new Set(row.map((x) => x[3])).size, `${url} tiles in a row share a height`).toBe(1); }
      const last = r.filter((x) => x[0] === rows.at(-1));
      if (rows.length > 1) expect(last.length > 1 || last[0][2] > r[0][2] * 1.5, `${url} at ${width}px: no single tile alone on the last row`).toBe(true);
      expect(Math.min(...r.map((x) => x[3])), `${url} tile height`).toBeGreaterThanOrEqual(76);
    }
  });
}

test('Upload Audit: How It Was Checked appears once, the table is fully inside its card, and the Limits do not repeat themselves', async ({ page }) => {
  await page.goto('/operations/upload-audit/');
  await expect(page.getByRole('heading', { name: 'How It Was Checked' })).toHaveCount(1);
  await expect(page.locator('ul.proof')).toHaveCount(1);
  const [wrap, last] = await Promise.all([page.locator('.tablewrap').first().boundingBox(), page.locator('.tablewrap tbody tr').last().boundingBox()]);
  expect(last.y + last.height).toBeLessThanOrEqual(wrap.y + wrap.height + 1);
  const text = await page.locator('section[aria-labelledby="limits"] details').textContent();
  expect(text).not.toContain('All names, parts and amounts are invented');
  await expect(page.locator('section.card-sec[aria-labelledby="limits"]')).toContainText('invented data');
  for (const w of ['Upload Gaps', 'Late Entries', 'Duplicate Lines', 'Cost Drift', 'Closed Order Charges', 'memory']) expect(text).toContain(w);
  await expect(page.locator('li:has-text("readOnly: false") code')).toHaveText('readOnly: false');
  await expect(page.locator('.meta-strip')).toContainText('read only');
});
