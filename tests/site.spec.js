import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const EMAIL = 'iqrar.h.rizvi+portfolio@gmail.com';

for (const scheme of ['light', 'dark']) {
  test(`no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}

test('no horizontal scroll at 390px wide', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('home page content is in the page without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('#rail a.item')).toHaveCount(11);
  await expect(page.locator('section[data-sec]')).toHaveCount(8);
  await expect(page.locator('.card')).toHaveCount(20);
  await expect(page.locator('#stitle')).toHaveText('Start Tour');
  await ctx.close();
});

test('email address is not in the page source or any script file', async ({ request }) => {
  for (const f of ['/', '/assets/site.js', '/assets/site.css']) {
    const t = await (await request.get(f)).text();
    expect(t).not.toContain(EMAIL);
    expect(t).not.toMatch(/rizvi\+portfolio/);
  }
});

test('email appears only after the sum is answered correctly', async ({ page }) => {
  await page.goto('/');
  await page.locator('#showmail').click();
  await expect(page.locator('#reveal')).toBeHidden();
  const q = await page.locator('#q').textContent();
  const [, a, b] = q.match(/(\d+) \+ (\d+)/).map(Number);
  await page.locator('#ans').fill(String(a + b + 1));
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.locator('#err')).toContainText('Not quite');
  await expect(page.locator('#addr')).toBeEmpty();
  const q2 = await page.locator('#q').textContent();
  const [, c, d] = q2.match(/(\d+) \+ (\d+)/).map(Number);
  await page.locator('#ans').fill(String(c + d));
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.locator('#addr')).toHaveText(EMAIL);
});

test('LinkedIn button points at the profile', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#li')).toHaveAttribute('href', 'https://www.linkedin.com/in/iqrar-rizvi');
});

test('theme toggle switches and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('pause button stops the slideshow and play resumes it', async ({ page }) => {
  await page.goto('/');
  const pp = page.locator('#pp');
  await expect(pp).toHaveAttribute('aria-label', 'Pause slideshow');
  await pp.click();
  await expect(pp).toHaveAttribute('aria-label', 'Play slideshow');
  await page.locator('#next').click();
  await expect(page.locator('#stitle')).toHaveText('Enablement');
});

test('reduced motion keeps the first scene still, with no timer running', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.clock.fastForward(30000);
  await expect(page.locator('#stitle')).toHaveText('Start Tour');
  await expect(page.locator('#pp')).toHaveAttribute('aria-label', 'Play slideshow');
});

test('side panel highlights the section being read', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('training').scrollIntoView());
  await expect(page.locator('#rail a[href="#training"]')).toHaveAttribute('aria-current', 'true');
});

test('cards link where they say, and coming-soon cards are not links', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('a.card[href="https://rizvihiqrar.github.io/iqrar-ai-art/lost-tones/"]')).toHaveCount(1);
  expect(await page.locator('a.card[href="#"]').count()).toBe(0);
  await expect(page.locator('#roadmap a')).toHaveCount(0);
});

test('page stays under the size budget', async () => {
  const total = ['index.html', 'assets/site.css', 'assets/site.js'].reduce((n, f) => n + fs.statSync(f).size, 0);
  expect(total).toBeLessThan(160 * 1024);
});

test('clicking the name goes to the site home page', async ({ page }) => {
  await page.goto('/#contact');
  await page.locator('a.brand').click();
  await expect(page).toHaveURL(/127\.0\.0\.1:4173\/$/);
});

test('contact icons link to LinkedIn, Instagram, X and GitHub', async ({ page }) => {
  await page.goto('/');
  for (const h of ['https://www.linkedin.com/in/iqrar-rizvi', 'https://www.instagram.com/iqrar.rizvi.ai/', 'https://x.com/iqrar_rizvi_ai', 'https://github.com/rizvihiqrar'])
    await expect(page.locator(`.cicons a[href="${h}"]`)).toHaveCount(1);
});

test('roadmap holds only future cards and no empty group, and Enablement and Writing have no placeholders', async ({ page }) => {
  await page.goto('/');
  // With one group there is no label to repeat what Coming Soon already says.
  await expect(page.locator('#roadmap .grp')).toHaveCount(0);
  await expect(page.locator('#roadmap .plan li')).toHaveCount(3);
  await expect(page.locator('#roadmap .card, #roadmap svg')).toHaveCount(0);
  await expect(page.locator('#enablement div.card.soon, #writing div.card.soon')).toHaveCount(0);
  await expect(page.locator('#writing a.card')).toHaveAttribute('href', '/writing/reminder-snooze/');
});

test('the slideshow opens on a welcome that says what the site is, with a pill for each topic', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#stitle')).toHaveText('Start Tour');
  await expect(page.locator('#sline')).toHaveText('Welcome to Iqrar’s Portfolio');
  await expect(page.locator('.topic .topicpill')).toHaveText(['Enablement →', 'Training →', 'Tests →', 'Product →', 'Apps →', 'Writing →', 'Art →']);
  await expect(page.locator('.topic .tg')).toHaveText(['Guides', 'Courses', 'Automation', 'Impact', 'Small apps', 'Samples', 'Interactive']);
});

for (const [how, press] of [['a click', (b) => b.click()], ['Enter', (b) => b.press('Enter')], ['Space', (b) => b.press(' ')]]) {
  test(`Start Tour moves to the first topic with ${how}, without leaving the top`, async ({ page }) => {
    await page.goto('/');
    await press(page.getByRole('button', { name: 'Start Tour' }));
    await expect(page.locator('#stitle')).toHaveText('Enablement');
    await expect(page.locator('#metacard')).not.toHaveAttribute('role');
    await expect(page).toHaveURL(/\/$/);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
}

test('a double-click on Start Tour does not jump down the page', async ({ page }) => {
  await page.goto('/');
  const b = page.getByRole('button', { name: 'Start Tour' });
  const box = await b.boundingBox();
  await page.mouse.dblclick(box.x + 20, box.y + box.height / 2);
  await expect(page.locator('#stitle')).toHaveText('Enablement');
  await expect(page).toHaveURL(/\/$/);
});

test('holding Space on Start Tour does not scroll the page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start Tour' }).focus();
  await page.keyboard.down(' ');
  await page.keyboard.down(' ');
  await page.keyboard.up(' ');
  await expect(page.locator('#stitle')).toHaveText('Enablement');
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('Start Tour starts a paused show playing', async ({ page }) => {
  await page.goto('/');
  await page.locator('#pp').click();
  await page.getByRole('button', { name: 'Start Tour' }).click();
  await expect(page.locator('#pp')).toHaveAttribute('aria-label', 'Pause slideshow');
});

test('clicking a welcome pill goes to that topic', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.topic', { hasText: 'Training' }).click();
  await expect(page).toHaveURL(/#training$/);
});

test('the pause button stops the robot arm too', async ({ page }) => {
  await page.goto('/');
  const stopped = () => page.locator('#overlay').evaluate((s) => s.animationsPaused());
  expect(await stopped()).toBe(false);
  await page.locator('#pp').click();
  expect(await stopped()).toBe(true);
  await page.locator('#pp').click();
  expect(await stopped()).toBe(false);
});

test('every card has one short sentence', async ({ page }) => {
  await page.goto('/');
  const cards = await page.locator('.card').evaluateAll((c) => c.map((x) => [x.querySelector('h3').textContent, [...x.querySelectorAll('.body p')].map((p) => p.textContent)]));
  expect(cards.length).toBe(20);
  for (const [title, lines] of cards) {
    expect(lines.length, title).toBe(1);
    expect(lines[0].split(/\s+/).length, title).toBeLessThanOrEqual(14);
    expect(lines[0], title).toMatch(/^[^.!?]+\.$/);
  }
});

test('every section with cards is in the page, the menu and the slideshow, in order', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#apps, #rail a[href="#apps"]')).toHaveCount(2);
  await expect(page.locator('#dots i')).toHaveCount(8);
  // Each scene still goes with its own title and section.
  const titles = ['Start Tour', 'Enablement', 'Training', 'Test Automation', 'Product Management', 'Apps', 'Writing', 'Art'];
  const targets = ['enablement', 'enablement', 'training', 'test-automation', 'product', 'apps', 'writing', 'art'];
  for (let k = 0; k < titles.length; k++) {
    await page.locator('#dots i').nth(k).click();
    await expect(page.locator('#stitle')).toHaveText(titles[k]);
    await expect(page.locator('#metacard')).toHaveAttribute('href', `#${targets[k]}`);
    await expect(page.locator('.st.on')).toHaveAttribute('data-go', k ? targets[k] : 'welcome');
  }
});

