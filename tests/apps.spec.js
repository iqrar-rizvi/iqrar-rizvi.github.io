import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The apps themselves live in the workbench repository. Here each one has a detail page and a card.
const APPS = [
  ['release-triage', 'Release Triage'],
  ['release-gate', 'Release Gate'],
  ['release-test-plan', 'Release Test Plan'],
  ['escalation-router', 'Escalation Router'],
  ['claim-finder', 'Repeated Claim Finder'],
  ['alert-enrichment', 'Alert Enrichment'],
  ['omitted-steps', 'Omitted-Step Finder'],
  ['delivery-metrics', 'AI Delivery Metrics'],
  ['form-template-linter', 'Form Template Linter'],
  ['test-evidence-pack', 'Test Evidence Pack'],
  ['image-icon-slot-audit', 'Image and Icon Slot Audit'],
  ['duration-balanced-shards', 'Duration-Balanced Shards'],
  ['tests-as-diagrams', 'Tests as Diagrams'],
  ['workflow-hygiene-check', 'Workflow Hygiene Check'],
  ['sort-option-comparison', 'Sort-Option Comparison'],
  ['shadow-mode-comparator', 'Shadow-Mode Comparator'],
];
const SECTIONS = ['The Problem', 'Who It Is For', 'How It Decides', 'How It Was Checked', 'Limits'];
// Release Gate says who it is for in the top panel, so it has no card for it.
const sectionsFor = (slug) => (slug === 'release-gate' || slug === 'release-test-plan' || slug === 'escalation-router' || slug === 'claim-finder' || slug === 'alert-enrichment' || slug === 'omitted-steps' || slug === 'delivery-metrics' || slug === 'form-template-linter' || slug === 'test-evidence-pack' || slug === 'image-icon-slot-audit' || slug === 'duration-balanced-shards' || slug === 'tests-as-diagrams' || slug === 'workflow-hygiene-check' || slug === 'sort-option-comparison' || slug === 'shadow-mode-comparator' ? SECTIONS.filter((s) => s !== 'Who It Is For') : SECTIONS);

test('the Workbench panel covers the suite and Release Gate is a tile in Operations, and each opens its detail page or the app', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#try h2')).toHaveText('Projects');
  await expect(page.locator('#try a.card b').first()).toContainText('Workbench');
  await expect(page.locator('#try a.card').first()).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/');
  const gate = page.locator('#operations a.card[href="/apps/release-gate/"]');
  await expect(gate).toHaveCount(1);
  await expect(gate.locator('b')).toContainText('Release Gate');
  await gate.click();
  await expect(page).toHaveURL(/\/apps\/release-gate\/$/);
});

for (const [slug, title] of APPS) {
  const url = `/apps/${slug}/`;
  test(`${url} has the top panel, the open button, every detail section and no sideways scroll at 390px`, async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is illustrative.');
    await expect(page.locator('.hero .hero-text > h1 + .lead + .crumb + .meta-strip')).toHaveCount(1);
    await expect(page.locator('.hero-art')).toHaveCount(0);
    await expect(page.locator('.hero .meta-strip dt')).toHaveText(['Audience', 'Output', 'Stack', 'Privacy']);
    await expect(page.locator('.hero .meta-strip .badge')).toHaveText('Local only');
    const open = page.getByRole('link', { name: /Open the App/ });
    await expect(open).toHaveAttribute('href', `https://iqrar-rizvi.github.io/workbench/#/${slug}`);
    await expect(open).toHaveAttribute('target', '_blank');
    await expect(open).toHaveAttribute('rel', /noopener/);
    await expect(open).toContainText('opens in a new tab');
    expect(await open.evaluate((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color, e.getBoundingClientRect().height >= 38])).toEqual(['rgb(180, 83, 47)', 'rgb(255, 255, 255)', true]);
    // The button is first in the row above the title (Release Gate adds a link to its package); the left list already shows the section.
    await expect(page.locator('.hero .crumb a')).toHaveCount(slug === 'release-gate' ? 2 : 1);
    const headings = await page.locator('article h2').allTextContents();
    expect(headings).toEqual(sectionsFor(slug));
    await expect(page.locator('main')).toHaveAttribute('data-sec', 'apps');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  for (const scheme of ['light', 'dark']) {
    test(`${url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('each detail page links to the page its app is based on, and that page exists', async ({ page, request }) => {
  const bases = { 'release-triage': '/enablement/release-to-kb/' };
  for (const [slug, href] of Object.entries(bases)) {
    await page.goto(`/apps/${slug}/`);
    await expect(page.locator(`article a[href="${href}"]`).first()).toBeVisible();
    expect((await request.get(href)).status(), href).toBe(200);
  }
});

test('each page an app is based on has a Try the App card that opens the detail page', async ({ page }) => {
  const from = { 'release-triage': '/enablement/release-to-kb/' };
  for (const [slug, url] of Object.entries(from)) {
    await page.goto(url);
    const card = page.locator('aside.ap-try');
    await expect(card).toHaveCount(1);
    await expect(card.locator('a')).toHaveAttribute('href', `/apps/${slug}/`);
  }
  await page.locator('aside.ap-try a').click();
  await expect(page).toHaveURL(/\/apps\/release-triage\/$/);
});

for (const scheme of ['light', 'dark']) {
  test(`the Try the App card has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('/enablement/release-to-kb/');
    const r = await new AxeBuilder({ page }).include('aside.ap-try').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)}`))).toEqual([]);
  });
}

test('Release Triage: the four pieces are a table, the top is text only, with no Replay or Pause', async ({ page, request }) => {
  await page.goto('/apps/release-triage/');
  const table = page.locator('article table').first();
  await expect(table.locator('th')).toHaveText(['Piece', 'Needed when', 'What to do', 'Skipped when']);
  await expect(table.locator('tbody tr')).toHaveCount(4);
  await expect(table.locator('tbody tr td:first-child')).toHaveText(['Release note', 'KB article update', 'Support macro', 'Training note']);
  // The same statement is not made twice: the privacy line is in the top panel only.
  const text = await page.locator('main').innerText();
  expect((text.match(/nothing is sent/gi) ?? []).length).toBe(1);
  // The top of the page is text only: no picture or recording of the real app.
  await expect(page.locator('.hero-art')).toHaveCount(0);
  await expect(page.locator('.hero video')).toHaveCount(0);
});

test('Release Gate: the top is text only, with no recording and no Replay or Pause', async ({ page }) => {
  await page.goto('/apps/release-gate/');
  await expect(page.locator('.hero-art')).toHaveCount(0);
  await expect(page.locator('.hero').getByRole('button')).toHaveCount(0);
});


test('the eight newest tool pages show their own run counts and the Workbench full-suite count, and the share bar adds up', async ({ page }) => {
  for (const [slug, own] of [['form-template-linter', 62], ['test-evidence-pack', 60], ['image-icon-slot-audit', 74], ['duration-balanced-shards', 56], ['tests-as-diagrams', 68], ['workflow-hygiene-check', 72], ['sort-option-comparison', 60], ['shadow-mode-comparator', 58]]) {
    await page.goto(`/apps/${slug}/`);
    await expect(page.locator('.proof .k-app b')).toHaveText(String(own));
    await expect(page.locator('.proof .k-all b')).toHaveText('1386');
    await expect(page.locator('.pf-total b')).toHaveText('1386');
    const keys = await page.locator('.fn-key li b').allTextContents();
    expect(Number(keys[0]) + Number(keys[1])).toBe(1386);
  }
});
