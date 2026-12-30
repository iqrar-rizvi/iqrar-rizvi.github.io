import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { DICT_HASH } from '../scripts/sample-look.mjs';

// The Schema Docs sample dictionary gets KPI cards, a Needs Attention strip, a sticky section bar with a filter, one shared sample-row legend,
// a Relationships toggle and a Missing Docs list from scripts/sample-dictionary.mjs. Every number is computed from the page's own tables,
// so these specs recount the tables in the browser and compare.
const DICT = '/assets/schema-docs/sample-dictionary.html';

// Count the page's own data in the browser.
const own = (page) => page.evaluate(() => {
  const secs = [...document.querySelectorAll('section.table')];
  const cols = secs.flatMap((s) => [...s.querySelectorAll('[aria-label^="Columns of"] tbody tr')]);
  const fks = secs.flatMap((s) => [...s.querySelectorAll('[aria-label^="Foreign keys of"] tbody tr')].map((r) => ({ child: s.querySelector('h3').textContent, parent: r.children[1].textContent.split(' (')[0] })));
  const names = new Set(secs.map((s) => s.querySelector('h3').textContent));
  return {
    objects: document.querySelectorAll('#overview-table tbody tr').length,
    sections: secs.length,
    tables: secs.filter((s) => /^Table/.test(s.querySelector('.meta').dataset.kind)).length,
    views: secs.filter((s) => /^View/.test(s.querySelector('.meta').dataset.kind)).length,
    columns: cols.length,
    undocumented: cols.filter((r) => r.querySelector('.flag')).map((r) => `${r.closest('section').querySelector('h3').textContent}.${r.children[0].textContent}`),
    fks: fks.length,
    broken: fks.filter((f) => !names.has(f.parent)).length,
    masked: [...new Set(secs.flatMap((s) => s.querySelector('.meta').dataset.masked.split(', ').filter(Boolean)))].length,
    noDocTables: secs.filter((s) => s.querySelector('.tdesc .flag')).map((s) => s.querySelector('h3').textContent),
  };
});

test('the four KPI chips match the page\'s own tables: objects, documented columns, broken foreign keys and masked columns', async ({ page }) => {
  await page.goto(DICT);
  const d = await own(page);
  const chip = (label) => page.locator('.kpis .kpi', { hasText: label });
  // open_orders is the 13th object: 12 tables plus 1 view, and the 55 columns include the view's 4.
  expect(d.objects).toBe(13);
  expect(d.sections).toBe(13);
  expect([d.tables, d.views]).toEqual([12, 1]);
  await expect(page.locator('.kpis .kpi')).toHaveCount(4);
  await expect(chip('Objects').locator('.value')).toHaveText(String(d.objects));
  await expect(chip('Objects')).toContainText(`${d.tables} tables and ${d.views} view`);
  await expect(chip('Documented Columns').locator('.value')).toHaveText(`${d.columns - d.undocumented.length} of ${d.columns}`);
  await expect(chip('Broken Foreign Keys').locator('.value')).toHaveText(String(d.broken));
  await expect(chip('Broken Foreign Keys')).toContainText(`of ${d.fks}`);
  await expect(chip('Masked Columns').locator('.value')).toHaveText(String(d.masked));
  expect(d.columns).toBe(55);
  expect(d.fks).toBe(11);
  expect(d.broken).toBe(1);
  expect(d.masked).toBe(2);
  // Compact chips, not full cards: all four fit in a row or two.
  const h = await page.locator('.kpis').evaluate((e) => e.getBoundingClientRect().height);
  expect(h).toBeLessThan(110);
});

