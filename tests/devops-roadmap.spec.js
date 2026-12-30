import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

// The Free DevOps Toolchain Roadmap page: nine built proof pieces with their check counts, one planned step, and an honest note on the GitOps simulation.
const PAGE = '/operations/devops-roadmap/';
// The counts come from content/devops-numbers.json, which npm run devops:sync writes from the platform README.
const N = JSON.parse(fs.readFileSync(new URL('../content/devops-numbers.json', import.meta.url), 'utf8'));
const PIECES = Object.entries(N.packages);

test('the roadmap page lists the ten steps in order, nine built with a link and a count, and the cloud lab as planned', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator('h1')).toHaveText('Free DevOps Toolchain Roadmap');
  await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is illustrative.');
  expect(await page.locator('article h2').allTextContents()).toEqual(['The Idea', 'The Learning Order', 'Pipeline Safety In The CI/CD Demo', 'How It Was Checked', 'Limits']);
  await expect(page.locator('main')).toHaveAttribute('data-sec', 'operations');
  await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#operations');
  const rows = page.locator('main tbody tr');
  await expect(rows).toHaveCount(10);
  for (const [i, [pkg, n]] of PIECES.entries()) {
    const row = rows.nth(i);
    await expect(row.locator('td').first()).toHaveText(String(i + 1));
    const link = row.getByRole('link', { name: pkg });
    await expect(link).toHaveAttribute('href', `https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/${pkg}`);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(row.locator('td').nth(3)).toHaveText(String(n));
  }
  await expect(rows.nth(9)).toContainText('Planned');
  await expect(rows.nth(9)).toContainText('Not built');
  await expect(rows.nth(9).getByRole('link')).toHaveCount(0);
});

test('the total on the page is the sum of the nine counts, and the GitOps step says it simulates Argo CD', async ({ page }) => {
  await page.goto(PAGE);
  const sum = PIECES.reduce((a, [, n]) => a + n, 0);
  expect(N.total, 'the file total is the sum of its counts').toBe(sum);
  expect(PIECES.length).toBe(N.built);
  await expect(page.locator('.proof')).toContainText(sum.toLocaleString('en-US'));
  await expect(page.locator('.proof')).toContainText(`${N.built} proof pieces built`);
  await expect(page.locator('main tbody tr').nth(8)).toContainText('it is not Argo CD');
  await expect(page.locator('article')).toContainText('does not run Argo CD');
});

test('the packages button opens in a new tab and the page does not scroll sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(PAGE);
  const btn = page.getByRole('link', { name: /View The Packages On GitHub/ });
  await expect(btn).toHaveAttribute('href', 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages');
  await expect(btn).toHaveAttribute('target', '_blank');
  await expect(btn).toHaveAttribute('rel', /noopener/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const scheme of ['light', 'dark']) {
  test(`the roadmap page has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(PAGE);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}

test('the home page has one DevOps card that links to the roadmap and shows the same counts', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#operations a.card[href="/operations/devops-roadmap/"]');
  await expect(card).toHaveCount(1);
  await expect(card).toContainText(`${N.built} packages, ${N.total.toLocaleString('en-US')} checks, one learning order`);
});

test('the sync script reads a count from each package row and refuses a row it cannot read', async () => {
  const { fromReadme, PACKAGES } = await import('../scripts/devops-sync.mjs');
  const readme = PACKAGES.map((p, i) => `| [${p}](packages/${p}) | what it does | ${i + 1},0 |`).join('\n').replace(/,0 \|/g, '0 |');
  const r = fromReadme(readme);
  expect(r.packages[PACKAGES[0]]).toBe(10);
  expect(r.total).toBe(PACKAGES.reduce((a, _, i) => a + (i + 1) * 10, 0));
  expect(() => fromReadme(readme.split('\n').slice(1).join('\n'))).toThrow(/no table row for linux-drill/);
  expect(() => fromReadme(readme.replace('| 20 |', '| n/a |'))).toThrow(/not a number/);
});
