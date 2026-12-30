import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import crypto from 'node:crypto';

// Each Operations page: its tile, its page and the numbers that must match the platform package's own docs, and its checked-in sample.
const PAGES = [
  { title: 'Upload Audit', url: '/operations/upload-audit/', pkg: 'upload-audit', sampleLabel: /Open The Sample Dashboard/, sample: '/assets/upload-audit/sample-dashboard.html', proof: ['507', '20 of 20', '43 of 45'], rows: 7 },
  { title: 'Rollout Gate', url: '/operations/rollout-gate/', pkg: 'rollout-gate', sampleLabel: /Open The Sample Report/, sample: '/assets/rollout-gate/sample-report.html', proof: ['494', '6 of 6', '70', '21'], rows: 6 },
  { title: 'AP Controls', url: '/operations/ap-controls/', pkg: 'ap-controls', sampleLabel: /Open The Sample Report/, sample: '/assets/ap-controls/sample-report.html', proof: ['577', '16 of 16', '4 of 4', '50 of 50'], rows: 17 },
  { title: 'Schema Docs', url: '/operations/schema-docs/', pkg: 'schema-docs', sampleLabel: /Open The Sample Report/, sample: '/assets/schema-docs/sample-dictionary.html', proof: ['716', '16 of 16', '7 of 7', '58'], rows: 7 },
];

