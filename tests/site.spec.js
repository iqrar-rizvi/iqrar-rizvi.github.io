import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const EMAIL = 'iqrar.h.rizvi+portfolio@gmail.com';
// The four words in the first sentence of About are the headings below it, in the same order. Projects comes after them, then Art (side projects).
const FOUR = ['Operations', 'Enablement', 'QA Automation', 'Training'];
const WORDS = [...FOUR, 'Projects', 'Art'];
const IDS = ['operations', 'enablement', 'qa', 'training', 'try', 'art'];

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

test('the page is all in the HTML: About first, then the four sections, Projects and Art, with no script needed', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await expect(page.locator('h1')).toHaveText('Iqrar Rizvi');
  await expect(page.locator('main section h2')).toHaveText(WORDS);
  await expect(page.locator('#rail a.item')).toHaveText(['About Me', ...WORDS]);
  await expect(page.locator('a.card')).toHaveCount(40);
  await ctx.close();
});

test('About comes first, names the four words in orange, and nothing moves by itself', async ({ page }) => {
  await page.goto('/');
  const first = await page.locator('main section').first().getAttribute('id');
  expect(first).toBe('about');
  await expect(page.locator('#about .lead em')).toHaveText(['operations', 'enablement', 'QA automation', 'training']);
  // The words in the list are the words in the sentence, in the same order.
  const heads = await page.locator('#about .lead em').allTextContents();
  const menu = await page.locator('#rail a.item').allTextContents();
  expect(menu.slice(1, 5).map((m) => m.toLowerCase())).toEqual(heads.map((h) => h.toLowerCase()));
  expect(await page.locator('main video, [aria-roledescription=carousel], main svg:not(.shot svg):not(.tools svg):not(.sprite)').count()).toBe(0);
});

test('there are no See all links and no second copy of a card', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/see all/i)).toHaveCount(0);
  const hrefs = await page.locator('a.card, .try a.go').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(hrefs.length);
});

test('email address is not in the page source or any script file', async ({ request }) => {
  for (const f of ['/', '/assets/site.js', '/assets/page.js', '/assets/site.css', '/training/git-workflow-guide/']) {
    const t = await (await request.get(f)).text();
    expect(t).not.toContain(EMAIL);
    expect(t).not.toMatch(/rizvi\+portfolio/);
  }
});

for (const url of ['/', '/training/git-workflow-guide/']) {
  test(`email appears only after the sum is answered correctly (${url})`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator('#mailbox')).toBeHidden();
    await page.locator('#showmail').click();
    await expect(page.locator('#check-why'), 'the sum says what it is for').toContainText('spam');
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
}

test('the header has the email, LinkedIn, Instagram, X, GitHub, device preview and theme icons, and nothing else', async ({ page }) => {
  await page.goto('/');
  const icons = page.locator('header.site .ic > *');
  await expect(icons).toHaveCount(7);
  for (const h of ['https://www.linkedin.com/in/iqrar-rizvi', 'https://www.instagram.com/iqrar.rizvi.ai/', 'https://x.com/iqrar_rizvi_ai', 'https://github.com/rizvihiqrar'])
    await expect(page.locator(`header.site .ic a[href="${h}"]`)).toHaveCount(1);
  // One menu only: the header holds the name and the icons, with no links of its own.
  await expect(page.locator('header.site nav')).toHaveCount(0);
  await expect(page.locator('#contact, .cicons')).toHaveCount(0);
});

test('every icon in the header is a full-size target and they sit on one line', async ({ page }) => {
  await page.goto('/');
  const boxes = await page.locator('header.site .ic > *').evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height, r.top]; }));
  for (const [w, h] of boxes) { expect(w).toBeGreaterThanOrEqual(44); expect(h).toBeGreaterThanOrEqual(44); }
  expect(new Set(boxes.map((b) => Math.round(b[2]))).size).toBe(1);
});

test('theme toggle switches and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the tile drawings follow the theme, and none of them moves', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const tile = page.locator('#training a.card .shot').first();
  const light = await tile.evaluate((e) => getComputedStyle(e).backgroundColor);
  await page.locator('#theme').click();
  await expect.poll(() => tile.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe(light);
  // Nothing in a tile is animated: the drawings are shown as they look when finished.
  const moving = await page.evaluate(() => [...document.querySelectorAll('.shot.thumb *')].filter((e) => getComputedStyle(e).animationName !== 'none').length);
  expect(moving).toBe(0);
});

