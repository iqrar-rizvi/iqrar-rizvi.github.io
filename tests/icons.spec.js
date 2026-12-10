import { test, expect } from '@playwright/test';

const SECTIONS = ['home', 'enablement', 'training', 'test-automation', 'product', 'apps', 'writing', 'art', 'roadmap', 'about', 'contact'];
const running = (item) => item.evaluate((a) => a.getAnimations({ subtree: true }).map((x) => x.animationName).filter(Boolean));

test('every menu icon animates on hover and on keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  for (const id of SECTIONS) {
    const item = page.locator(`#rail a.item[href="#${id}"]`);
    await item.hover();
    expect((await running(item)).length, id + ' hover').toBeGreaterThan(0);
    await page.mouse.move(900, 450);
    await expect.poll(() => running(item), { message: id + ' stops' }).toEqual([]);
    await item.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect((await running(item)).length, id + ' focus').toBeGreaterThan(0);
    await item.blur();
  }
});

test('icons stay still for people who ask for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const id of SECTIONS) {
    const item = page.locator(`#rail a.item[href="#${id}"]`);
    await item.hover();
    expect(await running(item), id + ' hover').toEqual([]);
    await item.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect(await running(item), id + ' focus').toEqual([]);
  }
});

test('the name lines up with the left edge of the icons', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const [name, icon] = await page.evaluate(() => {
    const b = document.querySelector('#rail .brand');
    const r = document.createRange();
    r.selectNodeContents(b);
    return [r.getBoundingClientRect().left, document.querySelector('#rail .item path').getBoundingClientRect().left];
  });
  expect(Math.abs(name - icon)).toBeLessThanOrEqual(3);
});

test('pausing the slideshow does not freeze the menu icons', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await page.locator('#pp').click();
  for (const id of ['apps', 'roadmap']) {
    const item = page.locator(`#rail a.item[href="#${id}"]`);
    await item.hover();
    const states = await item.evaluate((a) => a.getAnimations({ subtree: true }).filter((x) => x.animationName).map((x) => x.playState));
    expect(states.length, id).toBeGreaterThan(0);
    expect(states, id).not.toContain('paused');
  }
});
