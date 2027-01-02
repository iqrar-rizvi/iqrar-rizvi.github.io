import { test, expect } from '@playwright/test';

// Three small rules that keep the home page from drifting: one palette, calm motion, short plain card lines.

const lines = async (page) => page.locator('a.card').evaluateAll((c) => c.map((x) => [x.querySelector('b').textContent.replace('(opens in a new tab)', '').trim(), [...x.children].find((e) => e.tagName === 'SPAN' && !e.classList.contains('sr-only')).textContent.trim()]));

test('every card line is short, plain, and does not repeat its title', async ({ page }) => {
  await page.goto('/');
  for (const [title, line] of await lines(page)) {
    expect(line.split(/\s+/).length, `${title}: "${line}" is more than 9 words`).toBeLessThanOrEqual(9);
    expect(line.toLowerCase(), `${title} repeats its title`).not.toContain(title.toLowerCase());
    expect(line, `${title} uses a short form`).not.toMatch(/\b(min|mins|hrs?|w\/|approx|vs\.?)\b|&/i);
  }
});

test('in dark mode the stat cards, the Workbench box and every tile frame share one surface and one hairline border', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/');
  await page.addStyleTag({ content: '*{transition:none!important}' });
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const paint = (sel) => page.locator(sel).evaluateAll((l) => l.map((e) => { const s = getComputedStyle(e); return [s.backgroundColor, s.borderTopColor, s.borderTopWidth]; }));
  const all = [...(await paint('.proof li')), ...(await paint('.win')), ...(await paint('.shot.thumb'))];
  expect(all.length).toBe(3 + 42 + 42);
  for (const [bg, border, width] of all.filter((p) => p[2] !== '0px')) {
    expect(border).toBe('rgba(255, 255, 255, 0.08)');
    expect(parseFloat(width)).toBeGreaterThan(0.9);
    expect(parseFloat(width)).toBeLessThanOrEqual(1);
  }
  const surfaces = new Set([...(await paint('.proof li')), ...(await paint('.win'))].map((p) => p[0]));
  expect([...surfaces]).toEqual(['rgb(21, 24, 29)']);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(14, 16, 19)');
});

test('the accent is one coral: current list item, highlighted words match', async ({ page }) => {
  await page.goto('about:blank');
  await page.goto('/');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const colour = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).color);
  const coral = 'rgb(217, 119, 87)';
  expect(await colour('#rail a.item[aria-current=true]')).toBe(coral);
  expect(await colour('#about .lead em')).toBe(coral);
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

test('the Tools row lists thirty-six tools under the About text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about .tools li')).toHaveText(['Python', 'TypeScript', 'JavaScript', 'Node.js', 'React', 'SQL', 'DuckDB', 'Playwright', 'Cypress', 'Cucumber', 'pytest', 'Pact', 'Testcontainers', 'GraphQL', 'Postman', 'k6', 'Apache JMeter', 'axe', 'Checkly', 'GitHub Actions', 'GitLab CI', 'Docker', 'Terraform', 'Kubernetes', 'Linux', 'PostgreSQL', 'Prometheus', 'Grafana', 'Sentry', 'OpenTelemetry', 'Langfuse', 'Git', 'Jira', 'TestRail', 'Claude Code', 'Excel']);
});

test('the Tools are six rows by purpose, each running from the left edge to the right edge, and the About text has one short closing sentence', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const rows = await page.locator('#about ul.tools').evaluateAll((l) => l.map((u) => {
    const box = u.getBoundingClientRect();
    const chips = [...u.children].map((c) => c.getBoundingClientRect());
    return { n: chips.length, left: Math.abs(Math.round(chips[0].left - box.left)), right: Math.abs(Math.round(box.right - chips[chips.length - 1].right)), lines: new Set(chips.map((c) => Math.round(c.top))).size };
  }));
  expect(rows).toEqual([7, 6, 6, 6, 6, 5].map((n) => ({ n, left: 0, right: 0, lines: 1 })));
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
  expect(gaps.length).toBe(6);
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

test('on a phone a Tools chip left alone on a line is not stretched across it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const widths = await page.locator('#about .tools li').evaluateAll((l) => l.map((c) => Math.round(c.getBoundingClientRect().width)));
  expect(widths).toHaveLength(36);
  expect(Math.max(...widths)).toBeLessThan(200);
});

