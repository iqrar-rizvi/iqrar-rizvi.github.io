import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const IDEAS = JSON.parse(fs.readFileSync(new URL('../content/product-management/ideas-numbers.json', import.meta.url), 'utf8'));

// A tile's result line leads with a figure that the page behind it also shows. A figure with no source on the site fails here.
const FIGURES = [
  ['Organizing Ideas', '/product-management/organizing-ideas/', `${IDEAS.done} of ${IDEAS.active}`, `${IDEAS.done} of ${IDEAS.active}`],
  ['Testing Decisions', '/product-management/testing-decisions/', '75% fewer', '75% fewer'],
  ['Triaging Tickets', '/product-management/triaging-tickets/', 'spec gap', 'Spec gap'],
  ['QA Automation Onboarding', '/training/qa-automation-onboarding/', '10 days, 1 hour a day', '10 days'],
  ['Upload Audit', '/operations/upload-audit/', '8 read-only SQL queries', '8 queries'],
  ['Rollout Gate', '/operations/rollout-gate/', '6 built-in scenarios', '6 built-in scenarios'],
  ['AP Controls', '/operations/ap-controls/', '16 built-in problems', '16 built-in problems'],
  ['Schema Docs', '/operations/schema-docs/', '11 built-in lint problems', '11 built-in lint problems'],
  ['Enablement Trackers', '/enablement/enablement-trackers/', '16 built-in problems', '16 built-in problems'],
  ['Support Knowledge Base Starter', '/enablement/knowledge-base/', '9 built-in mistakes', '9 built-in mistakes'],
  ['Git for New Testers', '/training/git-workflow-guide/', '4 sessions of 30 minutes', '4 sessions'],
  ['Jira for New Testers', '/training/jira-workflow-guide/', '3 sessions of 30 minutes', '3 sessions'],
];

const result = (page, href) => page.locator(`a.card[href="${href}"] > span:not(.sr-only)`);

test('every tile has one short result line under its title', async ({ page }) => {
  await page.goto('/');
  const cards = await page.locator('a.card').evaluateAll((c) => c.map((x) => [x.querySelector('b').textContent.trim(), [...x.children].filter((e) => e.tagName === 'SPAN' && !e.classList.contains('sr-only')).map((e) => e.textContent.trim())]));
  expect(cards.length).toBe(40);
  for (const [title, lines] of cards) {
    expect(lines.length, title).toBe(1);
    expect(lines[0], title).not.toBe('');
    expect(lines[0].split(/\s+/).length, title).toBeLessThanOrEqual(11);
  }
});

test('the figure on each tile is also on the page behind it', async ({ page }) => {
  for (const [title, url, text, onTile] of FIGURES) {
    await page.goto('/');
    await expect(result(page, url), title).toContainText(onTile);
    await page.goto(url);
    await expect(page.locator('main'), `${url} shows "${text}"`).toContainText(text);
  }
});

test('the playbook tile says 8 guides and 31 pages in the repo, and the playbook lists 8', async ({ page }) => {
  await page.goto('/');
  await expect(result(page, '/enablement/playbook/')).toContainText('8 guides here, 31 pages in the repo');
  await page.goto('/enablement/playbook/');
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(8);
});

for (const width of [320, 390, 1280]) {
  test(`the tiles fit with no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('tiles sit two across on a wide screen and one on a tablet or phone', async ({ page }) => {
  for (const [width, across] of [[1440, 2], [1280, 2], [800, 1], [390, 1]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const xs = await page.locator('#training a.card').evaluateAll((l) => l.map((a) => Math.round(a.getBoundingClientRect().left)));
    expect(new Set(xs).size, `${width}px`).toBe(across);
  }
});

test('the tiles in a row line up: titles start level and pictures start level', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  for (const id of ['operations', 'training']) {
    for (const part of ['b', '.shot']) {
      const tops = await page.locator(`#${id} a.card ${part}`).evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(new Set(tops).size, `${id} ${part}`).toBe(Math.ceil(tops.length / 2));
    }
  }
});

for (const scheme of ['light', 'dark']) {
  test(`the tiles and result lines have no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const r = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
}