test('the left list marks the section being read', async ({ page }) => {
  await page.goto('/');
  for (const id of ['training', 'operations']) {
    await page.evaluate((i) => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
    await expect(page.locator(`#rail a[href="#${id}"]`)).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#rail a[aria-current="true"]')).toHaveCount(1);
  }
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('#rail a[href="#art"]')).toHaveAttribute('aria-current', 'true');
});

test('the section being read is bold and in Claude orange in the left list, in light and dark', async ({ page }) => {
  for (const [scheme, rgb] of [['light', 'rgb(180, 83, 47)'], ['dark', 'rgb(217, 119, 87)']]) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('about:blank');   // a fresh load, so the page picks its theme again
    await page.goto('/#training');
    const cur = page.locator('#rail a[aria-current="true"]');
    await expect(cur).toHaveText('Training');
    await expect(cur).toHaveCSS('color', rgb);
    expect(Number(await cur.evaluate((e) => getComputedStyle(e).fontWeight))).toBeGreaterThanOrEqual(600);
    // The others stay plain.
    await expect(page.locator('#rail a:not([aria-current="true"])').first()).not.toHaveCSS('color', rgb);
  }
});

test('each list item goes to its section, and the heading is not hidden under the header', async ({ page }) => {
  await page.goto('/');
  for (const id of IDS) {
    await page.locator(`#rail a[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect.poll(async () => (await page.locator(`#${id} h2`).boundingBox()).y).toBeGreaterThan(60);
  }
});

test('every tile opens the page it names, other sites in a new tab and this site in the same tab, and none is a dead link', async ({ page }) => {
  await page.goto('/');
  const cards = await page.locator('a.card').evaluateAll((l) => l.map((a) => [a.querySelector('b').textContent.replace('(opens in a new tab)', '').trim(), a.getAttribute('href'), a.getAttribute('target')]));
  expect(cards.length).toBe(40);
  for (const [title, href, target] of cards) {
    expect(href, title).toBeTruthy();
    expect(href, title).not.toBe('#');
    // a page on this same site (Applecroft) opens in the same tab; any other site opens in a new one
    if (/^https?:/.test(href) && !href.startsWith('https://iqrar-rizvi.github.io/')) { expect(target, title).toBe('_blank'); } else { expect(target, title).toBeNull(); }
  }
  const dvs = page.locator('a.card[href="https://iqrar-rizvi.github.io/applecroft/"]');
  await expect(dvs).toHaveCount(1);
  await expect(dvs).not.toHaveAttribute('target', /.*/);
  await expect(dvs).not.toContainText('opens in a new tab');
  for (const href of ['/training/qa-automation-onboarding/', '/training/git-workflow-guide/', '/training/jira-workflow-guide/', '/enablement/playbook/', '/enablement/release-to-kb/', '/apps/release-gate/', '/writing/reminder-snooze/'])
    await expect(page.locator(`a.card[href="${href}"]`)).toHaveCount(1);
});

test('each tile has a drawing, a bold title and one result line', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('a.card');
  const n = await cards.count();
  for (let i = 0; i < n; i++) {
    const c = cards.nth(i);
    const title = (await c.locator('b').textContent()).trim();
    await expect(c.locator('.shot.thumb svg'), title).toHaveCount(1);
    await expect(c.locator('.shot.thumb svg'), title).toHaveAttribute('aria-hidden', 'true');
    expect((await c.locator('span:not(.sr-only)').last().textContent()).trim().length, title).toBeGreaterThan(8);
  }
});

test('Art shows Lost Tones and Windows Hum as new-tab links, each result on one line', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const cards = page.locator('#art a.card');
  await expect(cards).toHaveCount(2);
  await expect(cards.locator('b')).toHaveText([/^Lost Tones/, /^Windows Hum/]);
  for (let i = 0; i < 2; i++) {
    await expect(cards.nth(i)).toHaveAttribute('target', '_blank');
    await expect(cards.nth(i)).toHaveAttribute('href', /iqrar-ai-art/);
    const lines = await cards.nth(i).locator('span:not(.sr-only)').last().evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lines).toBe(1);
  }
});

test('Program Management Pages, Triaging Tickets and Release to Knowledge Base each have their result on one line, so their rows line up', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  for (const title of ['Program Management Pages', 'Triaging Tickets', 'Release to Knowledge Base']) {
    const line = page.locator('a.card', { has: page.locator('b', { hasText: title }) }).locator('span:not(.sr-only)').last();
    const lines = await line.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lines, title).toBe(1);
  }
});

