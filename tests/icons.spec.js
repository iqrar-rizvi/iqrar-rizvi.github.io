import { test, expect } from '@playwright/test';

const SECTIONS = ['home', 'enablement', 'training', 'test-automation', 'product', 'writing', 'art', 'roadmap', 'about', 'contact'];
const running = (item) => item.evaluate((a) => a.getAnimations({ subtree: true }).map((x) => x.animationName).filter(Boolean));

// These animations last about a second, so looking for one afterwards fails on a slow machine.
// Note each start and end as it happens instead.
const record = (item) => item.evaluate((a) => {
  a.starts = 0;
  a.ends = 0;
  if (a.listening) return;
  a.listening = true;
  a.addEventListener('animationstart', () => a.starts++);
  a.addEventListener('animationend', () => a.ends++);
});
const seen = (item, name) => item.evaluate((a, n) => a[n], name);
// What the styles ask for, which stays true after a short animation has finished.
const asked = (item) => item.evaluate((a) => [...a.querySelectorAll('[class^=ic-]')].map((x) => getComputedStyle(x).animationName).filter((n) => n !== 'none'));

// One test for each icon, so a busy machine has the whole time limit for each.
for (const id of SECTIONS) {
  test(`the ${id} menu icon animates on hover and on keyboard focus`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const item = page.locator(`#rail a.item[href="#${id}"]`);
    await record(item);
    await item.hover();
    await expect.poll(() => seen(item, 'starts'), { message: 'hover' }).toBeGreaterThan(0);
    await page.mouse.move(900, 450);
    await expect.poll(() => running(item), { message: 'stops after hover' }).toEqual([]);
    await item.focus();
    await page.keyboard.press('Shift+Tab');
    // The browser only starts it again if it has first seen it stop.
    await expect.poll(() => running(item), { message: 'stops after focus' }).toEqual([]);
    await record(item);
    await page.keyboard.press('Tab');
    await expect.poll(() => seen(item, 'starts'), { message: 'focus' }).toBeGreaterThan(0);
  });
}

test('icons stay still for people who ask for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const id of SECTIONS) {
    const item = page.locator(`#rail a.item[href="#${id}"]`);
    await item.hover();
    expect(await asked(item), id + ' hover').toEqual([]);
    await item.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    expect(await asked(item), id + ' focus').toEqual([]);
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
  for (const id of ['art', 'roadmap']) {
    const item = page.locator(`#rail a.item[href="#${id}"]`);
    await record(item);
    await item.hover();
    // A frozen animation never ends.
    await expect.poll(() => seen(item, 'ends'), { message: id }).toBeGreaterThan(0);
    const states = await item.evaluate((a) => a.getAnimations({ subtree: true }).map((x) => x.playState));
    expect(states, id).not.toContain('paused');
  }
});

test('the Art icon has a red, a yellow and a blue dot', async ({ page }) => {
  await page.goto('/');
  const colours = await page.locator('#rail .ic-dab').evaluateAll((d) => d.map((x) => [getComputedStyle(x).fill, getComputedStyle(x).stroke]));
  // The stroke is most of what shows on a dot this small, so both must be coloured.
  expect(colours).toEqual(['rgb(229, 57, 53)', 'rgb(251, 192, 45)', 'rgb(30, 136, 229)'].map((c) => [c, c]));
});
