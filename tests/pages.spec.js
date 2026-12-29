import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const STUDIES = ['organizing-ideas', 'testing-decisions', 'triaging-tickets', 'changes-to-release-notes'];
const PAGES = STUDIES.flatMap((s) => [`/product-management/${s}/`, `/product-management/${s}/full/`]);

for (const url of PAGES) {
  test(`${url} has a title, the AI note, a picture or recording and no sideways scroll at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    // These two studies use illustrative examples, so their note claims no project data.
    await expect(page.locator('.note')).toHaveText(/changes-to-release-notes|triaging-tickets/.test(url) ? 'Drafted with Claude and reviewed by me.' : 'Drafted with Claude from my own project data, and reviewed by me.');
    // The full version keeps its illustration; the short version's top is text only.
    // Organizing Ideas leads with its pipeline, not a picture.
    if (url.endsWith('/full/') && !url.includes('organizing-ideas')) await expect(page.locator('img.hero-img:visible')).toHaveAttribute('alt', /.{20,}/);
    else await expect(page.locator('.hero-art')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('a.brand')).toHaveAttribute('href', '/');
  });

  for (const scheme of ['light', 'dark']) {
    test(`${url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('each case-study tile in Operations opens its short page, which links to the full page and back', async ({ page }) => {
  await page.goto('/');
  for (const s of STUDIES) {
    const card = page.locator(`#operations a.card[href="/product-management/${s}/"]`);
    await expect(card).toHaveCount(1);
  }
  await page.locator('#operations a.card[href="/product-management/organizing-ideas/"]').click();
  await expect(page).toHaveURL(/\/product-management\/organizing-ideas\/$/);
  await page.getByRole('link', { name: 'Read the full version' }).click();
  await expect(page).toHaveURL(/\/organizing-ideas\/full\/$/);
  await page.locator('.crumb').getByRole('link', { name: 'Organizing Ideas' }).click();
  await expect(page).toHaveURL(/\/organizing-ideas\/$/);
  await page.locator('#rail a[href="/#operations"]').click();
  await expect(page).toHaveURL(/\/#operations$/);
});

test('the pipeline and process diagram are drawn in the page as real text, with no diagram script', async ({ browser, request }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/product-management/organizing-ideas/full/');
  await expect(page.locator('figure.diagram.fn .fn-strip li')).toHaveCount(4);
  await expect(page.locator('figure.pf .pf-box')).toHaveCount(4);
  await expect(page.locator('.fn-wrap table')).toHaveCount(0);
  const html = await (await request.get('/product-management/organizing-ideas/full/')).text();
  expect(html).not.toContain('cdn.jsdelivr');
  expect(html).not.toMatch(/<script[^>]+src="https?:/);
  await ctx.close();
});

test('the page title tells the short and full versions apart, and the current section is marked in the side panel', async ({ page }) => {
  await page.goto('/product-management/organizing-ideas/');
  await expect(page).toHaveTitle('Organizing Ideas | Iqrar Rizvi');
  await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#operations');
  await page.goto('/product-management/organizing-ideas/full/');
  await expect(page).toHaveTitle('Organizing Ideas: Full Version | Iqrar Rizvi');
});

test('the side panel on a case-study page links back to the home page sections', async ({ page }) => {
  await page.goto('/product-management/triaging-tickets/');
  await expect(page.locator('#rail a[href="/#training"]')).toHaveCount(1);
  await expect(page.locator('#rail a[href="#training"]')).toHaveCount(0);
});

test('theme toggle works on a case-study page', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/product-management/triaging-tickets/');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('release notes study: one copy of the facts, the course link stays in the tab, and the sample table gives its wordy columns room', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/product-management/changes-to-release-notes/');
  await expect(page.locator('.hero .facts')).toHaveCount(0);
  await page.goto('/product-management/changes-to-release-notes/full/');
  const course = page.locator('main a', { hasText: 'Jira for New Testers' });
  await expect(course).toHaveAttribute('href', '/training/jira-workflow-guide/');
  await expect(course).not.toHaveAttribute('target', /.*/);
  const widths = await page.locator('[aria-labelledby="six-sample-changes"] th').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width));
  expect(Math.min(widths[0], widths[4])).toBeGreaterThan(Math.max(widths[1], widths[2], widths[3]));
  const svg = await (await page.request.get('/assets/product-management/08-release-notes-to-a-change-brief.svg')).text();
  expect(svg).toContain('#15181d');
  expect(svg).not.toContain('#ffffff" filter');
});

test('triage study: one copy of the facts, dark pictures, closed drawers, one-line labels and a course link that stays in the tab', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/product-management/triaging-tickets/');
  await expect(page.locator('.hero .facts')).toHaveCount(0);
  await expect(page.locator('details.ds-fold')).not.toHaveAttribute('open', /.*/);
  await page.goto('/product-management/triaging-tickets/full/');
  const course = page.locator('main a', { hasText: 'Git for New Testers' });
  await expect(course).toHaveAttribute('href', '/training/git-workflow-guide/');
  await expect(course).not.toHaveAttribute('target', /.*/);
  const lines = await page.locator('[aria-labelledby="six-sample-tickets"] td:nth-child(4)').evaluateAll((l) => l.map((e) => {
    const r = document.createRange();
    r.selectNodeContents(e);
    return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
  }));
  expect(lines).toEqual([1, 1, 1, 1, 1, 1]);
  const drawer = page.locator('[aria-labelledby="the-flow"] details.ds-fold');
  await expect(drawer).not.toHaveAttribute('open', /.*/);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    if (!(await drawer.getAttribute('open') !== null)) await drawer.locator('summary').first().click();
    const spill = await drawer.locator('figure.diagram').evaluate((f) => f.scrollWidth - f.clientWidth);
    expect(spill).toBeLessThanOrEqual(0);
  }
  const svg = await (await page.request.get('/assets/product-management/03-rejected-ticket-triage.svg')).text();
  expect(svg).toContain('#15181d');
  expect(svg).not.toMatch(/#ffffff|#d3f5e5/);
});

