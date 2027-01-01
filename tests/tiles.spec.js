// The home page tiles: two across, title and line above a 16:9 window, text that stays inside its picture,
// figures in tabular numerals, and CI numbers that match the file written by npm run tiles:sync.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const CI = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
const TILES = ['Release Gate', 'Release Test Plan', 'Test Evidence Pack', 'Form Template Linter', 'Workflow Hygiene Check', 'Sort-Option Comparison', 'Shadow-Mode Comparator', 'Escalation Router', 'Alert Enrichment', 'AI Delivery Metrics', 'Upload Audit', 'Rollout Gate', 'AP Controls', 'Schema Docs', 'Live CI Dashboard', 'Program Management Pages', 'One Change, Three Readers', 'Repeated Claim Finder', 'Omitted-Step Finder', 'Enablement Trackers', 'Support Knowledge Base Starter', 'QA Automation Onboarding', 'Triage Simulator', 'Automation Platform', 'Success Enablement Playbook', 'Data Validation Suite', 'Data Analysis Portfolio', 'Help Desk Home Labs', 'C# Playwright Starter'];
const card = (page, title) => page.locator('a.card', { has: page.locator('b', { hasText: title }) }).first();

test('the CI numbers file agrees with itself', () => {
  const mins = CI.trend.map((r) => r.min).sort((a, b) => a - b);
  const mid = mins.length >> 1;
  const median = mins.length % 2 ? mins[mid] : (mins[mid - 1] + mins[mid]) / 2;
  expect(CI.runs).toBe(CI.trend.length);
  expect(CI.medianMinutes).toBeCloseTo(median, 1);
  expect(CI.passPct).toBeCloseTo((100 * CI.trend.filter((r) => r.ok).length) / CI.trend.length, 0);
  expect(CI.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test('the Live CI Dashboard tile shows the numbers in the file, and marks a failed run', async ({ page }) => {
  await page.goto('/');
  const svg = card(page, 'Live CI Dashboard').locator('svg');
  await expect(svg.locator('text', { hasText: new RegExp(`^${CI.passPct}%$`) })).toHaveCount(1);
  await expect(svg.locator('text', { hasText: new RegExp(`^${CI.medianMinutes} min$`) })).toHaveCount(1);
  await expect(svg.locator('text', { hasText: new RegExp(`^${CI.flakyJobs}$`) })).toHaveCount(1);
  await expect(svg.locator('text', { hasText: `last ${CI.runs} runs` })).toHaveCount(1);
  await expect(svg.locator('text', { hasText: /run failed$/ })).toHaveCount(CI.trend.filter((r) => !r.ok).length);
  await expect(card(page, 'Automation Platform').locator('svg text', { hasText: `${CI.packages} packages in CI` })).toHaveCount(1);
});

test('each tile has its title and line above a 16:9 window, and every window is the same shape', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const shapes = await page.locator('a.card .shot.thumb').evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return Math.round((r.width / r.height) * 100) / 100; }));
  expect(shapes).toHaveLength(40);
  for (const s of shapes) expect(s).toBeCloseTo(16 / 9, 1);
  for (const title of TILES) {
    const c = card(page, title);
    const [b, line, win] = await Promise.all(['b', 'span:not(.sr-only)', '.win'].map((s) => c.locator(s).first().boundingBox()));
    expect(b.y + b.height, `${title} title above line`).toBeLessThanOrEqual(line.y + 1);
    expect(line.y + line.height, `${title} line above window`).toBeLessThanOrEqual(win.y + 1);
  }
});

test('on a phone the tiles are one column with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const widths = await page.locator('#operations a.card').evaluateAll((l) => l.map((a) => Math.round(a.getBoundingClientRect().width)));
  expect(new Set(widths).size).toBe(1);
});

