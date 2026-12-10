import { test, expect } from '@playwright/test';

const URL = '/training/qa-automation-onboarding/';

test('the course page opens with text beside the animation, then At a Glance', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(URL);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.hero .lead')).toContainText('Ten one-hour days');
  const text = await page.locator('.hero-text').boundingBox();
  const art = await page.locator('.hero-art').boundingBox();
  expect(art.x).toBeGreaterThanOrEqual(text.x + text.width);
  await expect(page.locator('.hero + .tablewrap th').first()).toHaveText('At a Glance');
});

test('the panel stacks on a phone with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(URL);
  await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
  const text = await page.locator('.hero-text').boundingBox();
  const art = await page.locator('.hero-art').boundingBox();
  expect(art.y).toBeGreaterThanOrEqual(text.y + text.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

const running = (page) => page.evaluate(() => document.querySelector('.hero-art').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);

test('the animation plays, and Replay starts it again after it ends', async ({ page }) => {
  await page.goto(URL);
  expect(await running(page)).toBeGreaterThan(0);
  await expect.poll(() => running(page), { timeout: 15000 }).toBe(0);
  await page.getByRole('button', { name: 'Replay' }).click();
  expect(await running(page)).toBeGreaterThan(0);
});

test('the animation is still for people who ask for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL);
  expect(await running(page)).toBe(0);
  await expect(page.locator('.replay')).toBeHidden();
});

test('the code keeps its indentation and At a Glance heads the whole table', async ({ page }) => {
  await page.goto(URL);
  // Collapsed spaces are not drawn as characters, so every character must be one the drawing counts.
  const lines = await page.locator('.hero-art text.mono').evaluateAll((t) => t.map((n) => [n.textContent, n.getNumberOfChars()]));
  expect(lines.some(([text]) => text.startsWith('  '))).toBe(true);
  for (const [text, drawn] of lines) expect(drawn, text).toBe(text.length);
  await expect(page.locator('.hero + .tablewrap th')).toHaveCount(1);
  await expect(page.locator('.hero + .tablewrap th')).toHaveAttribute('colspan', '2');
});