test('the Program Management tile names what each box holds, and the onboarding tile says its days run from 1 to 10', async ({ page }) => {
  await page.goto('/');
  const art = (title) => page.locator('a.card', { has: page.locator('b', { hasText: title }) }).first().locator('svg');
  const pm = art('Program Management Pages');
  for (const word of ['Scope', 'Redlines', 'Themes']) await expect(pm.locator('text', { hasText: new RegExp(`^${word}$`) }), word).toHaveCount(1);
  await expect(pm.locator('rect.ln'), 'no grey placeholder bars').toHaveCount(0);
  await expect(art('QA Automation Onboarding').locator('text', { hasText: 'Day 1–10' })).toHaveCount(1);
});

test('a section with nothing in it yet shows one placeholder that is not a link', async ({ page }) => {
  await page.goto('/');
  // Every section holds a real piece now. The placeholder exists so a heading can stay while its piece is built.
  const n = await page.locator('div.card.soon').count();
  for (let i = 0; i < n; i++) await expect(page.locator('div.card.soon').nth(i)).not.toHaveAttribute('href', /.*/);
});

test('Workbench shows the whole suite: a one-line summary, a link for each tool in three category rows, and one button that opens the Workbench', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#try h2')).toHaveText('Projects');
  await expect(page.locator('#try h3').first()).toHaveText('Workbench');
  await expect(page.locator('#try .tools-l').first()).toHaveText('17 interactive QA & ops tools · runs locally, no sign-in');
  await expect(page.locator('#try .try').first().locator('.cat dt')).toHaveText(['Release', 'Support', 'Ops & AI']);
  await expect(page.locator('#try .try p').first()).toHaveText('Paste release notes, tickets, or metrics for local verdicts, checklists, and briefs.');
  const chips = page.locator('#try .try').first().locator('.cat a');
  await expect(chips).toHaveText([/Story Readiness/, /Release Triage/, /Release Gate/, /Release Test Plan/, /Test Evidence Pack/, /Duration-Balanced Shards/, /Tests as Diagrams/, /Shadow-Mode Comparator/, /Escalation Router/, /Repeated Claim Finder/, /Alert Enrichment/, /Omitted-Step Finder/, /Form Template Linter/, /Image and Icon Slot Audit/, /Workflow Hygiene Check/, /Sort-Option Comparison/, /AI Delivery Metrics/]);
  await expect(chips.first()).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/story-readiness');
  await expect(chips.nth(1)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/release-triage');
  await expect(chips.nth(2)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/release-gate');
  await expect(chips.nth(3)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/release-test-plan');
  await expect(chips.nth(4)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/test-evidence-pack');
  await expect(chips.nth(5)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/duration-balanced-shards');
  await expect(chips.nth(6)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/tests-as-diagrams');
  await expect(chips.nth(7)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/shadow-mode-comparator');
  await expect(chips.nth(8)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/escalation-router');
  await expect(chips.nth(9)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/claim-finder');
  await expect(chips.nth(10)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/alert-enrichment');
  await expect(chips.nth(11)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/omitted-steps');
  await expect(chips.nth(12)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/form-template-linter');
  await expect(chips.nth(13)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/image-icon-slot-audit');
  await expect(chips.nth(14)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/workflow-hygiene-check');
  await expect(chips.nth(15)).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/sort-option-comparison');
  await expect(chips.last()).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/#/delivery-metrics');
  const go = page.locator('#try a.go').first();
  await expect(go).toContainText('Open Workbench');
  await expect(go).toHaveAttribute('href', 'https://iqrar-rizvi.github.io/workbench/');
  await expect(go).toHaveAttribute('target', '_blank');
  await expect(page.getByText('Small Apps', { exact: false })).toHaveCount(0);
});

test('page stays under the size budget', async () => {
  const total = ['index.html', 'assets/site.css', 'assets/site.js'].reduce((n, f) => n + fs.statSync(f).size, 0);
  expect(total).toBeLessThan(280 * 1024); // 272 until the Workflow Hygiene Check, Sort-Option Comparison and Shadow-Mode Comparator tiles (about 2.8 KB a tile, 276.9 KB with them; the drawings are already compact, so the budget was raised); 268 until the Pocket Fleet panel under Workbench moved out of Art (about 4 KB: the panel text and CSS, 268.5 KB with it); 260 until the Form Template Linter and Test Evidence Pack tiles and the two new Workbench links (about 8.5 KB: two Operations tiles of 2.6 and 4.2 KB, 1.6 KB of links; 264.8 KB with them); 256 until the Help Desk Home Labs and C# Playwright Starter tiles (about 3.6 KB of drawings, 257.7 KB with them); 248 until the eight new Tools logos (Grafana and Kubernetes are the heavy ones, about 8 KB for the eight, 252.6 KB with them); 240 until the proof tile icons, colours and share bars (about 5 KB of CSS, 243.6 KB with them); 236 until the At a Glance card, share bar and plus and minus drawers (3.9 KB of CSS, 238.7 KB with them); 232 was never used; 228 until the Data Analysis Portfolio tile and the Training companion; 224 until the Free DevOps Toolchain tile (225.9 KB with it, 3.1 KB a tile); 216 until the Schema Docs, Enablement Trackers and Support Knowledge Base Starter tiles (221.9 KB with them, the home page grew by 8.5 KB, 2.8 KB a tile); 208 until the Rollout Gate and AP Controls tiles (213.4 KB with them, the home page grew by 7.1 KB); 204 until the Upload Audit tile (206.2 KB with it, the home page grew by 5.3 KB); 200 until the Omitted-Step Finder tile (196.9 KB with it); 196 until the Alert Enrichment tile (193.5 KB with it); 192 after the Escalation Router and Repeated Claim Finder tiles; 184 until the Release Test Plan tile and card (about 2 KB) made the twentieth card
});

test('clicking the name goes to the site home page', async ({ page }) => {
  await page.goto('/training/git-workflow-guide/');
  await page.locator('a.brand').click();
  await expect(page).toHaveURL(/127\.0\.0\.1:4173\/$/);
});

test('the footer line is on the home page, and there is no Contact section or checks strip', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer span')).toHaveCount(1);
  await expect(page.locator('#checks, #contact, #ci-badge')).toHaveCount(0);
});

test('the layout is the same width as the header, and the list leaves the page on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const [h, l] = await Promise.all([page.locator('header.site .hr').boundingBox(), page.locator('.layout').boundingBox()]);
  expect(Math.abs(h.x - l.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(h.width - l.width)).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.locator('#rail')).toBeHidden();
});

test('the pages come from the same list of cards: every link in data.js that used to be on the home page is still on the site', async ({ request }) => {
  for (const u of ['/product-management/organizing-ideas/', '/product-management/testing-decisions/', '/product-management/triaging-tickets/', '/product-management/changes-to-release-notes/', '/writing/reminder-snooze/', '/enablement/playbook/'])
    expect((await request.get(u)).status(), u).toBe(200);
});

test('no two tiles in Enablement and Operations share a layout, and none is a row of three equal boxes', async ({ page }) => {
  await page.goto('/');
  // The shapes a tile is drawn with, without its words: two tiles with one layout give the same string.
  const layouts = await page.locator('#enablement a.card, #operations a.card').evaluateAll((cards) => cards.map((c) => [c.getAttribute('href'),
    [...c.querySelectorAll('.shot.thumb svg :is(rect,circle,path)')].map((e) => [e.tagName, e.getAttribute('class'), e.getAttribute('width'), e.getAttribute('height')].join(':')).join()]));
  expect(layouts.length).toBe(28);
  expect(new Set(layouts.map(([, shapes]) => shapes)).size).toBe(layouts.length);
  // Three rects of one size side by side was the old Release to Knowledge Base ribbon; no tile may use it again.
  const threeBoxes = layouts.filter(([, shapes]) => {
    const count = {};
    for (const part of shapes.split(',')) { const [tag, , w, h] = part.split(':'); if (tag === 'rect' && +w >= 180 && +w <= 300 && +h >= 150 && +h <= 300) count[part] = (count[part] || 0) + 1; }
    return Object.values(count).some((n) => n >= 3);
  });
  expect(threeBoxes.map(([href]) => href)).toEqual([]);
});

test('the device preview shows this page at a phone, Android or tablet width, and goes back', async ({ page }) => {
  await page.goto('/enablement/release-to-kb/');
  const btn = page.locator('#device');
  await expect(btn).toBeVisible();
  // It sits right before the theme button.
  const order = await page.evaluate(() => { const k = [...document.querySelectorAll('#icons > *')].map((e) => e.id); return [k.indexOf('device'), k.indexOf('theme')]; });
  expect(order[0] + 1).toBe(order[1]);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-label', 'Back to desktop view');
  const frame = page.frameLocator('.dframe');
  for (const [name, width] of [['Phone', 390], ['Android', 360], ['Tablet', 820]]) {
    await page.locator('.dsz', { hasText: name }).click();
    await expect(page.locator('.dsz', { hasText: name })).toHaveAttribute('aria-pressed', 'true');
    // The page inside is laid out for that width: it has its own phone layout, no sideways scroll, and no preview button of its own.
    await expect.poll(() => page.locator('.dframe').evaluate((f) => f.clientWidth)).toBe(width);
    await expect(frame.locator('h1')).toBeVisible();
    await expect(frame.locator('#device')).toBeHidden();
    expect(await frame.locator('html').evaluate((h) => h.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  // The theme button still works, and the frame follows it.
  const before = await page.locator('html').getAttribute('data-theme');
  await page.locator('#theme').click();
  const after = await page.locator('html').getAttribute('data-theme');
  expect(after).not.toBe(before);
  await expect(frame.locator('html')).toHaveAttribute('data-theme', after);
  // Back to the normal view, by the button and by Escape.
  await btn.click();
  await expect(page.locator('#devpane')).toHaveCount(0);
  await expect(btn).toHaveAttribute('aria-label', 'Preview on a phone');
  await btn.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#devpane')).toHaveCount(0);
  await expect(btn).toBeFocused();
});

test('there is no device preview button on a phone or tablet-sized window', async ({ page }) => {
  for (const width of [390, 768, 899]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('#device')).toBeHidden();
  }
});

test('going back from the device preview opens the page you reached inside it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#device').click();
  const frame = page.frameLocator('.dframe');
  await frame.locator('a[href^="/enablement/"]').first().waitFor({ state: 'attached' });
  const target = await frame.locator('a[href^="/enablement/"]').first().evaluate((a) => a.pathname);
  await frame.locator('html').evaluate((h, p) => { location.href = p; }, target);
  await expect(frame.locator('h1')).toBeVisible();
  await page.locator('#device').click();
  await expect(page).toHaveURL(new RegExp(target.replace(/\//g, '\\/') + '$'));
  await expect(page.locator('#devpane')).toHaveCount(0);
});

test('provenance is said once per section: one plain pill after the sub-heading, none on any card, and no Work-informed wording', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const subs = page.locator('main section .sec-hd .sub-l');
  await expect(subs).toHaveCount(6);
  for (const s of await subs.all()) {
    const words = (await s.locator('span').first().textContent()).trim().split(/\s+/).length;
    expect(words, 'a sub-heading is one short line').toBeLessThanOrEqual(15);
    await expect(s.locator('.origin')).toHaveCount(1);
    // The pill follows the sentence closely instead of floating off to the right.
    const [text, pill] = await s.evaluate((el) => [el.querySelector('span').getBoundingClientRect().right, el.querySelector('.origin').getBoundingClientRect().left]);
    expect(pill - text, 'the pill sits right after the sentence').toBeLessThan(40);
  }
  const pills = Object.fromEntries(await page.locator('main section:has(.sec-hd .origin)').evaluateAll((l) => l.map((s) => [s.id, s.querySelector('.origin').textContent])));
  expect(pills).toEqual({ qa: 'Portfolio', operations: 'Portfolio', enablement: 'Real workflows', training: 'Real workflows', try: 'Portfolio', art: 'Side projects' });
  await expect(page.locator('#enablement .sub-l span').first()).toHaveText('Playbooks, simulators, and guidance modelled on real support teams.');
  await expect(page.locator('#training .sub-l span').first()).toHaveText('Onboarding curricula and hands-on sessions based on real tester ramp-ups.');
  await expect(page.locator('#art .sub-l span').first()).toHaveText('Interactive sound and visual experiments made outside of work.');
  await expect(page.locator('a.card .tagx, a.card.has-tag, a.card .origin')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/work-informed/i);
  await expect(page.locator('#about .proof-note')).toContainText('B2B software vendor');
  await expect(page.locator('body')).not.toContainText('planted');
});

test('sections run Operations, Enablement, QA Automation, Training, Projects, Art, and Customer Success is gone', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('main section').evaluateAll((s) => s.map((e) => e.id))).toEqual(['about', 'operations', 'enablement', 'qa', 'training', 'try', 'art']);
  await expect(page.locator('#success')).toHaveCount(0);
  await expect(page.locator('#rail')).not.toContainText('Customer Success');
  await expect(page.locator('#enablement a.card b')).toContainText(['Release to Knowledge Base', 'Triage Simulator', 'Success Enablement Playbook', 'One Change, Three Readers', 'Repeated Claim Finder', 'Omitted-Step Finder']);
});