for (const width of [1280, 1440]) {
  test(`no text in a redrawn tile is clipped, overlaps another line, or leaves its pill, and it is readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const out = await page.evaluate(() => {
      const bad = [];
      for (const svg of document.querySelectorAll('.t2 svg')) {
        const name = svg.closest('a.card, .try').querySelector('b, h3').textContent.trim();
        const [, , W, H] = svg.viewBox.baseVal ? [0, 0, svg.viewBox.baseVal.width, svg.viewBox.baseVal.height] : [0, 0, 960, 540];
        const scale = svg.getBoundingClientRect().width / W;
        const texts = [...svg.querySelectorAll('text')].map((t) => ({ t, b: t.getBBox(), s: t.textContent }));
        for (const { t, b, s } of texts) {
          if (b.x < 0 || b.y < 0 || b.x + b.width > W || b.y + b.height > H) bad.push(`${name}: "${s}" leaves the picture`);
          if (parseFloat(t.getAttribute('font-size')) * scale < 9) bad.push(`${name}: "${s}" is under 9px`);
          const g = t.closest('g.pill');
          if (g) { const r = g.querySelector('rect'); const x = +r.getAttribute('x'), w = +r.getAttribute('width'); if (b.x < x + 6 || b.x + b.width > x + w - 6) bad.push(`${name}: "${s}" does not fit its pill`); }
          if (getComputedStyle(t).fontVariantNumeric !== 'tabular-nums') bad.push(`${name}: "${s}" is not tabular`);
        }
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i].b, c = texts[j].b;
          if (a.x < c.x + c.width - 1 && c.x < a.x + a.width - 1 && a.y + 3 < c.y + c.height && c.y + 3 < a.y + a.height) bad.push(`${name}: "${texts[i].s}" overlaps "${texts[j].s}"`);
        }
      }
      return bad;
    });
    expect(out).toEqual([]);
  });
}

// Windows Hum is the one tile that is always night, so it sets its colours in the stylesheet (.night, .bld, .moon, .lit, .unlit), not in the drawing.
test('the redrawn tiles follow the theme: no fixed dark colours in the drawings', async ({ page }) => {
  await page.goto('/');
  const bad = await page.locator('.t2 svg [fill], .t2 svg [stroke]').evaluateAll((l) => l.flatMap((e) => ['fill', 'stroke'].map((a) => e.getAttribute(a)).filter((v) => v && /^#|^rgb/.test(v))));
  expect(bad).toEqual([]);
});

const IDEAS = JSON.parse(fs.readFileSync(new URL('../content/product-management/ideas-numbers.json', import.meta.url), 'utf8'));

test('the Organizing Ideas tile shows the tracker numbers, with the size bar in proportion', async ({ page }) => {
  await page.goto('/');
  const svg = card(page, 'Organizing Ideas').locator('svg');
  await expect(svg.locator('text', { hasText: new RegExp(`^${IDEAS.done}$`) })).toHaveCount(1);
  await expect(svg.locator('text', { hasText: `of ${IDEAS.active} ideas built` })).toHaveCount(1);
  for (const [k, n] of [['S', IDEAS.small], ['M', IDEAS.medium], ['L', IDEAS.large]]) await expect(svg.locator('text', { hasText: new RegExp(`^${k}\\s+${n}$`) })).toHaveCount(1);
  const w = await svg.locator('rect.seg').evaluateAll((l) => l.map((r) => +r.getAttribute('width')));
  expect(w).toHaveLength(4);
  const total = w.reduce((a, b) => a + b, 0);
  [IDEAS.done, IDEAS.small, IDEAS.medium, IDEAS.large].forEach((n, i) => expect(w[i] / total, 'segment ' + i).toBeCloseTo(n / IDEAS.active, 2));
  await expect(svg.locator('text', { hasText: `${IDEAS.done} built · ${IDEAS.active - IDEAS.done} queued · ${IDEAS.pct}% done` })).toHaveCount(1);
  // The percentage is plain text after the queued number, not a small pill, and reads at 14px or more at 390px.
  await expect(svg.locator('g.pill')).toHaveCount(0);
});

test('the Git tile draws a branch and a merged PR, and Jira a ticket with its status', async ({ page }) => {
  await page.goto('/');
  const g = card(page, 'Git for New Testers').locator('svg');
  for (const w of ['main', 'fix-login', 'PR #14 merged', '$ git switch -c fix-login', '4 × 30 min']) await expect(g.locator('text').filter({ hasText: w }), w).not.toHaveCount(0);
  await expect(g.locator('text', { hasText: /^fix-login$/ })).toHaveCount(1);
  expect(await g.locator('circle').count(), 'commit dots').toBeGreaterThanOrEqual(7);
  const j = card(page, 'Jira for New Testers').locator('svg');
  for (const w of ['QA-104', 'Steps to repeat', 'Expected', 'Actual', 'Blocked', 'In QA', 'Ready']) await expect(j.locator('text', { hasText: new RegExp('^' + w + '$') }), w).toHaveCount(1);
});

test('the CI/CD tile has five stage bars with times and the three platforms, and Triaging Tickets has real examples', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'CI/CD Pipeline').locator('svg');
  for (const w of ['Lint', 'Unit', 'Integration', 'Build', 'Deploy', 'GitHub Actions', 'GitLab CI', 'Azure DevOps']) await expect(c.locator('text', { hasText: new RegExp('^' + w + '$') }), w).toHaveCount(1);
  await expect(c.locator('text.m', { hasText: /^(\d+m )?\d+s$/ }), 'five times').toHaveCount(5);
  const t = card(page, 'Triaging Tickets').locator('svg');
  for (const w of ['Export has no totals row', 'Export button does nothing', 'Requirement owner', 'Developer']) await expect(t.locator('text', { hasText: w }), w).toHaveCount(1);
});

test('the Testing Decisions tile shows the three risk shares and the 75% claim', async ({ page }) => {
  await page.goto('/');
  const svg = card(page, 'Testing Decisions').locator('svg');
  for (const v of ['60%', '30%', '10%', '75%']) await expect(svg.locator('text', { hasText: new RegExp(`^${v}$`) }), v).toHaveCount(1);
});

test('Release to Knowledge Base, Changes to Release Notes, Lost Tones and Windows Hum say what they show', async ({ page }) => {
  await page.goto('/');
  const has = async (title, ...words) => { for (const w of words) await expect(card(page, title).locator('svg text', { hasText: w }), title + ': ' + w).toHaveCount(1); };
  await has('Release to Knowledge Base', 'Merged PR', 'Add totals row to export', 'Review task created', 'Owner notified');
  await has('Changes to Release Notes', 'Re-save your', 'export templates', 'Actions first');
  await has('Lost Tones', '84 forgotten ringtones');
  await has('Windows Hum', 'Toronto at night');
  const hum = card(page, 'Windows Hum').locator('svg');
  await expect(hum.locator('g.tw'), 'the CN Tower').toHaveCount(1);
  await expect(hum.locator('circle.beacon'), 'its red beacon').toHaveCount(1);
  await expect(hum.locator('rect.pw'), 'lit windows in its pod').toHaveCount(18);
  await expect(hum.locator('path.lit.w'), 'lit building windows').toHaveCount(1);
  expect(await hum.locator('path.lit.w').getAttribute('d'), 'a lit window').toContain('h16v22h-16z');
  expect(await card(page, 'Lost Tones').locator('svg rect[fill="var(--t-am)"]').count(), 'Lost Tones has waves').toBeGreaterThan(10);
});