test('the Needs Attention strip has one pill per missing description and the missing reference, and each pill jumps to the right place', async ({ page }) => {
  await page.goto(DICT);
  const d = await own(page);
  const strip = page.locator('section.na');
  const links = strip.locator('a');
  await expect(strip.locator('h2 .count')).toHaveText(String(d.undocumented.length + d.noDocTables.length + 1));
  await expect(links).toHaveCount(d.undocumented.length + d.noDocTables.length + 1);
  expect(d.undocumented.sort()).toEqual(['audit_log.note', 'bikes.frame_size', 'mechanics.nickname', 'parts.bin_location']);
  expect(d.noDocTables).toEqual(['loyalty_cards']);
  for (const [text, target] of [['loyalty_cards', '#t3'], ['audit_log.note', '#c-audit_log-note'], ['bikes.frame_size', '#c-bikes-frame_size'], ['mechanics.nickname', '#c-mechanics-nickname'], ['parts.bin_location', '#c-parts-bin_location'], ['loyalty_tiers', '#relationships']]) {
    const a = strip.locator('a', { hasText: text });
    await expect(a).toHaveAttribute('href', target);
    await a.click();
    await expect(page.locator(target)).toBeInViewport();
  }
  // A column pill lands on the row that carries the Needs A Description badge.
  await expect(page.locator('#c-parts-bin_location .flag')).toHaveText('Needs A Description');
  const box = await links.first().boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test('the filter input and status buttons narrow the tables, the overview rows and the jump list together', async ({ page }) => {
  await page.goto(DICT);
  const rows = page.locator('#overview-table tbody tr:not([hidden])');
  const secs = page.locator('section.table:not([hidden])');
  await expect(rows).toHaveCount(13);
  await page.locator('#dq').fill('order');
  // order_line_notes, order_lines, open_orders and repair_orders
  await expect(secs).toHaveCount(4);
  await expect(rows).toHaveCount(4);
  await expect(page.locator('nav[aria-label="Jump to a table"] li:not([hidden])')).toHaveCount(4);
  await expect(page.locator('#dcount')).toHaveText('Showing 4 Of 13 Objects');
  await page.locator('#dq').fill('zzz');
  await expect(secs).toHaveCount(0);
  await expect(page.locator('#dcount')).toContainText('No Objects Match');
  await page.locator('#dq').fill('');
  await page.getByRole('button', { name: /Needs Docs \(\d+\)/ }).click();
  await expect(page.getByRole('button', { name: /Needs Docs \(\d+\)/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(secs).toHaveCount(5);
  await expect(page.locator('#dcount')).toHaveText('Showing 5 Of 13 Objects');
  await page.getByRole('button', { name: /Broken Foreign Keys \(\d+\)/ }).click();
  await expect(secs).toHaveCount(1);
  await expect(secs.locator('h3')).toHaveText('loyalty_cards');
  // Typing an issue word works too.
  await page.getByRole('button', { name: /All \(\d+\)/ }).click();
  await page.locator('#dq').fill('masked');
  await expect(secs.locator('h3')).toHaveText('customers');
  // A pill whose target is filtered out clears the filter first, so the jump still lands.
  await page.locator('section.na a', { hasText: 'parts.bin_location' }).click();
  await expect(page.locator('#dq')).toHaveValue('');
  await expect(page.locator('#c-parts-bin_location')).toBeInViewport();
  await expect(page.locator('section.table[hidden]')).toHaveCount(0);
});

test('the sticky section bar links to Overview, Relationships, Tables and Missing Docs, and stays in view while scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(DICT);
  const bar = page.locator('nav.jump');
  await expect(bar.locator('a')).toHaveText(['Overview', 'Relationships', 'Tables', 'Missing Docs']);
  for (const id of ['overview', 'relationships', 'tables', 'missing']) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await page.evaluate(() => window.scrollTo(0, 2000));
  const y = (await bar.boundingBox()).y;
  expect(y).toBeGreaterThanOrEqual(0);
  expect(y).toBeLessThan(2);
  await bar.getByRole('link', { name: 'Missing Docs' }).click();
  await expect(page.locator('#missing')).toBeInViewport();
  await expect(page.locator('#missing ~ .scroll tbody tr')).toHaveCount(5);
});

test('the status filter buttons and the text filter live in the sticky bar itself, and the bar stays sticky and reachable at 600px and 390px', async ({ page }) => {
  for (const w of [1280, 600, 390]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto(DICT);
    const bar = page.locator('nav.jump');
    await expect(bar.locator('#dstatus button')).toHaveText([/All \(13\)/, /Needs Docs \(5\)/, /Broken Foreign Keys \(1\)/]);
    await expect(bar.locator('#dq')).toHaveCount(1);
    await page.evaluate(() => window.scrollTo(0, 3000));
    const box = await bar.boundingBox();
    expect(box.y, `bar at ${w}px`).toBeLessThan(2);
    expect(box.height, `bar at ${w}px`).toBeLessThan(150);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    // Still usable while scrolled: the filter narrows the tables from the sticky bar.
    await bar.locator('#dstatus button', { hasText: 'Broken Foreign Keys' }).click();
    await expect(page.locator('section.table:not([hidden])')).toHaveCount(1);
    await bar.locator('#dstatus button', { hasText: 'All (' }).click();
    await bar.locator('#dq').fill('suppl');
    await expect(page.locator('section.table:not([hidden])')).toHaveCount(2);
    for (const b of await bar.locator('#dq, #dstatus button, .jl a').all()) expect(Math.round((await b.boundingBox()).height)).toBeGreaterThanOrEqual(44);
  }
});

test('the sample-row legend appears once, under Overview, and not under each table', async ({ page }) => {
  await page.goto(DICT);
  const text = await page.locator('main').innerText();
  expect(text.match(/The first 3 rows/g)).toHaveLength(1);
  expect(text.match(/Text over 40 characters is cut/g)).toHaveLength(1);
  const html = fs.readFileSync(new URL(`..${DICT}`, import.meta.url), 'utf8');
  expect((html.match(/Masked columns show /g) || []).length).toBe(1);
  await expect(page.locator('#overview ~ #sample-note, h2#overview + #sample-note').first()).toContainText('Masked columns show ***');
});

test('each object is a collapsible card with one header line, and Columns open while Foreign Keys, Indexes and Sample Rows are collapsed', async ({ page }) => {
  await page.goto(DICT);
  const sec = page.locator('#t2');
  // Customers has no foreign keys: Columns (open), Indexes and Sample Rows.
  await expect(sec.locator('details.sec')).toHaveCount(3);
  await expect(sec.locator('details.sec summary')).toHaveText(['Columns (6)', 'Indexes (1)', 'Sample Rows (3)']);
  await expect(sec.locator('details.sec[open] summary')).toHaveText(['Columns (6)']);
  await expect(sec.locator('[aria-label="Columns of customers"]')).toBeVisible();
  await expect(sec.locator('[aria-label="Sample rows of customers"]')).toBeHidden();
  await sec.locator('summary', { hasText: 'Sample Rows' }).click();
  await expect(sec.locator('[aria-label="Sample rows of customers"] .mask')).toHaveCount(6);
  await expect(sec.locator('[aria-label="Sample rows of customers"] .mask').first()).toHaveText('***');
  // The foreign keys sit behind their own toggle with the coral + marker, and the toggle opens them.
  const fk = page.locator('#t3 details.sec', { hasText: 'Foreign Keys' });
  await expect(fk.locator('summary')).toHaveText('Foreign Keys (2)');
  await expect(fk).not.toHaveAttribute('open', '');
  expect(await fk.locator('summary').evaluate((e) => getComputedStyle(e, '::before').content)).toBe('"+"');
  await expect(fk.locator('[aria-label="Foreign keys of loyalty_cards"]')).toBeHidden();
  await fk.locator('summary').click();
  await expect(fk.locator('[aria-label="Foreign keys of loyalty_cards"]')).toBeVisible();
  expect(await fk.locator('summary').evaluate((e) => getComputedStyle(e, '::before').content)).toMatch(/\u2212/);
  // Both foreign key rows for loyalty_cards are there, with the missing table badged.
  await expect(fk.locator('.miss-b')).toHaveText('Table Is Missing');
});

test('table cards are collapsible with one metadata header line (kind, primary key, masked columns, issue badges) that stays visible when collapsed', async ({ page }) => {
  await page.goto(DICT);
  expect(await page.locator('.facts').count()).toBe(0);
  const card = (id) => page.locator(`#${id} details.tcard`);
  await expect(page.locator('details.tcard')).toHaveCount(13);
  const head = page.locator('#t2 details.tcard > summary');
  await expect(head.locator('h3')).toHaveText('customers');
  await expect(head.locator('.meta')).toHaveText('Kind: Table \u00b7 Primary Key: id \u00b7 Masked: email, postal_code');
  await expect(page.locator('#t3 details.tcard > summary .badges')).toContainText('Needs A Description');
  await expect(page.locator('#t3 details.tcard > summary .badges')).toContainText('Missing Reference');
  await expect(page.locator('#t5 details.tcard > summary .meta')).toContainText('Kind: View');
  // One line on a wide screen.
  await page.setViewportSize({ width: 1440, height: 900 });
  expect((await head.boundingBox()).height).toBeLessThan(60);
  // Collapse: the body goes, the header and badges stay.
  const loy = card('t3');
  await expect(loy).toHaveAttribute('open', '');
  await expect(page.locator('#t3 .tdesc')).toBeVisible();
  await loy.locator('> summary').click();
  await expect(loy).not.toHaveAttribute('open', '');
  await expect(page.locator('#t3 .tdesc')).toBeHidden();
  await expect(page.locator('#t3 > details > summary h3')).toBeVisible();
  await expect(page.locator('#t3 > details > summary .flag')).toBeVisible();
  await expect(page.locator('#t3 > details > summary .miss-b')).toBeVisible();
  // A Needs Attention link into a collapsed card opens it again.
  await page.locator('section.na a', { hasText: 'loyalty_cards' }).click();
  await expect(loy).toHaveAttribute('open', '');
  await expect(page.locator('#t3 .tdesc')).toBeVisible();
});

test('sqlite_autoindex rows are muted and grouped under an Automatic Indexes label, with named indexes first', async ({ page }) => {
  await page.goto(DICT);
  await page.locator('details.sec').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
  const auto = page.locator('tr.auto');
  const n = await auto.count();
  expect(n).toBeGreaterThan(0);
  for (const name of await auto.locator('td:first-child').allInnerTexts()) expect(name).toMatch(/^sqlite_autoindex_/);
  await expect(page.locator('tr:not(.auto):not(.grp) td:first-child', { hasText: /^sqlite_autoindex_/ })).toHaveCount(0);
  await expect(page.locator('tr.grp th')).toHaveCount(await page.locator('[aria-label^="Indexes of"]:has(tr.auto)').count());
  await expect(page.locator('tr.grp th').first()).toHaveText('Automatic Indexes');
  // Quieter text: lighter weight and a muted colour compared with a named index.
  const named = page.locator('[aria-label^="Indexes of"] tr:not(.auto):not(.grp) td:first-child').first();
  const q = await auto.first().locator('td:first-child').evaluate((e) => ({ w: getComputedStyle(e).fontWeight, c: getComputedStyle(e).color }));
  const nm = await named.evaluate((e) => ({ w: getComputedStyle(e).fontWeight, c: getComputedStyle(e).color }));
  expect(Number(q.w)).toBeLessThan(Number(nm.w));
  expect(q.c).not.toBe(nm.c);
  // In each Indexes table the label comes after every named row and before every automatic row.
  const order = await page.locator('[aria-label^="Indexes of"]:has(tr.grp)').first().locator('tbody tr').evaluateAll((rs) => rs.map((r) => (r.classList.contains('grp') ? 'g' : r.classList.contains('auto') ? 'a' : 'n')).join(''));
  expect(order).toMatch(/^n*ga+$/);
});

test('Relationships toggles between the plain text map, a diagram and a grouped list, and every view shows the missing loyalty_tiers reference', async ({ page }) => {
  await page.goto(DICT);
  const btn = (n) => page.locator('#relview button', { hasText: n });
  await expect(page.locator('#relview button')).toHaveText(['Plain Text', 'Diagram', 'Grouped By Parent']);
  await expect(btn('Plain Text')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#rel-text')).toBeVisible();
  await expect(page.locator('#rel-diagram')).toBeHidden();
  const lines = (await page.locator('#rel-text pre').innerText()).trim().split('\n');
  expect(lines).toHaveLength(11);
  expect(lines).toContain('loyalty_cards (tier_id) -> loyalty_tiers (id) (table is missing)');
  expect(lines[0]).toBe('bikes (customer_id) -> customers (id)');
  await btn('Diagram').click();
  await expect(btn('Diagram')).toHaveAttribute('aria-pressed', 'true');
  await expect(btn('Plain Text')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#rel-text')).toBeHidden();
  const svg = page.locator('svg.rel-svg');
  await expect(svg).toBeVisible();
  await expect(svg).toHaveAttribute('role', 'img');
  await expect(svg.locator('desc')).toContainText('11 foreign keys');
  await expect(svg.locator('desc')).toContainText('loyalty_tiers is referenced but missing, drawn dashed');
  await expect(svg.locator('path.e')).toHaveCount(11);
  // The missing reference is the one dashed coral line, with a text label and a text flag so colour is not the only signal.
  await expect(svg.locator('path.e.miss')).toHaveCount(1);
  const dash = await svg.locator('path.e.miss').evaluate((e) => ({ d: getComputedStyle(e).strokeDasharray, s: getComputedStyle(e).stroke }));
  expect(dash.d).not.toBe('none');
  expect(await svg.locator('path.e:not(.miss)').first().evaluate((e) => getComputedStyle(e).strokeDasharray)).toBe('none');
  await expect(svg.locator('g.nd.miss')).toContainText('loyalty_tiers');
  await expect(svg.locator('g.nd.miss')).toContainText('table is missing');
  await expect(svg.locator('text.el')).toContainText(['tier_id']);
  await expect(page.locator('ul.key')).toContainText('Dashed line: the parent table is missing');
  await btn('Grouped By Parent').click();
  await expect(page.locator('#rel-diagram')).toBeHidden();
  const g = page.locator('#rel-group li');
  await expect(g).toHaveCount(8);
  await expect(g.filter({ hasText: 'customers' })).toContainText('bikes (customer_id), loyalty_cards (customer_id)');
  await expect(g.filter({ hasText: 'loyalty_tiers' })).toContainText('Table Is Missing');
  await expect(g.filter({ hasText: 'loyalty_tiers' })).toContainText('loyalty_cards (tier_id)');
});

test('Needs A Description and Table Is Missing are badges with a symbol, and Required on a primary key is explained', async ({ page }) => {
  await page.goto(DICT);
  const flag = page.locator('#c-bikes-frame_size .flag');
  expect(await flag.evaluate((e) => getComputedStyle(e, '::before').content)).toContain('\u25B2');
  expect(await flag.evaluate((e) => getComputedStyle(e).borderTopLeftRadius)).not.toBe('0px');
  await page.locator('#rel-group').evaluate((e) => { e.hidden = false; });
  const miss = page.locator('#rel-group .miss-b');
  await expect(miss).toHaveText('Table Is Missing');
  expect(await miss.evaluate((e) => getComputedStyle(e, '::before').content)).toContain('\u2715');
  await expect(page.locator('#reqnote')).toContainText('INTEGER PRIMARY KEY');
  await expect(page.locator('#reqnote')).toContainText('never empty');
  const star = page.locator('#t1 a.req');
  await expect(star).toHaveAttribute('href', '#reqnote');
  await expect(star).toHaveAttribute('aria-label', /Required is No on a primary key/);
});

test('Copy Relationships copies the child -> parent block, announces Copied in a polite live region, and falls back to selecting the text', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.__copied = t; return Promise.resolve(); } } }); });
  await page.goto(DICT);
  const btn = page.getByRole('button', { name: 'Copy Relationships' });
  expect((await btn.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#copystate')).toHaveAttribute('aria-live', 'polite');
  await btn.click();
  await expect(page.locator('#copystate')).toHaveText('Copied');
  const copied = await page.evaluate(() => window.__copied);
  expect(copied.split('\n')).toHaveLength(11);
  expect(copied.split('\n')[2]).toBe('loyalty_cards (tier_id) -> loyalty_tiers (id) (table is missing)');
  expect(copied.split('\n')[0]).toBe('bikes (customer_id) -> customers (id)');
  // The Diagram and Grouped By Parent views are still there beside it.
  await expect(page.locator('#relview button')).toHaveText(['Plain Text', 'Diagram', 'Grouped By Parent']);
});

test('Copy Relationships falls back to selecting the text when the clipboard is not available', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }); document.execCommand = () => false; });
  await page.goto(DICT);
  await page.getByRole('button', { name: 'Copy Relationships' }).click();
  await expect(page.locator('#copystate')).toContainText('Press Ctrl+C');
  const norm = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
  expect(norm(await page.evaluate(() => getSelection().toString()))).toBe(norm(await page.locator('#relpre').innerText()));
});

