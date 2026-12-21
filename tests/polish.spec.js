import { test, expect } from '@playwright/test';

// Three small rules that keep the home page from drifting: one palette, calm motion, short plain card lines.

const lines = async (page) => page.locator('a.card').evaluateAll((c) => c.map((x) => [x.querySelector('b').textContent.replace('(opens in a new tab)', '').trim(), [...x.children].find((e) => e.tagName === 'SPAN' && !e.classList.contains('sr-only')).textContent.trim()]));

test('every card line is short, plain, and does not repeat its title', async ({ page }) => {
  await page.goto('/');
  for (const [title, line] of await lines(page)) {
    expect(line.split(/\s+/).length, `${title}: "${line}" is more than 8 words`).toBeLessThanOrEqual(8);
    expect(line.toLowerCase(), `${title} repeats its title`).not.toContain(title.toLowerCase());
    expect(line, `${title} uses a short form`).not.toMatch(/\b(min|mins|hrs?|w\/|approx|vs\.?)\b|&/i);
  }
});

test('in dark mode the stat cards, the Explore box and every tile frame share one surface and one hairline border', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/');
  await page.addStyleTag({ content: '*{transition:none!important}' });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const paint = (sel) => page.locator(sel).evaluateAll((l) => l.map((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopColor, s.borderTopWidth]; }));
  const all = [...(await paint('.proof li')), ...(await paint('.try')), ...(await paint('.win')), ...(await paint('.shot.thumb'))];
  expect(all.length).toBe(3 + 1 + 18 + 18);
  for (const [bg, border, width] of all.filter((p) => p[2] !== '0px')) {
    expect(border).toBe('rgba(255, 255, 255, 0.08)');
    expect(parseFloat(width)).toBeGreaterThan(0.9);
    expect(parseFloat(width)).toBeLessThanOrEqual(1);
  }
  const surfaces = new Set([...(await paint('.proof li')), ...(await paint('.try')), ...(await paint('.win'))].map((p) => p[0]));
  expect([...surfaces]).toEqual(['rgb(21, 24, 29)']);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(14, 16, 19)');
});

test('the accent is one coral: current list item, highlighted words and the More link match', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const colour = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).color);
  const coral = 'rgb(217, 119, 87)';
  expect(await colour('#rail a.item[aria-current=true]')).toBe(coral);
  expect(await colour('#about .lead em')).toBe(coral);
  expect(await colour('.more a')).toBe(coral);
});

test('hover and focus cues are quick, and stand still for people who ask for reduced motion', async ({ page }) => {
  await page.goto('/');
  const t = await page.locator('a.card').first().evaluate((e) => [getComputedStyle(e).transitionDuration, getComputedStyle(e.querySelector('.view')).transitionDuration]);
  for (const d of t) expect(parseFloat(d)).toBeLessThanOrEqual(0.2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('a.card').first().hover();
  const moved = await page.locator('a.card').first().evaluate((e) => getComputedStyle(e).transform);
  expect(moved === 'none' || moved === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
});

test('the Tools row lists fifteen tools under the About text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about .tools li')).toHaveText(['Playwright', 'TypeScript', 'JavaScript', 'Python', 'pytest', 'SQL', 'GraphQL', 'Cucumber', 'Pact', 'Postman', 'k6', 'axe', 'Testcontainers', 'Checkly', 'Jira', 'TestRail', 'Git', 'GitHub Actions', 'GitLab CI', 'Docker', 'Claude Code']);
});

test('the Tools chips flow across the whole width on a desktop, and the About text has one short closing sentence', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const { width, right, chips } = await page.locator('#about ul.tools').evaluate((u) => ({ width: u.getBoundingClientRect().width, right: u.getBoundingClientRect().right, chips: [...u.children].map((e) => ({ top: Math.round(e.getBoundingClientRect().top), right: e.getBoundingClientRect().right })) }));
  const rows = [...new Set(chips.map((c) => c.top))];
  expect(rows.length).toBe(3);
  // Every row but the last reaches the right edge, give or take the chip that did not fit.
  for (const top of rows.slice(0, -1)) expect(right - Math.max(...chips.filter((c) => c.top === top).map((c) => c.right))).toBeLessThan(width * 0.18);
  await expect(page.locator('#about > .lead, #about p.lead').last()).toHaveText('Across 7+ years, I’ve turned recurring friction into repeatable systems, clear guides, and reliable checks.');
  expect(await page.locator('#about p.lead').count()).toBe(2);
});

test('on the home page the first line of About sits level with About Me in the left list', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const mid = (sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
  const a = await mid('#rail a.item');
  const b = await mid('#about p.lead');
  expect(Math.abs(a - b)).toBeLessThanOrEqual(3);
});

test('every section is the same distance from the one above it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const gaps = await page.evaluate(() => {
    const s = [...document.querySelectorAll('#main section')];
    return s.slice(1).map((sec, i) => {
      const prev = s[i];
      const last = prev.lastElementChild.matches('.more') ? prev.lastElementChild.previousElementSibling : prev.lastElementChild;
      return Math.round(sec.querySelector('h2, h3').getBoundingClientRect().top - last.getBoundingClientRect().bottom);
    });
  });
  expect(gaps.length).toBe(7);
  expect(Math.max(...gaps) - Math.min(...gaps), `gaps: ${gaps}`).toBeLessThanOrEqual(2);
});

test('a header icon gets a coral box when the pointer is on it, like the cards', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const icon = page.locator('#icons a').first();
  const before = await icon.evaluate((e) => getComputedStyle(e).borderTopColor);
  await icon.hover();
  await expect.poll(() => icon.evaluate((e) => getComputedStyle(e).borderTopColor)).toBe('rgb(217, 119, 87)');
  expect(before).not.toBe('rgb(217, 119, 87)');
});