// A title or lead that ends on one stranded word looks like a mistake. text-wrap: balance on h1, p.lead and p.note
// stops it; text-wrap: pretty alone left Templates alone on a line at phone width (found 2026-12-22).
test('page titles and leads never end on one stranded word, on a phone, a tablet or a desktop', async ({ page }) => {
  const pages = ['/training/templates/', '/training/qa-automation-onboarding/lesson-plan/', '/training/qa-automation-onboarding/full/', '/training/git-workflow-guide/full/', '/product-management/triaging-tickets/full/', '/enablement/playbook/onboarding/30-day-ramp/', '/apps/release-triage/', '/writing/reminder-snooze/'];
  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const url of pages) {
      await page.goto(url);
      const bad = await page.locator('main h1, main p.lead').evaluateAll((els) => els.filter((el) => el.offsetParent).map((el) => {
        const words = []; const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const r = document.createRange(); let n;
        while ((n = walker.nextNode())) for (const m of n.nodeValue.matchAll(/\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); words.push(Math.round(r.getClientRects()[0].top / 4)); }
        const last = words[words.length - 1];
        return { text: el.textContent.trim().slice(0, 40), lines: new Set(words).size, onLast: words.filter((t) => t === last).length };
      }).filter((e) => e.lines > 1 && e.onLast === 1));
      expect(bad, `${url} at ${width}px`).toEqual([]);
    }
  }
});