test('each test automation card opens its own page in a new tab', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('#test-automation a[target="_blank"]');
  await expect(links).toHaveCount(4);
  const hrefs = await links.evaluateAll(a => a.map(x => x.href));
  expect(new Set(hrefs).size).toBe(4);
});

test('About says Coming Soon and Contact says only where to find me', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about p')).toHaveText('Coming Soon');
  await expect(page.locator('#contact p.intro')).toHaveText('Open to roles. Reach out via social, GitHub, or email.');
});

test('contact icons are the same size as the menu icons', async ({ page }) => {
  await page.goto('/');
  const size = (l) => l.evaluate((e) => [getComputedStyle(e).width, getComputedStyle(e).height]);
  const menu = await size(page.locator('.rail a.item svg').first());
  await expect(page.locator('.cicon svg')).toHaveCount(5);
  for (const icon of await page.locator('.cicon svg').all()) expect(await size(icon)).toEqual(menu);
});

const FONT_WIDE = '.topics, .topics * { font-family: Verdana, "DejaVu Sans", sans-serif !important }';
for (const width of [320, 390, 900, 1100, 1280, 1600]) {
  test(`the welcome pills are at least full size, inside their place and clear of each other at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: FONT_WIDE });
    const tour = await page.locator('#metacard').boundingBox();
    const area = await page.locator('.topics').boundingBox();
    const boxes = [];
    for (const l of await page.locator('.topic').all()) boxes.push(await l.boundingBox());
    expect(boxes).toHaveLength(7);
    for (const [k, a] of boxes.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(area.x - 0.5);
      expect(a.x + a.width).toBeLessThanOrEqual(area.x + area.width + 0.5);
      expect(a.y + a.height).toBeLessThanOrEqual(area.y + area.height + 0.5);
      for (const b of boxes.slice(k + 1)) expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true);
    }
    for (const pill of await page.locator('.topicpill').all()) {
      const { height } = await pill.boundingBox();
      expect(height).toBeGreaterThanOrEqual(tour.height - 0.5);
      expect(height).toBeLessThanOrEqual(tour.height + 15);
      expect(await pill.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    }
    expect(await page.locator('#show').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test('on a wide screen the pills leave with the welcome and return with it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('.topics')).toBeVisible();
  await page.locator('#next').click();
  await expect(page.locator('.topics')).toBeHidden();
  await page.locator('#prev').click();
  await expect(page.locator('.topics')).toBeVisible();
});

test('Art uses olive green on its pill and its cards', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.topic[href="#art"] .topicpill')).toHaveCSS('background-color', 'rgb(77, 124, 15)');
  expect(await page.locator('#art [style*="#4d7c0f"]').count()).toBeGreaterThan(0);
});

for (const width of [1200, 1280, 1920]) {
  test(`the TV starts level with Start Tour and the greeting is its height at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('.topics p')).toHaveText('Welcome to Iqrar’s Portfolio');
    await expect(page.locator('#sline')).toBeHidden();
    const tour = await page.locator('#metacard').boundingBox(), tv = await page.locator('.topics').boundingBox(), hi = await page.locator('.hi').boundingBox();
    expect(Math.abs(tv.y - tour.y)).toBeLessThan(2);
    expect(tv.x).toBeGreaterThan(tour.x + tour.width);
    expect(hi.height).toBeCloseTo(tour.height, 0);
    expect(hi.x + hi.width).toBeLessThanOrEqual(tv.x);
  });
}

