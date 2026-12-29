import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The Free DevOps Toolchain Roadmap page: nine built proof pieces with their check counts, one planned step, and an honest note on the GitOps simulation.
const URL = '/operations/devops-roadmap/';
const PIECES = [
  ['linux-drill', 146], ['git-habits', 186], ['python-ops-toolkit', 186], ['docker-packaging', 84], ['release-pipeline', 135],
  ['kubernetes-starter', 94], ['terraform-stack', 76], ['monitoring-pack', 72], ['gitops-demo', 65],
];

test('the roadmap page lists the ten steps in order, nine built with a link and a count, and the cloud lab as planned', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('h1')).toHaveText('Free DevOps Toolchain Roadmap');
  await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is invented.');
  expect(await page.locator('article h2').allTextContents()).toEqual(['The Idea', 'The Learning Order', 'How It Was Checked', 'Limits']);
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
  await page.goto(URL);
  const sum = PIECES.reduce((a, [, n]) => a + n, 0);
  expect(sum).toBe(1044);
  await expect(page.locator('.proof')).toContainText('1,044');
  await expect(page.locator('.proof')).toContainText('9 proof pieces built');
  await expect(page.locator('main tbody tr').nth(8)).toContainText('it is not Argo CD');
  await expect(page.locator('article')).toContainText('does not run Argo CD');
});

test('the packages button opens in a new tab and the page does not scroll sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(URL);
  const btn = page.getByRole('link', { name: /View The Packages On GitHub/ });
  await expect(btn).toHaveAttribute('href', 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages');
  await expect(btn).toHaveAttribute('target', '_blank');
  await expect(btn).toHaveAttribute('rel', /noopener/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

for (const scheme of ['light', 'dark']) {
  test(`the roadmap page has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(URL);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}
