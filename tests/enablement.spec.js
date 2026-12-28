import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const GUIDES = [
  '/enablement/playbook/onboarding/30-day-ramp/',
  '/enablement/playbook/onboarding/customer-migration-playbook/',
  '/enablement/playbook/onboarding/discovery-call-guide/',
  '/enablement/playbook/release-notes/2026-10-reminder-snooze/',
  '/enablement/playbook/release-notes/2026-11-saved-filters/',
  '/enablement/playbook/troubleshooting/cannot-sign-in/',
  '/enablement/playbook/troubleshooting/reminders-not-arriving/',
  '/enablement/playbook/troubleshooting/web-troubleshooting-for-support/',
];
const LESSON = '/enablement/safe-import/';
const PAGES = ['/enablement/playbook/', '/enablement/playbook/changelog/', '/enablement/release-to-kb/', LESSON, ...GUIDES];

for (const url of PAGES) {
  test(`${url} has the note, one heading and no sideways scroll at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    if (GUIDES.includes(url) || url === LESSON || url.endsWith('/changelog/')) {
      // One compact row: the demo product and the drafting note are two of its pills, and no sentence is left at the top or foot.
      await expect(page.locator('.note, .fine')).toHaveCount(0);
      await expect(page.locator('.prose > .meta .pills')).toContainText('Demo: Tasklane');
      await expect(page.locator('.prose > .meta .pills')).toContainText('Drafted with Claude, reviewed by Iqrar');
    } else if (url.endsWith('/release-to-kb/') || url === '/enablement/playbook/') {
      // The note and the demo disclosure are two of the meta pills here.
      await expect(page.locator('.note')).toHaveCount(0);
      await expect(page.locator('.hero .pills')).toContainText('Demo: Tasklane');
      await expect(page.locator('.hero .pills')).toContainText('Drafted with Claude, reviewed by Iqrar');
    }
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
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(8);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])').first()).toContainText('Tasklane 4.');
});

test('Your First Safe Import is a practice lesson: linked from the migration playbook and the playbook page, with the At a Glance table and the repository guide, and not counted as a guide', async ({ page }) => {
  await page.goto('/enablement/playbook/onboarding/customer-migration-playbook/');
  await page.locator('main a[href="/enablement/safe-import/"]').click();
  await expect(page).toHaveURL(/\/enablement\/safe-import\/$/);
  await expect(page.locator('h1')).toHaveText('Your First Safe Import');
  await expect(page.locator('th[colspan="2"]')).toHaveText('At a Glance');
  await expect(page.locator('main a.ext[href$="/playbook/onboarding/safe-import/first-safe-import.md"]').first()).toHaveAttribute('target', '_blank');
  await expect(page.locator('main .proof')).toContainText('12');
  await expect(page.locator('main .proof')).toContainText('99');
  await page.goto('/enablement/playbook/');
  await expect(page.locator('main a[href="/enablement/safe-import/"]')).toHaveCount(1);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(8);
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
  await expect(blocks.nth(0)).toContainText('Missing in the pull request. Ask the author.');
  await expect(blocks.nth(1)).toContainText('## What To Tell Customers');
  await expect(blocks.nth(2)).toContainText('Review Checklist');
  expect(await page.locator('main').innerText()).not.toContain('{{file:');
});

test('each guide has a few words under its link, and the three parts say where their link goes', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  const notes = page.locator('main td small');
  await expect(notes).toHaveCount(8);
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

test('the workflow page scans fast: meta pills, a four-step strip, closed examples, and code that wraps', async ({ page }) => {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/enablement/release-to-kb/');
    await expect(page.locator('.hero .pills li')).toHaveText(['Demo: Tasklane', 'Trigger: customer-facing PR', 'Human gate: owner review', 'Drafted with Claude, reviewed by Iqrar']);
    await expect(page.locator('.kbflow li b')).toHaveText(['PR', 'Draft issue', 'Owner review', 'Guides updated']);
    await expect(page.getByRole('heading', { name: 'How It Works & Guardrails' })).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'What Happens' })).toHaveCount(0);
    // The template and the example are closed by default; the workflow file stays open and shows its two permissions.
    for (const d of await page.locator('details.ds-fold').all()) await expect(d).not.toHaveAttribute('open', '');
    await expect(page.locator('pre code.language-yaml')).toContainText('contents: read');
    await expect(page.locator('pre code.language-yaml')).toContainText('issues: write');
    await page.locator('details.ds-fold').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
    const spill = await page.locator('pre').evaluateAll((l) => l.map((p) => p.scrollWidth - p.clientWidth));
    expect(Math.max(...spill)).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('the X link in the header is the X logo, not a cross that looks like a close button', async ({ page }) => {
  await page.goto('/');
  const path = await page.locator('header.site a[href*="x.com"] path').getAttribute('d');
  expect(path).not.toBe('M4 4l16 16M20 4L4 20');
  expect(path.length).toBeGreaterThan(80);
  await expect(page.locator('header.site a[href*="x.com"]')).toHaveAttribute('aria-label', /^X /);
});

test('every playbook page has the same header, and the facts agree', async ({ page }) => {
  const seen = new Set();
  for (const url of PAGES) {
    await page.goto(url);
    const h = await page.evaluate(() => {
      const b = document.querySelector('header.site .brand'), cs = getComputedStyle(b);
      return JSON.stringify({ name: b.textContent, size: cs.fontSize, weight: cs.fontWeight, spacing: cs.letterSpacing, icons: [...document.querySelectorAll('header.site .ic > *')].map((e) => e.id || e.getAttribute('aria-label') || e.title) });
    });
    seen.add(h);
  }
  expect(seen.size).toBe(1);
  // Release 4.1 has one date, on its page and in the changelog.
  await page.goto('/enablement/playbook/release-notes/2026-10-reminder-snooze/');
  const day = (await page.locator('main').innerText()).match(/Released (\d{4}-\d\d-\d\d)/)[1];
  await page.goto('/enablement/playbook/changelog/');
  await expect(page.locator('main')).toContainText(day + ': Release 4.1');
  // One spelling: practice, never practise, on the playbook pages.
  for (const url of PAGES) { await page.goto(url); expect(await page.locator('main').innerText()).not.toMatch(/practis/i); }
});
