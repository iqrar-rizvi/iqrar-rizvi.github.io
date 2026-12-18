import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const GUIDES = [
  '/enablement/playbook/onboarding/30-day-ramp/',
  '/enablement/playbook/onboarding/discovery-call-guide/',
  '/enablement/playbook/release-notes/2026-10-reminder-snooze/',
  '/enablement/playbook/release-notes/2026-11-saved-filters/',
  '/enablement/playbook/troubleshooting/cannot-sign-in/',
  '/enablement/playbook/troubleshooting/reminders-not-arriving/',
];
const PAGES = ['/enablement/playbook/', '/enablement/playbook/changelog/', '/enablement/release-to-kb/', ...GUIDES];

for (const url of PAGES) {
  test(`${url} has the note, one heading and no sideways scroll at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    if (GUIDES.includes(url)) {
      await expect(page.locator('.note')).toHaveText('Drafted with Claude and reviewed by me.');
      await expect(page.locator('.fine')).toHaveText('Tasklane is an imaginary product.');
    } else await expect(page.locator('.note')).toHaveText('Drafted with Claude and reviewed by me. Tasklane is an imaginary product.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#enablement');
  });
  for (const scheme of ['light', 'dark']) {
    test(`${url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('Enablement cards open the playbook, the workflow page and the live simulator', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#enablement a.card[href="/enablement/playbook/"]')).toHaveCount(1);
  await expect(page.locator('#enablement a.card[href="/enablement/release-to-kb/"]')).toHaveCount(1);
  await expect(page.locator('#enablement a.card[href="https://rizvihiqrar.github.io/success-enablement-playbook/"]')).toHaveCount(1);
});

test('the playbook page lists every guide with owner, review date and version', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  for (const g of GUIDES) await expect(page.locator(`main a[href="${g}"]`)).toHaveCount(1);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(6);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])').first()).toContainText('Tasklane 4.');
});

test('guide pages show their details, link to other guides on this site, and link to the source', async ({ page }) => {
  await page.goto('/enablement/playbook/onboarding/30-day-ramp/');
  await expect(page.locator('.meta')).toContainText('Owner: Iqrar Rizvi');
  await expect(page.locator('.meta')).toContainText('Applies to: Tasklane 4.2');
  await expect(page.locator('main a[href="/enablement/playbook/troubleshooting/reminders-not-arriving/"]').first()).toBeVisible();
  await expect(page.locator('.meta a.ext')).toHaveAttribute('href', /github\.com\/rizvihiqrar\/success-enablement-playbook\/blob\/main\/playbook\/onboarding\/30-day-ramp\.md$/);
  expect(await page.locator('input[type="checkbox"]').count()).toBe(0);
  await page.locator('main a[href="/enablement/playbook/troubleshooting/reminders-not-arriving/"]').first().click();
  await expect(page).toHaveURL(/reminders-not-arriving\/$/);
});

test('the workflow page shows the real workflow file and an example issue', async ({ page }) => {
  await page.goto('/enablement/release-to-kb/');
  await expect(page.locator('pre code.language-yaml')).toContainText('name: Release To Knowledge Base');
  await expect(page.locator('pre code.language-yaml')).toContainText("contains(github.event.pull_request.labels.*.name, 'customer-facing')");
  const blocks = page.locator('pre code.language-markdown');
  await expect(blocks).toHaveCount(3);
  await expect(blocks.nth(0)).toContainText('## What To Tell Customers');
  await expect(blocks.nth(1)).toContainText('Missing in the pull request. Ask the author.');
  await expect(blocks.nth(2)).toContainText('Review Checklist');
  expect(await page.locator('main').innerText()).not.toContain('{{file:');
});

test('each guide has a few words under its link, and the three parts say where their link goes', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  const notes = page.locator('main td small');
  await expect(notes).toHaveCount(6);
  for (const t of await notes.allInnerTexts()) expect(t.length).toBeGreaterThan(10);
  for (const name of ['Jump to the guides', 'See the workflow', 'Open the simulator']) {
    await expect(page.getByRole('link', { name })).toHaveCount(1);
  }
});

test('a guide has a breadcrumb, opens its source in a new tab from the top line, and ends with a previous and next strip', async ({ page }) => {
  await page.goto('/enablement/playbook/troubleshooting/reminders-not-arriving/');
  await expect(page.locator('.crumb a')).toHaveText(['Enablement', 'Playbook']);
  const top = page.locator('.meta a.ext');
  await expect(top).toHaveAttribute('target', '_blank');
  await expect(top).toHaveAttribute('rel', /noopener/);
  await expect(top).toContainText('View source');
  await expect(page.locator('.source')).toHaveCount(0);
  const strip = page.locator('.pager a');
  await expect(strip).toHaveText([/Previous: One Change, Three Readers/, /Source: GitHub Markdown/, /Next: Release to Knowledge Base/]);
  await expect(strip.nth(1)).toHaveAttribute('target', '_blank');
  await expect(strip.nth(1)).toHaveAttribute('rel', /noopener/);
  await strip.first().click();
  await expect(page).toHaveURL(/\/writing\/reminder-snooze\/$/);
});

test('the guides step through in playbook order, and the first and last have one neighbour', async ({ page }) => {
  await page.goto('/enablement/playbook/onboarding/30-day-ramp/');
  const first = await page.locator('.pager a').allTextContents();
  expect(first.some((t) => /Previous/.test(t))).toBe(false);
  expect(first.some((t) => /Next: /.test(t))).toBe(true);
  await page.locator('.pager .next').click();
  await expect(page.locator('.pager .prev')).toContainText('30-Day Ramp');
});