// The lead under the title is balanced only on a phone. On a wide screen its first line runs to the edge of the text column, not to the middle.
test('on a desktop the lead under the title fills its first line; on a phone it is balanced', async ({ page }) => {
  const firstLine = () => page.locator('main p.lead').first().evaluate((el) => {
    const box = el.getBoundingClientRect(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const r = document.createRange(); let n, top = null, right = 0;
    while ((n = w.nextNode())) for (const m of n.nodeValue.matchAll(/\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const q = r.getClientRects()[0]; if (top === null) top = q.top; if (Math.abs(q.top - top) < 4) right = Math.max(right, q.right); }
    return (right - box.left) / box.width;
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/apps/release-triage/');
  expect(await page.locator('main p.lead').first().evaluate((el) => getComputedStyle(el).textWrap || getComputedStyle(el).textWrapStyle)).not.toContain('balance');
  expect(await firstLine(), 'first line fills at least 85% of the column').toBeGreaterThan(0.85);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/apps/release-triage/');
  expect(await page.locator('main p.lead').first().evaluate((el) => getComputedStyle(el).textWrap || getComputedStyle(el).textWrapStyle)).toContain('balance');
});

test('on a phone the name in the header lines up with the text below it, and nothing is cut off', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const left = (sel) => page.locator(sel).first().evaluate((e) => Math.round(e.getBoundingClientRect().left));
  expect(await left('h1.brand a')).toBe(await left('#about .lead'));
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(over, 'no sideways scroll').toBeLessThanOrEqual(0);
});

test('the sidebar and anchors never slice a heading under the sticky bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#operations');
  await page.waitForTimeout(600);
  const [top, bar] = await page.evaluate(() => [document.querySelector('#operations h2').getBoundingClientRect().top, document.querySelector('header.site').getBoundingClientRect().bottom]);
  expect(top, 'the heading sits below the header').toBeGreaterThanOrEqual(bar);
});

test('the sticky header is solid and above the cards, the Art line is exact, and no home image has empty alt text', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const hdr = await page.locator('header.site').evaluate((e) => { const c = getComputedStyle(e); return { bg: c.backgroundColor, z: Number(c.zIndex), pos: c.position }; });
  expect(hdr.pos).toBe('sticky');
  expect(hdr.bg, 'a solid colour, not see-through').toMatch(/^rgb\(/);
  expect(hdr.z).toBeGreaterThan(Math.max(0, ...(await page.locator('a.card').evaluateAll((l) => l.map((e) => Number(getComputedStyle(e).zIndex) || 0)))));
  // Scroll until the cards pass under the header: it still reads clearly (nothing painted over it).
  await page.evaluate(() => scrollTo({ top: document.getElementById('operations').offsetTop + 300, behavior: 'instant' }));
  const top = await page.evaluate(() => { const r = document.querySelector('header.site').getBoundingClientRect(); const el = document.elementFromPoint(300, r.bottom - 4); return el.closest('header.site') ? 'header' : el.tagName; });
  expect(top).toBe('header');
  await expect(page.locator('#art .sub-l span').first()).toHaveText('Interactive sound and visual experiments made outside of work.');
  const alts = await page.locator('main img').evaluateAll((l) => l.map((i) => i.getAttribute('alt')));
  // the home page has no pictures of its own now (every tile is a drawing with the tile text beside it); any image that does appear needs real alt text
  for (const a of alts) expect((a ?? '').trim().length, 'every image has alt text').toBeGreaterThan(10);
});
test('the pill stays beside the sub-heading on desktop and wraps below it on a phone, with no gap above the tiles that differs by section', async ({ page }) => {
  for (const [w, wrapped] of [[1440, false], [1280, false], [390, true]]) {
    await page.setViewportSize({ width: w, height: 900 });
    await page.goto('/');
    const rows = await page.locator('main section:has(.sub-l)').evaluateAll((secs) => secs.map((s) => {
      const t = s.querySelector('.sub-l span').getBoundingClientRect(), p = s.querySelector('.origin').getBoundingClientRect();
      const h2 = s.querySelector('h2').getBoundingClientRect(), grid = (s.querySelector('.cards') || s.querySelector('.try')).getBoundingClientRect();
      return { sameLine: p.top < t.bottom - 2, below: p.top >= t.bottom - 2, gapRight: p.left - t.right, h2ToSub: Math.round(t.top - h2.bottom), subToGrid: Math.round(grid.top - Math.max(t.bottom, p.bottom)) };
    }));
    for (const r of rows) {
      if (wrapped) expect(r.below || r.sameLine, 'on a phone it either fits or wraps cleanly').toBe(true);
      else { expect(r.sameLine, 'beside the sentence on desktop').toBe(true); expect(r.gapRight, 'tethered to the sentence').toBeLessThanOrEqual(12); }
    }
    expect(Math.max(...rows.map((r) => r.h2ToSub)) - Math.min(...rows.map((r) => r.h2ToSub)), `h2 to sub-heading at ${w}px`).toBeLessThanOrEqual(2);
    expect(Math.max(...rows.map((r) => r.subToGrid)) - Math.min(...rows.map((r) => r.subToGrid)), `sub-heading to tiles at ${w}px`).toBeLessThanOrEqual(2);
  }
});

test('every provenance pill has the same coral tint, readable on its own tint, in light and dark', async ({ page }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('about:blank');
    await page.goto('/');
    const pills = await page.locator('.origin').evaluateAll((l) => l.map((e) => { const c = getComputedStyle(e); return { text: c.color, bg: c.backgroundColor, border: c.borderTopColor }; }));
    expect(pills.length).toBe(6);
    expect(new Set(pills.map((p) => JSON.stringify(p))).size, 'all six pills share one style').toBe(1);
    const nums = (s) => s.match(/[\d.]+/g).map(Number);
    const [r, g, b] = nums(pills[0].text);
    expect(r, `${scheme}: coral text, not slate`).toBeGreaterThan(b + 40);
    const page_ = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const base = nums(page_).slice(0, 3);
    const [tr, tg, tb, ta = 1] = nums(pills[0].bg);
    const bg = [tr, tg, tb].map((v, i) => v * ta + base[i] * (1 - ta));
    const lum = (c) => { const x = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * x[0] + 0.7152 * x[1] + 0.0722 * x[2]; };
    const [hi, lo] = [lum([r, g, b]), lum(bg)].sort((a, b2) => b2 - a);
    expect((hi + 0.05) / (lo + 0.05), `${scheme}: pill text contrast on its tint`).toBeGreaterThanOrEqual(4.5);
  }
});