for (const p of PAGES) {
  test(`${p.title} has a tile in Operations that opens its page`, async ({ page }) => {
    await page.goto('/');
    const card = page.locator(`#operations a.card[href="${p.url}"]`);
    await expect(card).toHaveCount(1);
    await expect(card.locator('b')).toContainText(p.title);
    await card.click();
    await expect(page).toHaveURL(new RegExp(`${p.url}$`));
  });

  test(`${p.title}: the page has its four sections, the numbers that match the package, and two buttons that open in a new tab`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(p.url);
    await expect(page.locator('h1')).toHaveText(p.title);
    await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is illustrative.');
    expect(await page.locator('article h2').allTextContents()).toEqual(['The Problem', 'How It Decides', 'How It Was Checked', 'Limits']);
    await expect(page.locator('main')).toHaveAttribute('data-sec', 'operations');
    await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#operations');
    const sample = page.getByRole('link', { name: p.sampleLabel });
    await expect(sample).toHaveAttribute('href', p.sample);
    await expect(sample).toHaveAttribute('target', '_blank');
    await expect(sample).toHaveAttribute('rel', /noopener/);
    await expect(sample).toContainText('opens in a new tab');
    const repo = page.getByRole('link', { name: /View Package And Proofs/ });
    await expect(repo).toHaveAttribute('href', new RegExp(`qa-automation-platform/tree/main/packages/${p.pkg}$`));
    await expect(repo).toHaveAttribute('target', '_blank');
    for (const n of p.proof) await expect(page.locator('.proof')).toContainText(n);
    await expect(page.locator('main tbody tr')).toHaveCount(p.rows);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  for (const scheme of ['light', 'dark']) {
    test(`${p.url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(p.url);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('the sample dashboard is the package file: one self-contained page with 8 queries and 20 problems, and no web address', async ({ request }) => {
  const r = await request.get('/assets/upload-audit/sample-dashboard.html');
  expect(r.status()).toBe(200);
  const html = await r.text();
  expect(html).toContain('20 problems flagged in 6 of 6 checks.');
  expect(html).not.toMatch(/https?:\/\//);
  expect(html).not.toMatch(/<(link|img|iframe)\b|<script[^>]*\ssrc=/i);
  expect(fs.statSync(new URL('../assets/upload-audit/sample-dashboard.html', import.meta.url)).size).toBeLessThan(80 * 1024); // 40 KB before the shared look; about 69 KB with the KPI chips, collapsible cards, diagram, filter and Missing Docs list (about 9 KB of CSS) and the heatmap
});

// The Upload Audit sample follows the look of the CI dashboard (header band, summary tiles, pills, rounded tables) in this site's palette.
const UA = '/assets/upload-audit/sample-dashboard.html';

test('the Upload Audit sample has the dashboard look: top bar, Watch banner, five stat cards, Needs Attention chips, chart and bars side by side, one card per problem', async ({ page }) => {
  await page.goto(UA);
  await expect(page.locator('header.topbar')).toContainText('Read Only');
  await expect(page.locator('header.topbar a.tb')).toHaveAttribute('href', '../../operations/upload-audit/');
  await expect(page.locator('h1')).toHaveText('Upload Audit Dashboard');
  expect(await page.locator('h2').allTextContents()).toEqual(['Daily Upload Volume & Gaps (Jan 5 – Apr 10)', 'Problems By Type', 'Flagged Rows', 'Usage By Uploader']);
  await expect(page.locator('#status')).toContainText('Watch:');
  await expect(page.locator('#status')).toContainText('Watch: 20 problems flagged in 6 of 6 checks. 3 working days with no upload.');
  // Five stat cards: every one carries a word (Complete, Flagged, Gaps) and an icon, and the numbers come from the page data.
  const stats = page.locator('.stats .stat');
  await expect(stats).toHaveCount(5);
  expect(await stats.locator('.value').allTextContents()).toEqual(['8', '20', '6 of 6', '3', '584']);
  expect(await stats.locator('.label').allTextContents()).toEqual(['Queries Run', 'Problems Flagged', 'Checks With Findings', 'No-Upload Days', 'Lines Uploaded']);
  expect(await stats.locator('.note').allTextContents()).toEqual(['Read only', 'across 6 checks', 'every problem check flagged rows', 'of 68 working days', 'in 65 files from 3 uploaders']);
  expect((await stats.locator('.pill').allTextContents()).map((t) => t.replace(/\s+/g, ' ').trim())).toEqual(['✓ Complete', '⚠︎ 20 Flagged', '⚠︎ Flagged', '⚠︎ 3 Gaps', '✓ Complete']);
  await expect(stats.locator('.pill.ok')).toHaveCount(2);
  await expect(stats.locator('.pill.bad')).toHaveCount(2);
  await expect(stats.locator('.pill.warn')).toHaveCount(1);
  // The side card has one proportional bar per problem type, largest first, with the number as text.
  const rows = page.locator('.bars .bar-row');
  await expect(rows).toHaveCount(6);
  expect(await rows.locator('.cat').allTextContents()).toEqual(['Late Entries', 'Closed Order Charges', 'Duplicate Lines', 'Upload Gaps', 'Cost Drift', 'Row Count Mismatch']);
  expect(await rows.locator('.val').allTextContents()).toEqual(['5', '4', '4', '3', '2', '2']);
  await expect(page.locator('.pr-latest')).toHaveText('Most flagged: Late Entries (5 of 20)');
  const sideBySide = await page.evaluate(() => { const [a, b] = [...document.querySelectorAll('.two > .card')].map((e) => e.getBoundingClientRect()); return b.left >= a.right - 1 && Math.abs(a.top - b.top) < 4; });
  expect(sideBySide).toBe(true);
  // The bar chart: one bar per working day (68), three no-upload tags with their dates, the y and x axis labels, the summary computed from the day table, and no heatmap left.
  const svg = page.locator('.cw svg:visible');
  await expect(svg).toHaveCount(1);
  await expect(svg).toHaveAttribute('role', 'img');
  await expect(svg.locator('title').first()).toHaveText('Lines uploaded per working day');
  await expect(svg.locator('desc')).toContainText('68 working days');
  await expect(svg.locator('rect.dbar')).toHaveCount(68);
  await expect(svg.locator('rect.zero')).toHaveCount(3);
  expect(await svg.locator('.tag text:not(.bang)').allTextContents()).toEqual(['No Upload (Jan 22)', 'No Upload (Feb 26)', 'No Upload (Mar 19)']);
  expect(await svg.locator('.tick').allTextContents()).toEqual(['0', '5', '10', '15', '20', 'Jan 5', 'Jan 19', 'Feb 2', 'Feb 16', 'Mar 2', 'Mar 16', 'Mar 30', 'Apr 6']);
  await expect(svg.locator('.ylab')).toHaveText('Lines Uploaded');
  await expect(svg.locator('rect.dbar', { has: page.locator('title', { hasText: '2026-01-13: 17 lines' }) })).toHaveCount(1);
  await expect(page.locator('#h-chart')).toHaveText('Daily Upload Volume & Gaps (Jan 5 – Apr 10)');
  await expect(page.locator('.chart-sum')).toHaveText('Average 8.6 lines/day · Peak: 17 on Jan 13 · 3 days with no upload: Jan 22, Feb 26, Mar 19');
  await expect(page.locator('.hm, .hmwrap, .cell')).toHaveCount(0);
  expect(await page.locator('details table tbody tr').count()).toBe(68);
  await expect(page.locator('section[data-problem]')).toHaveCount(6);
  await expect(page.locator('footer')).toContainText('Read-only');
  // Chips: at least 44px, one pressed at a time, and a pick hides the other problem cards.
  const pills = page.locator('#filters button');
  await expect(pills).toHaveCount(7);
  for (const h of await pills.evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
  await pills.nth(2).click();
  await expect(pills.nth(2)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('section[data-problem]:visible')).toHaveCount(1);
  await expect(page.locator('#status')).toContainText('Showing Cost Drift: 2 flagged.');
  await pills.nth(0).click();
  await expect(page.locator('section[data-problem]:visible')).toHaveCount(6);
  await expect(page.locator('#status')).toContainText('3 working days with no upload.');
  // Narrow screens: the two columns stack and nothing scrolls sideways outside the table wrappers.
  await page.setViewportSize({ width: 390, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const stacked = await page.evaluate(() => { const [a, b] = [...document.querySelectorAll('.two > .card')].map((e) => e.getBoundingClientRect()); return b.top >= a.bottom - 1; });
  expect(stacked).toBe(true);
  // At 390px the chart switches to its narrow layout (fewer date labels), still one bar per working day, and has no sideways scroll of its own.
  const narrow = page.locator('.cw svg:visible');
  await expect(narrow).toHaveCount(1);
  await expect(narrow.locator('rect.dbar')).toHaveCount(68);
  expect(await narrow.locator('.tick').allTextContents()).toEqual(['0', '5', '10', '15', '20', 'Jan 5', 'Feb 2', 'Mar 2', 'Mar 30']);
  expect(await narrow.locator('.tag text:not(.bang)').allTextContents()).toEqual(['No Upload (Jan 22)', 'No Upload (Feb 26)', 'No Upload (Mar 19)']);
  expect(await page.evaluate(() => { const h = document.querySelector('.cw'); return h.scrollWidth <= h.clientWidth; })).toBe(true);
});

for (const scheme of ['light', 'dark']) {
  test(`the Upload Audit sample has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(UA);
    await page.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}

// The Schema Docs sample is the package's own checked-in data dictionary page (examples/sample/docs/data-dictionary.html), copied with LF line endings.
// The sample database is a mock bike repair shop, and the columns on its mask list show *** in place of their values.
const DICT = '/assets/schema-docs/sample-dictionary.html';

test('the Schema Docs sample is the package page: self-contained, a mock bike shop, masked columns shown as ***, one tiny script and no web address', async ({ request }) => {
  const r = await request.get(DICT);
  expect(r.status()).toBe(200);
  const html = await r.text();
  expect(html).toContain('<h1>Data Dictionary: Spokeline Cycle Works</h1>');
  // The summary line became four KPI cards and a Needs Attention strip, all computed from the page's own tables (see tests/schema-dictionary.spec.js).
  expect(html).toContain('<span class="value">13</span><span class="label">Objects</span>');
  expect(html).toContain('<span class="value">51 of 55</span>');
  // 6 masked sample cells and the one shared legend (the 13 per-table footnotes are gone).
  expect((html.match(/\*\*\*/g) || []).length).toBeGreaterThanOrEqual(7);
  expect(html).not.toMatch(/https?:\/\//);
  // Two inline scripts at most: the shared theme toggle and the page's own filter and toggle script. None has a src, and the page's own
  // security policy allows exactly those scripts by their sha256 hashes (a changed script text without a new hash is blocked).
  expect(html).not.toMatch(/<(link|img|iframe|form)\b|<script[^>]*\ssrc=/i);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  expect(scripts.length).toBeGreaterThanOrEqual(1);
  expect(scripts.length).toBeLessThanOrEqual(2);
  expect((html.match(/<script/g) || []).length).toBe(scripts.length);
  const hashes = [...html.match(/script-src ([^"]*)"/)[1].matchAll(/'sha256-([A-Za-z0-9+/=]+)'/g)].map((m) => m[1]).sort();
  expect(hashes).toEqual(scripts.map((t) => crypto.createHash('sha256').update(t).digest('base64')).sort());
  expect(html).not.toMatch(/innerHTML|eval\(|new Function/);
  expect(html).not.toMatch(/\son[a-z]+=/i);
  expect(html).not.toContain('\r');
  expect(html).toMatch(/<html lang="en/);
  expect(fs.statSync(new URL(`..${DICT}`, import.meta.url)).size).toBeLessThan(80 * 1024); // 40 KB before the shared look; about 69 KB with the KPI chips, collapsible cards, diagram, filter and Missing Docs list
});

test('the Schema Docs page says the masked columns show *** and that the sample database is a mock bike shop', async ({ page }) => {
  await page.goto('/operations/schema-docs/');
  const text = await page.locator('main').innerText();
  expect(text).toContain('show ***');
  expect(text).toContain('mock bike repair shop');
  expect(text).toContain('12 tables and 1 view');
  expect(text).toContain('11 built-in lint problems');
  expect(text).toContain('58 fixed bugs');
});

for (const scheme of ['light', 'dark']) {
  test(`the Schema Docs sample page has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(DICT);
    await expect(page.locator('h1')).toHaveText('Data Dictionary: Spokeline Cycle Works');
    await expect(page.locator('[role="status"]')).toHaveCount(1);
    await page.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    await page.setViewportSize({ width: 390, height: 800 });
    // A wide table scrolls inside its own box; the page itself must not scroll sideways.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

// The two sample reports are built by scripts/build-samples.mjs from the packages' own --json output, so the numbers here are the tool's.
const REPORTS = [
  { name: 'Rollout Gate', file: '/assets/rollout-gate/sample-report.html', h1: 'Rollout Gate Sample Report',
    status: '6 scenarios run. 1 completed, 1 held, 4 rolled back.',
    has: ['error-spike-at-25', 'clean-rollout', 'slow-requests-at-50', 'too-little-traffic-at-5', 'exactly-at-limit-then-one-over', 'recovery-does-not-undo-rollback',
      'Automatic rollback at 25%:', 'gate maxErrorRate, saw 0.06, limit 0.02.', 'Traffic is back to 100% on the previous version and 0% on the new one. No later stage can start.',
      'error rate 6% is above the limit 2% (60 of 1000 requests)', 'NOT REACHED', 'Lantern Freight Tracking API'],
    h2: ['The Six Scenarios', 'The Error Spike, Stage By Stage', 'The Rollback Line', 'The Other Five Scenarios, Stage By Stage'] },
  { name: 'AP Controls', file: '/assets/ap-controls/sample-report.html', h1: 'AP Controls Sample Report',
    status: '29 lines checked: 20 matched, 2 partial, 7 exceptions. 6 of 12 vendors held. 1 invoice line would pay a held vendor.',
    has: ['Harbourline Supply Co.', 'INV-20017', 'invoiced but not received: 39 units invoiced and nothing received', 'duplicate invoice', 'V106', 'Pinecrest Cable Co.',
      'pay would go to a held vendor', '20 matched lines', '6 clear vendors', 'as of 2026-03-31'],
    h2: ['Summary', 'Exceptions', 'Partial Lines', 'Vendors Held From Payment', 'Payments To Held Vendors', 'Lines That Matched And Vendors That Are Clear'] },
];

for (const s of REPORTS) {
  test(`the ${s.name} sample report is one self-contained page with the tool's numbers, no web address and one tiny script`, async ({ request }) => {
    const r = await request.get(s.file);
    expect(r.status()).toBe(200);
    const html = await r.text();
    expect(html).toContain(`<h1>${s.h1}</h1>`);
    expect(html).toContain(`role="status">${s.status}</p>`);
    for (const w of s.has) expect(html, w).toContain(w);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<(link|img|iframe|form|input)\b|<script[^>]*\ssrc=/i);
    expect((html.match(/<script/g) || []).length).toBe(1); // the shared theme toggle
    expect(html).not.toMatch(/\son[a-z]+=/i);
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toContain('prefers-color-scheme:dark');
    expect(fs.statSync(new URL(`..${s.file}`, import.meta.url)).size).toBeLessThan(40 * 1024);
  });

  test(`the ${s.name} sample report has Title Case headings, never colour alone, and 44px targets`, async ({ page }) => {
    await page.goto(s.file);
    await expect(page.locator('h1')).toHaveText(s.h1);
    await expect(page.locator('#status')).toHaveAttribute('role', 'status');
    expect(await page.locator('h2').allTextContents()).toEqual(s.h2);
    // Every chip carries its word as text, not just a colour.
    for (const t of await page.locator('.chip').allTextContents()) expect(t.replace(/[^A-Za-z]/g, '').length, t).toBeGreaterThan(3);
    // Summaries (the only targets besides table regions) are at least 44px high.
    for (const h of await page.locator('summary').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
    await page.setViewportSize({ width: 390, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  for (const scheme of ['light', 'dark']) {
    test(`the ${s.name} sample report has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(s.file);
      await page.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}