test('copy rules: no banned wording, monospace only for identifiers, and the page script is allowed by the hash the policy lists', async ({ page }) => {
  const html = fs.readFileSync(new URL(`..${DICT}`, import.meta.url), 'utf8');
  expect(html).not.toMatch(/made[- ]up|invented|seeded|planted/i);
  const m = html.match(/<script>(\(function\(\)\{\nvar q=[\s\S]*?)<\/script>/);
  expect(m).not.toBeNull();
  expect(`'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`).toBe(DICT_HASH);
  expect(html).toContain(DICT_HASH);
  await page.goto(DICT);
  const family = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).fontFamily);
  for (const sel of ['#c-bikes-frame_size td:nth-child(1)', '#c-bikes-frame_size td:nth-child(2)', '#overview-table tbody a', '.kpi .note']) {
    const f = await family(sel);
    if (sel.startsWith('.kpi')) expect(f).toMatch(/^Roboto/); else expect(f).toMatch(/mono|Consolas|Menlo/i);
  }
  for (const sel of ['#c-bikes-frame_size td:nth-child(6)', '#overview-table tbody td:nth-child(4)', '.tcard .meta']) expect(await family(sel)).toMatch(/^Roboto/);
  await expect(page.locator('header.topbar')).toContainText('Read Only \u00b7 Mock Data');
});

for (const w of [1440, 1280, 390]) {
  test(`no sideways page scroll at ${w}px with every view open, in light and dark`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(DICT);
      for (const n of ['Diagram', 'Grouped By Parent', 'Plain Text']) {
        await page.locator('#relview button', { hasText: n }).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      }
      await page.locator('details.sec').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
    }
  });
}
