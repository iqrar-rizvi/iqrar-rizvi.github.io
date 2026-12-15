import { test, expect } from '@playwright/test';
import { HEROES } from '../src/heroes.mjs';

// Named here so that losing a panel fails, not just loses its tests.
test('these pages have a top panel', () => {
  expect(Object.keys(HEROES)).toEqual([
    '/apps/release-triage/', '/apps/release-gate/',
    '/training/qa-automation-onboarding/',
    '/training/git-workflow-guide/',
    '/training/jira-workflow-guide/',
    '/enablement/playbook/',
    '/enablement/release-to-kb/',
    '/product-management/organizing-ideas/',
    '/product-management/testing-decisions/',
    '/product-management/triaging-tickets/',
    '/product-management/changes-to-release-notes/',
    '/writing/reminder-snooze/',
  ]);
});

const COURSES = Object.keys(HEROES).filter((u) => u.startsWith('/training/'));
const running = (page) => page.evaluate(() => document.querySelector('.hero-art').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);

for (const [url, hero] of Object.entries(HEROES)) {
  test(`${url} opens with text beside the animation`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.hero .lead')).toHaveText(hero.line);
    const text = await page.locator('.hero-text').boundingBox();
    const art = await page.locator('.hero-art').boundingBox();
    expect(art.x).toBeGreaterThanOrEqual(text.x + text.width);
    // Nothing in the drawing may run past its window.
    const past = await page.locator('.hero-art svg text').evaluateAll((t) => t.filter((n) => { const b = n.getBBox(); return b.x < 16 || b.x + b.width > 584 || b.y + b.height > 299; }).map((n) => n.textContent));
    expect(past).toEqual([]);
  });

  test(`${url} stacks on a phone with no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
    const text = await page.locator('.hero-text').boundingBox();
    const art = await page.locator('.hero-art').boundingBox();
    expect(art.y).toBeGreaterThanOrEqual(text.y + text.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test(`${url} plays its animation, and Replay starts it again (a recording of an app has no buttons)`, async ({ page }) => {
    await page.goto(url);
    // A large illustration is a picture file: Replay loads it again, which starts it over.
    // A recording of a real app is a silent video: Replay starts it over, Pause stops it, and the still picture is its poster.
    if (hero.vid) {
      const v = page.locator('.hero-art video.hero-big:visible');
      await expect(v).toHaveAttribute('poster', hero.vid + '-light.png');
      await expect(v.locator('source')).toHaveAttribute('src', hero.vid + '-light.webm');
      // A recording plays once by itself and has no Replay or Pause buttons.
      await expect(page.locator('.hero-art').getByRole('button')).toHaveCount(0);
      await expect.poll(() => v.evaluate((e) => e.currentTime > 0.5 || e.ended), { timeout: 15000 }).toBe(true);
      return;
    }
    if (hero.image) {
      const img = page.locator('.hero-art img.hero-big');
      await expect(img).toHaveAttribute('src', hero.image);
      await page.getByRole('button', { name: 'Replay' }).click();
      await expect(img).toHaveAttribute('src', new RegExp('^' + hero.image + '\\?r=\\d+$'));
      return;
    }
    expect(await running(page)).toBeGreaterThan(0);
    await expect.poll(() => running(page), { timeout: 15000 }).toBe(0);
    await page.getByRole('button', { name: 'Replay' }).click();
    expect(await running(page)).toBeGreaterThan(0);
  });

  test(`${url} is still for people who ask for reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    expect(await running(page)).toBe(0);
    await expect(page.locator('.replay')).toBeHidden();
  });
}

for (const url of COURSES) {
  test(`${url} puts At a Glance under the panel, heading the whole table`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('.hero + .tablewrap th')).toHaveText(['At a Glance']);
    await expect(page.locator('.hero + .tablewrap th')).toHaveAttribute('colspan', '2');
  });
}

// The facts are typed into the panel, so they must stay equal to the table under it.
for (const url of Object.keys(HEROES).filter((u) => u.startsWith('/product-management/'))) {
  test(`${url} shows facts that match At a Glance, with no second copy of the illustration`, async ({ page }) => {
    await page.goto(url);
    const rows = await page.locator('.hero + .tablewrap tbody tr').evaluateAll((r) => r.map((tr) => [...tr.cells].map((c) => c.textContent.trim()).join(': ')));
    for (const fact of HEROES[url].facts) expect(rows).toContain(fact);
    await expect(page.locator('.hero + .tablewrap th')).toHaveAttribute('colspan', '2');
    await expect(page.locator('img.hero-img')).toHaveCount(0);
  });

  test(`${url}full/ stays a plain reading page`, async ({ page }) => {
    await page.goto(`${url}full/`);
    await expect(page.locator('.hero')).toHaveCount(0);
  });
}

for (const width of [1440, 1920]) {
  test(`the home slideshow fills the page width at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const section = await page.locator('#home').boundingBox();
    const show = await page.locator('#show').boundingBox();
    expect(show.width).toBeGreaterThan(section.width * 0.9);
  });
}

test('the home page and the top panels do not share styles', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  await expect(page.locator('.hero')).toHaveCSS('padding-top', '0px');
  await page.goto('/');
  await expect(page.locator('#home')).toHaveCSS('padding-top', '36px');
});

test('every card that opens something shows a recording of the real thing, and each file is there', async ({ page, request }) => {
  await page.goto('/');
  const cards = page.locator('a.card');
  const n = await cards.count();
  expect(n).toBeGreaterThanOrEqual(19);
  const sources = [];
  for (let i = 0; i < n; i++) {
    const v = cards.nth(i).locator('.thumb.big video:visible');
    await expect(v, await cards.nth(i).locator('h3').innerText()).toHaveCount(1);
    sources.push(await v.locator('source').getAttribute('src'), await v.getAttribute('poster'));
  }
  expect(new Set(sources).size).toBe(sources.length);
  for (const src of sources) {
    const r = await request.get(src);
    expect(r.status(), src).toBe(200);
    expect((await r.body()).length, src).toBeGreaterThan(20_000);
  }
});