test('each welcome pill has its words centred and no border of its own', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  for (const pill of await page.locator('.topicpill').all()) expect(await pill.evaluate((e) => { const c = getComputedStyle(e); return [c.borderTopWidth, c.paddingLeft, c.paddingRight, c.boxShadow]; })).toEqual(['0px', '0px', '0px', 'none']);
});

for (const way of ['the pointer', 'the keyboard']) {
  test(`the show waits while ${way} is on a topic pill`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.clock.install();
    await page.goto('/');
    const pill = page.locator('.topic[href="#training"]');
    if (way === 'the pointer') await pill.hover(); else await pill.focus();
    await page.clock.runFor(30000);
    await expect(page.locator('.st.on')).toHaveAttribute('data-go', 'welcome');
    if (way === 'the pointer') await page.mouse.move(0, 0); else await pill.blur();
    await page.clock.runFor(9500);
    await expect(page.locator('.st.on')).toHaveAttribute('data-go', 'enablement');
  });
}

for (const width of [320, 390, 900]) {
  test(`on a narrow screen the pills stay put as the slides change at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: FONT_WIDE.replace('.topics, .topics *', '#sline, .topics, .topics *') });
    const top = async () => (await page.locator('.topic').first().boundingBox()).y;
    const first = await top();
    const slides = await page.locator('#dots i').count();
    for (let k = 1; k < slides; k++) {
      await page.locator('#next').click();
      await expect(page.locator('.topics p')).toBeHidden();
      await page.waitForTimeout(50);
      expect(await top()).toBeCloseTo(first, 0);
    }
  });
}

for (const width of [1200, 1280, 1920]) {
  test(`the TV still holds its topics when a seventh arrives at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: FONT_WIDE });
    const over = await page.locator('.topics').evaluate((t) => {
      const list = t.querySelector('ul');
      list.append(list.lastElementChild.cloneNode(true));
      list.style.setProperty('--rows', 4);
      const box = t.getBoundingClientRect(), top = t.querySelector('p').getBoundingClientRect().top, bottom = list.getBoundingClientRect().bottom;
      return [box.top + 9 - top, bottom - (box.bottom - 22), list.scrollWidth - t.clientWidth];
    });
    for (const px of over) expect(px).toBeLessThanOrEqual(0);
  });
}