test('prioritizing and testing studies: one copy of the facts, and dark pictures', async ({ page }) => {
  for (const [slug, picture] of [['organizing-ideas', '01-prioritizing'], ['testing-decisions', '02-testing']]) {
    await page.goto(`/product-management/${slug}/`);
    await expect(page.locator('.hero .facts')).toHaveCount(0);
    await expect(page.getByRole('cell', { name: 'Read time' })).toHaveCount(1);
    const svg = await (await page.request.get(`/assets/product-management/${picture}.svg`)).text();
    expect(svg).toContain('#15181d');
    expect(svg).not.toMatch(/#f3f4f6|fill="#ffffff" filter/);
  }
});

test('every case-study diagram follows the theme (light by default), fits the page at both widths and is drawn narrow enough to read', async ({ page }) => {
  for (const [slug, count] of [['testing-decisions', 1], ['triaging-tickets', 1]]) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/product-management/${slug}/full/`);
      await page.locator('details.ds-fold').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
      const found = await page.locator('figure.diagram').evaluateAll((l) => l.map((f) => ({ spill: f.scrollWidth - f.clientWidth, back: getComputedStyle(f).backgroundColor, drawn: f.querySelector('svg')?.viewBox.baseVal.width ?? 0 })));
      expect(found).toHaveLength(count);
      for (const d of found) {
        expect(d.spill).toBeLessThanOrEqual(0);
        expect(d.back).toBe('rgb(246, 247, 249)');
        expect(d.drawn).toBeLessThan(1000);
      }
    }
  }
});

test('triage pictures: the drawer is a short closed strip, and both pictures colour Yes and No the same way', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/product-management/triaging-tickets/full/');
  const drawer = page.locator('[aria-labelledby="the-flow"] details.ds-fold');
  await expect(drawer).not.toHaveAttribute('open', /.*/);
  await drawer.locator('summary').first().click();
  await expect(drawer.locator('.fl-n b')).toHaveText(['Rejected ticket', 'In written AC?', 'Yes → Implementation gap', 'No → Spec gap']);
  await expect(drawer.locator('.fl-n small')).toHaveText(['EXPORT-42 · Missing totals row', 'Check acceptance criteria', 'Dev · fix against AC', 'Owner · add missing criterion']);
  expect((await drawer.locator('.flow').boundingBox()).height).toBeLessThanOrEqual(180);
  const colour = (sel, prop) => drawer.locator(sel).first().evaluate((e, p) => getComputedStyle(e)[p], prop);
  expect(await colour('.fl-yes', 'borderTopColor')).toBe('rgb(217, 119, 87)');
  expect(await colour('.fl-no', 'borderTopColor')).toBe('rgb(217, 164, 65)');
  expect(await colour('.fl-lk-yes i', 'backgroundColor')).toBe('rgb(217, 119, 87)');
  expect(await colour('.fl-lk-no i', 'backgroundColor')).toBe('rgb(217, 164, 65)');
  await expect(drawer.getByText('Diagram as text')).toBeVisible();
  await expect(page.locator('img.hero-img:visible')).toHaveAttribute('height', '600');
  const svg = await (await page.request.get('/assets/product-management/03-rejected-ticket-triage.svg')).text();
  expect(svg).toContain('EXPORT-42');
  expect(svg).toContain('Shared clarity · Fast handoff');
  expect(svg).not.toContain('Rejected');
  expect(svg).toMatch(/animation-duration:6s/);
  expect(svg).toMatch(/prefers-reduced-motion: reduce\)\{\.run\{animation:none/);
});

test('triage picture: both routes are fully lit and every check is drawn when motion is reduced, and it cycles calmly otherwise', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/assets/product-management/03-rejected-ticket-triage.svg');
  const still = await page.evaluate(() => ({
    lit: [...document.querySelectorAll('.lA,.lB')].map((e) => getComputedStyle(e).opacity),
    glow: [...document.querySelectorAll('.gA,.gB')].map((e) => getComputedStyle(e).opacity),
    ticks: [...document.querySelectorAll('.tick')].map((e) => getComputedStyle(e).strokeDashoffset),
    names: [...document.querySelectorAll('.run')].map((e) => getComputedStyle(e).animationName),
  }));
  expect(still.lit).toEqual(['1', '1']);
  expect(still.glow).toEqual(['0', '0']);
  expect(new Set(still.ticks)).toEqual(new Set(['0px']));
  expect(new Set(still.names)).toEqual(new Set(['none']));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload();
  const moving = await page.evaluate(() => [...document.querySelectorAll('.run')].map((e) => [getComputedStyle(e).animationDuration, getComputedStyle(e).animationName]));
  expect(moving.length).toBe(10);
  for (const [d, n] of moving) { expect(d).toBe('6s'); expect(n).not.toBe('none'); }
});

test('each illustration address carries a version tag, so a changed picture is never shown from an old saved copy', async ({ page }) => {
  for (const s of STUDIES.filter((x) => x !== 'organizing-ideas')) {
    await page.goto(`/product-management/${s}/full/`);
    await expect(page.locator('img.hero-img:visible')).toHaveAttribute('src', /\.svg\?v=[0-9a-f]{8}$/);
  }
});

test('testing decisions: no repeated role line, a routing pipeline, one-line ship table, closed changes drawer', async ({ page }) => {
  await page.goto('/product-management/testing-decisions/full/');
  await expect(page.getByText('Role:', { exact: false })).toHaveCount(0);
  // The routing rules are drawn as one pipeline: trigger, question, two outcomes; the rows are kept as text.
  const route = page.locator('figure.diagram.rt');
  await expect(route).toHaveCount(1);
  await expect(route.locator('.rt-top span')).toHaveText('automation-scope');
  await expect(route.locator('.rt-out b')).toHaveText(['Smoke Tests Only', 'Full Regression Suite']);
  await expect(route.locator('.rt-out small')).toHaveText(['16 of 65 browser tests', '65 of 65 browser tests']);
  await expect(route.locator('.rt-badge')).toHaveText(['Pull Request Opened', 'Push to Main / Nightly / Manual', 'PR default', 'Required']);
  await expect(page.locator('table').filter({ hasText: 'What runs' })).toHaveCount(0);
  const text = route.locator('details pre');
  await route.locator('summary').click();
  expect((await text.innerText()).trim().split('\n')).toHaveLength(3);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const cell = page.getByRole('cell', { name: '4. Recommend' });
    // One line: the label's text takes a single line box (the row may be taller because other columns wrap).
    expect(await cell.evaluate((c) => { const r = document.createRange(); r.selectNodeContents(c); return r.getClientRects().length; })).toBe(1);
    expect(await cell.evaluate((c) => c.scrollWidth - c.clientWidth)).toBeLessThanOrEqual(0);
  }
  await page.goto('/product-management/testing-decisions/');
  await expect(page.locator('details.ds-fold').filter({ hasText: 'Show the changes' })).not.toHaveAttribute('open', /.*/);
  await expect(page.getByText('packs the five parts into four steps')).toBeVisible();
});

test('testing decisions card: window title, the three-part 60/30/10 bar and the four summary rows', async ({ request }) => {
  const svg = await (await request.get('/assets/product-management/02-testing.svg')).text();
  expect(svg).toContain('>test-allocation<');
  for (const word of ['>Critical<', '>Medium<', '>Low<', '>60%<', '>30%<', '>10%<', '8h fixed time', 'Core flows, payment, auth', 'Secondary user flows']) expect(svg).toContain(word);
  for (const colour of ['#10b981', '#f59e0b', '#64748b']) expect(svg).toContain(colour);
  for (const row of ['Tested', 'Not tested', 'Found', 'Recommend']) expect(svg).toContain(`>${row}<`);
  expect(svg).toContain('75% fewer live-site runs');
  expect(svg).not.toMatch(/Role:|Question:/);
});

test('hero pictures and diagram panels follow the theme: light in light mode, dark in dark mode', async ({ page }) => {
  for (const [scheme, lightPage] of [['light', true], ['dark', false]]) {
    await page.emulateMedia({ colorScheme: scheme });
    for (const slug of ['triaging-tickets', 'testing-decisions', 'changes-to-release-notes']) {
      await page.goto(`/product-management/${slug}/full/`);
      const hero = page.locator('img.hero-img:visible');
      await expect(hero).toHaveCount(1);
      expect(/-light\.svg/.test(await hero.getAttribute('src'))).toBe(lightPage);
      const panel = page.locator('.prose .diagram').first();
      if (await panel.count()) {
        const [r, g, b] = (await panel.evaluate((el) => getComputedStyle(el).backgroundColor)).match(/\d+/g).map(Number);
        expect(r + g + b > 600).toBe(lightPage);
      }
      for (const box of await page.locator('.prose pre:not(.diagram pre)').all()) {
        const [r, g, b] = (await box.evaluate((el) => getComputedStyle(el).backgroundColor)).match(/\d+/g).map(Number);
        expect(r + g + b > 600).toBe(lightPage);
      }
    }
  }
});
