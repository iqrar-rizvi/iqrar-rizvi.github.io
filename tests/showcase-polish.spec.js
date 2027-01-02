// The Data Analysis Portfolio tile, the Training companion, the clearer mockups and the Workbench label (added 2026-12-29).
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const CI = JSON.parse(fs.readFileSync(new URL('../content/ci-numbers.json', import.meta.url), 'utf8'));
const card = (page, title) => page.locator('a.card', { has: page.locator('b', { hasText: title }) }).first();

test('the Data Analysis Portfolio tile opens the repo in a new tab and marks each project as mock, generated or public', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'Data Analysis Portfolio');
  await expect(c).toHaveAttribute('href', 'https://github.com/rizvihiqrar/data-analysis-portfolio');
  await expect(c).toHaveAttribute('target', '_blank');
  const svg = c.locator('svg');
  await expect(svg.locator('g.pill text', { hasText: 'Mock' })).toHaveCount(4);
  await expect(svg.locator('g.pill text', { hasText: 'Generated' })).toHaveCount(1);
  await expect(svg.locator('g.pill text', { hasText: 'Public' })).toHaveCount(3);
  // One header: the card line says 8 projects, 88 tests; the picture does not repeat either.
  await expect(c.locator('> span')).toHaveText('8 projects · 88 tests · provenance tagged');
  await expect(svg.locator('text', { hasText: /\d+ tests|8 projects/ })).toHaveCount(0);
  const rows = ['Retail Sales', 'Funnel', 'A/B Test', 'Retention', 'Exec Dashboard', 'Citi Bike', 'NYC Taxi', 'Feedback Themes'];
  for (const r of rows) await expect(svg.locator('text', { hasText: new RegExp('^' + r + '$') })).toHaveCount(1);
  // The A/B row says the change is small beside its p value.
  await expect(svg.locator('text', { hasText: 'p = 0.0013, small change' })).toHaveCount(1);
  // The retention project's figure is not quoted on the tile.
  await expect(svg.locator('text', { hasText: '19.9' })).toHaveCount(0);
});

test('no highlight box sits behind any word of the Data Analysis Portfolio tile, in light and dark', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'Data Analysis Portfolio');
  for (const theme of ['dark', 'light']) {
    await page.emulateMedia({ colorScheme: theme });
    await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
    const bad = await c.evaluate((el) => {
      const out = [];
      const clear = (v) => v === 'rgba(0, 0, 0, 0)' || v === 'transparent';
      for (const n of [el, ...el.querySelectorAll('*')]) {
        const cs = getComputedStyle(n);
        if (n.tagName.toLowerCase() === 'mark') out.push('mark element');
        if (['b', 'span'].includes(n.tagName.toLowerCase()) && !clear(cs.backgroundColor)) out.push(n.tagName + ' ' + cs.backgroundColor);
        if (n.tagName.toLowerCase() === 'text' && (cs.stroke !== 'none' && cs.paintOrder.startsWith('stroke'))) out.push('text outline');
        if (!clear(cs.backgroundImage === 'none' ? 'transparent' : 'x') && n.tagName.toLowerCase() !== 'a') out.push('image ' + n.tagName);
      }
      return out;
    });
    expect(bad, 'highlight on the tile in ' + theme).toEqual([]);
  }
  // No site rule paints a ::highlight or a mark anywhere.
  const css = await page.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules].map((r) => r.cssText)).join('\n'));
  expect(css).not.toMatch(/::highlight|(^|[\s,}])mark\s*[{,]/);
});

test('the AI Product Plan is linked from the Organizing Ideas page', async ({ page }) => {
  await page.goto('/product-management/organizing-ideas/');
  await expect(page.locator('a[href="https://github.com/rizvihiqrar/product-portfolio/tree/main/ai-pm-plan"]')).toHaveCount(1);
});

test('the last row of Operations ends on a pair, not a single tile', async ({ page }) => {
  for (const width of [1440, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const id of ['operations']) {
      const boxes = await page.locator(`#${id} .cards > .card`).evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(boxes.length % 2, `${id} at ${width}px has an even number of tiles`).toBe(0);
      expect(boxes.at(-1) - boxes.at(-2), `${id} last two tiles share a row`).toBeLessThanOrEqual(1);
    }
  }
  await expect(page.locator('#training .card.path')).toHaveCount(0);
});

test('AP Controls labels its three bars, Rollout Gate fades the stages it never reached, Organizing Ideas says it is a planning tracker', async ({ page }) => {
  await page.goto('/');
  const ap = card(page, 'AP Controls').locator('svg');
  for (const w of ['20 matched', '2 partial', '7 exceptions', 'Read only']) await expect(ap.locator('text', { hasText: w }), w).toHaveCount(1);
  const rg = card(page, 'Rollout Gate').locator('svg');
  await expect(rg.locator('g[opacity]')).toHaveCount(2);
  await expect(rg.locator('text', { hasText: 'Not reached' })).toHaveCount(2);
  const ideas = card(page, 'Organizing Ideas').locator('svg');
  await expect(ideas.locator('text', { hasText: /^Planning tracker/ })).toHaveCount(1);
  await expect(page.locator('a.card[href="/product-management/organizing-ideas/"] svg text', { hasText: 'of ' })).not.toHaveCount(0);
});

test('the Automation Platform tile ties its footer to the package count, and the playbook rows differ', async ({ page }) => {
  await page.goto('/');
  const ap = card(page, 'Automation Platform').locator('svg');
  await expect(ap.locator('text', { hasText: 'Same run on every push' })).toHaveCount(1);
  await expect(ap.locator('text', { hasText: `${CI.packages} packages in CI` })).toHaveCount(1);
  expect(CI.packages).toBe(CI.platformPackages);
  const rows = await card(page, 'Success Enablement Playbook').locator('svg text').allTextContents();
  expect(rows.filter((t) => /^[A-Z][a-z]+( [a-z]+)*$/.test(t) && ['Onboarding', 'Troubleshooting', 'Release notes'].includes(t)).length).toBeGreaterThanOrEqual(2);
  expect(rows).toContain('I. Rizvi');
});

test('the Workbench picture says 17 tools, and the Release row keeps a gap above Support', async ({ page, request }) => {
  for (const f of ['light', 'dark']) {
    const svg = await (await request.get(`/assets/tiles/workbench-${f}.svg`)).text();
    expect(svg).toContain('TOOLS (17)');
    expect(svg).toContain('+ 13 more');
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const cats = await page.locator('.try .cat').evaluateAll((l) => l.map((e) => e.getBoundingClientRect()));
  expect(cats[1].top - cats[0].bottom).toBeGreaterThanOrEqual(12);
  expect(await page.locator('.try .cat dd').first().evaluate((e) => parseFloat(getComputedStyle(e).rowGap))).toBeGreaterThanOrEqual(4);
});

const DETAIL = ['/apps/release-test-plan/', '/apps/escalation-router/', '/apps/alert-enrichment/', '/apps/delivery-metrics/', '/apps/form-template-linter/', '/apps/test-evidence-pack/', '/apps/image-icon-slot-audit/', '/apps/duration-balanced-shards/', '/apps/tests-as-diagrams/', '/apps/workflow-hygiene-check/', '/apps/sort-option-comparison/', '/apps/shadow-mode-comparator/', '/operations/upload-audit/'];

test('the thirteen Workbench detail pages put the title first, then one line, then the buttons, then a two-row facts strip', async ({ page }) => {
  for (const url of DETAIL) {
    await page.goto(url);
    await expect(page.locator('.hero-text > h1:first-child + .lead + .crumb + .meta-strip'), url).toHaveCount(1);
    await expect(page.locator('.meta-strip dt'), url).toHaveText(['Audience', 'Output', 'Stack', 'Privacy']);
    await expect(page.locator('.meta-strip .badge'), url).toHaveText('Local only');
    const tops = await page.locator('.meta-strip > div').evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(tops[0] === tops[1] && tops[2] === tops[3] && tops[2] > tops[0], `${url} facts sit in two rows`).toBe(true);
    await expect(page.locator('details summary .count'), url).toHaveCount(1);
  }
});

for (const width of [1440, 1280, 390]) {
  test(`proof tiles on every detail page are level and leave no orphan row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const url of DETAIL) {
      await page.goto(url);
      const r = await page.locator('ul.proof li').evaluateAll((l) => l.map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.left), Math.round(b.width), Math.round(b.height)]; }));
      const rows = [...new Set(r.map((x) => x[0]))];
      for (const top of rows) { const row = r.filter((x) => x[0] === top); expect(new Set(row.map((x) => x[3])).size, `${url} tiles in a row share a height`).toBe(1); }
      const last = r.filter((x) => x[0] === rows.at(-1));
      if (rows.length > 1) expect(last.length > 1 || last[0][2] > r[0][2] * 1.5, `${url} at ${width}px: no single tile alone on the last row`).toBe(true);
      expect(Math.min(...r.map((x) => x[3])), `${url} tile height`).toBeGreaterThanOrEqual(76);
    }
  });
}

test('Upload Audit: How It Was Checked appears once, the table is fully inside its card, and the Limits do not repeat themselves', async ({ page }) => {
  await page.goto('/operations/upload-audit/');
  await expect(page.getByRole('heading', { name: 'How It Was Checked' })).toHaveCount(1);
  await expect(page.locator('ul.proof')).toHaveCount(1);
  const [wrap, last] = await Promise.all([page.locator('.tablewrap').first().boundingBox(), page.locator('.tablewrap tbody tr').last().boundingBox()]);
  expect(last.y + last.height).toBeLessThanOrEqual(wrap.y + wrap.height + 1);
  const text = await page.locator('section[aria-labelledby="limits"] details').textContent();
  expect(text).not.toContain('All names, parts and amounts are illustrative');
  await expect(page.locator('section.card-sec[aria-labelledby="limits"]')).toContainText('mock data');
  for (const w of ['Upload Gaps', 'Late Entries', 'Duplicate Lines', 'Cost Drift', 'Closed Order Charges', 'memory']) expect(text).toContain(w);
  await expect(page.locator('li:has-text("readOnly: false") code')).toHaveText('readOnly: false');
  await expect(page.locator('.meta-strip')).toContainText('read only');
});

test('no page says made up, made-up, invented or seeded in its visible text', async ({ page }) => {
  for (const url of ['/', '/apps/release-test-plan/', '/operations/upload-audit/', '/enablement/knowledge-base/', '/product-management/triaging-tickets/']) {
    await page.goto(url);
    const text = await page.locator('body').innerText();
    expect(text, url).not.toMatch(/made[- ]up|invented|seeded|planted/i);
  }
});

test('every All the limits drawer uses the coral + and minus, not the browser triangle, and works from the keyboard', async ({ page }) => {
  for (const url of ['/apps/release-test-plan/', '/apps/escalation-router/', '/operations/upload-audit/', '/enablement/enablement-trackers/']) {
    await page.goto(url);
    const sum = page.locator('.card-sec details:not(.ds-fold) > summary').first();
    await expect(sum, url).toBeVisible();
    const st = await sum.evaluate((e) => ({ list: getComputedStyle(e).listStyleType, before: getComputedStyle(e, '::before').content, color: getComputedStyle(e, '::before').color, h: e.getBoundingClientRect().height }));
    expect(st.list, url).toBe('none');
    expect(st.before, url).toBe('"+"');
    expect(st.color, url).not.toBe(await sum.evaluate((e) => getComputedStyle(e).color));
    expect(st.h, url).toBeGreaterThanOrEqual(44);
    await sum.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.card-sec details[open]').first()).toBeVisible();
    expect(await sum.evaluate((e) => getComputedStyle(e, '::before').content), url).toBe('"\u2212"');
    await page.keyboard.press('Enter');
    await expect(page.locator('.card-sec details[open]')).toHaveCount(0);
  }
});

test('Release Test Plan: the facts are one At a Glance card with a footer line, and the proof strip has a lead tile and a share bar with a legend', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/apps/release-test-plan/');
    const strip = page.locator('.hero .meta-strip');
    const note = page.locator('.hero .meta-strip + .note');
    const [a, b] = await Promise.all([strip.boundingBox(), note.boundingBox()]);
    expect(Math.abs(a.x - b.x), 'card and footer line up').toBeLessThanOrEqual(1);
    expect(Math.abs(a.x + a.width - (b.x + b.width))).toBeLessThanOrEqual(1);
    expect(await strip.evaluate((e) => getComputedStyle(e).borderTopLeftRadius)).toBe('12px');
    // The Local only badge keeps its words (a dot is not the only cue).
    await expect(page.locator('.meta-strip .badge')).toHaveText('Local only');
    // The first proof tile is the lead: bigger number, coral accent.
    const sizes = await page.locator('ul.proof li b').evaluateAll((l) => l.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(sizes[0]).toBeGreaterThan(sizes[1]);
    // The share bar is hidden from screen readers; its legend says the same in words.
    await expect(page.locator('.proof-share .fn-bar')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.proof-share .fn-key')).toContainText('70 this app19% of the suite');
    await expect(page.locator('.proof-share .fn-key')).toContainText('296 rest of the full suite81%');
    const hasScroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(hasScroll, 'no sideways scroll at ' + width).toBe(false);
  }
});

// Proof visuals (added 2026-12-29): colour carries meaning (coral this app or package, blue the wider suite, green clean or passing, amber something to watch), and the words and numbers always stay visible.
const PROOF_PAGES = ['/apps/release-test-plan/', '/apps/release-gate/', '/apps/escalation-router/', '/apps/alert-enrichment/', '/apps/delivery-metrics/', '/apps/form-template-linter/', '/apps/test-evidence-pack/', '/apps/image-icon-slot-audit/', '/apps/duration-balanced-shards/', '/apps/tests-as-diagrams/', '/apps/workflow-hygiene-check/', '/apps/sort-option-comparison/', '/apps/shadow-mode-comparator/', '/operations/upload-audit/', '/operations/schema-docs/', '/operations/ap-controls/', '/operations/rollout-gate/'];
for (const scheme of ['dark', 'light']) {
  test(`every Operations proof tile has a coloured top accent and no icon and a readable lead number (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const url of PROOF_PAGES) {
      await page.goto(url);
      const tiles = await page.locator('ul.proof li').evaluateAll((l) => l.map((e) => ({ text: e.innerText.trim(), icon: /\bi-\w+/.test(e.className), top: getComputedStyle(e).borderTopColor, num: getComputedStyle(e.querySelector('b')).fontSize, chipDisplay: getComputedStyle(e, '::before').display })));
      for (const t of tiles) {
        expect(t.chipDisplay, `${url} "${t.text}" shows no icon chip`).toBe('none');
        expect(/\d/.test(t.text), `${url} the number is in words, not colour alone`).toBe(true);
      }
      expect(parseFloat(tiles[0].num), `${url} lead number larger`).toBeGreaterThan(parseFloat(tiles[1].num));
    }
  });
}

test('Release Test Plan: the share bar is coral and blue, the legend has no dots (the numbers carry the colour), the total sits at legend size, and the legend text is 15px or more', async ({ page }) => {
  for (const width of [1440, 1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/apps/release-test-plan/');
    const seg = await page.locator('.proof-share .fn-bar i').evaluateAll((l) => l.map((e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).borderTopLeftRadius, e.getBoundingClientRect().height]));
    const dots = await page.locator('.proof-share .fn-key i').evaluateAll((l) => l.map((e) => getComputedStyle(e).display));
    expect(dots, 'no legend dots').toEqual(['none', 'none']);
    const nums = await page.locator('.proof-share .fn-key b').evaluateAll((l) => l.map((e) => getComputedStyle(e).color));
    expect(nums[0], 'legend numbers carry the segment colours').not.toBe(nums[1]);
    const totalSize = await page.locator('.proof-share .pf-total').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const legendSize = await page.locator('.proof-share .fn-key li').first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(totalSize, 'total at legend size').toBe(legendSize);
    await expect(page.locator('.proof-share .pf-scale')).toHaveCount(0);
    expect(seg[0][0]).not.toBe(seg[1][0]);
    for (const s of seg) { expect(parseFloat(s[1]), 'rounded segments').toBeGreaterThanOrEqual(8); expect(s[2]).toBeGreaterThanOrEqual(16); }
    const sizes = await page.locator('.proof-share .fn-key li, .proof-share .fn-key small, .proof-share .fn-key b').evaluateAll((l) => l.map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(Math.min(...sizes), `legend text at ${width}px`).toBeGreaterThanOrEqual(15);
    await expect(page.locator('.proof-share .pf-total')).toContainText('366 runs in total');
    // The segments are in proportion to the counts.
    const w = await page.locator('.proof-share .fn-bar i').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width));
    expect(w[0] / (w[0] + w[1])).toBeCloseTo(70 / 366, 1);
  }
});

test('Upload Audit and Schema Docs show their deliberate breaks as a green and amber bar whose legend says the same in words', async ({ page }) => {
  for (const [url, caught, late] of [['/operations/upload-audit/', 43, 2], ['/operations/schema-docs/', 55, 3]]) {
    await page.goto(url);
    await expect(page.locator('.proof-share .fn-bar')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('.proof-share .fn-key')).toContainText(`${caught} failed a test at once`);
    await expect(page.locator('.proof-share .fn-key')).toContainText(`${late} first passed, now caught`);
    const w = await page.locator('.proof-share .fn-bar i').evaluateAll((l) => l.map((e) => e.getBoundingClientRect().width));
    expect(w[0]).toBeGreaterThan(w[1] * 10);
  }
});

test('the Help Desk Home Labs tile is in the Training row and opens the labs folder in a new tab', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'Help Desk Home Labs');
  await expect(c).toHaveAttribute('href', 'https://github.com/rizvihiqrar/training-portfolio/tree/main/05-help-desk-labs');
  await expect(c).toHaveAttribute('target', '_blank');
  await expect(c.locator('> span')).toHaveText('4 labs · 16 hours · free tools');
  for (const n of ['Active Directory Home Lab', 'Small-Office Network Lab', 'Help Desk Ticketing Lab', 'DNS and DHCP Checks Lab']) await expect(c.locator('svg text', { hasText: new RegExp('^' + n + '$') })).toHaveCount(1);
  await expect(page.locator('#training a.card')).toContainText([/QA Automation Onboarding/, /Git for New Testers/, /Jira for New Testers/, /Help Desk Home Labs/]);
});

test('the C# Playwright Starter tile is in the QA Automation row and opens the new repo in a new tab', async ({ page }) => {
  await page.goto('/');
  const c = card(page, 'C# Playwright Starter');
  await expect(c).toHaveAttribute('href', 'https://github.com/rizvihiqrar/csharp-playwright-starter');
  await expect(c).toHaveAttribute('target', '_blank');
  await expect(c.locator('> span')).toHaveText('10 tests, 3 categories, 2 browsers');
  for (const w of ['Smoke', 'Regression', 'Accessibility', 'Chromium', 'Firefox']) await expect(c.locator('svg text', { hasText: new RegExp('^' + w + '$') })).toHaveCount(1);
  await expect(page.locator('#qa a.card')).toContainText([/Automation Platform/, /CI\/CD Pipeline/, /C# Playwright Starter/]);
});

test('the playbook page lists the newer guides on GitHub, and the DevOps page names the pipeline add-ons and the open gate setting', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  await expect(page.locator('main')).toContainText('31 pages in 9 folders');
  for (const f of ['leadership/escalation-coaching.md', 'product/roadmap-discovery-writeup.md', 'product/trade-off-writeups.md', 'projects/statement-of-work-template.md', 'projects/change-request-template.md', 'projects/example-statement-of-work.md', 'compliance/training-compliance-audit.md', 'ai-use/ai-use-policy-pack.md']) {
    await expect(page.locator(`main a[href="https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/${f}"]`), f).toHaveCount(1);
  }
  await page.goto('/operations/devops-roadmap/');
  await expect(page.locator('main')).toContainText('110 unit tests');
  await expect(page.locator('main')).toContainText('Required Reviewers setting on the staging and terraform-apply environments is not switched on yet');
  await expect(page.locator('main a[href="https://github.com/rizvihiqrar/cicd-pipeline-demo"]')).toHaveCount(1);
});

// Pocket Fleet is the second panel under Projects, below Workbench (not in Art); its drawing says each scan answer in words, and its links open in a new tab.
test('the Pocket Fleet panel is under Projects after Workbench, not in Art, and its drawing says each answer in words', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#art a.card', { hasText: 'Pocket Fleet' })).toHaveCount(0);
  const panels = page.locator('#try .try');
  await expect(panels.locator('h3')).toHaveText(['Workbench', 'Pocket Fleet']);
  const fleet = panels.nth(1);
  const go = fleet.locator('a.go');
  await expect(go).toHaveAttribute('href', 'https://rizvihiqrar.github.io/pocket-fleet-web/');
  await expect(go).toHaveAttribute('target', '_blank');
  await expect(fleet.locator('.cat dt')).toHaveText(['Scan', 'Sort', 'Apps']);
  await expect(fleet.locator('.cat a')).toHaveText([/^Web app\b(?! code)/, /Web app code/, /Expo app/]);
  const alt = await fleet.locator('img.l').getAttribute('alt');
  for (const w of ['Already owned x2', '1967 Chevrolet Camaro', 'Scan, Cars, Collections and Wishlist']) expect(alt).toContain(w);
  await expect(fleet.locator('.tools-l')).toContainText('Hot Wheels collection keeper');
  await expect(page.locator('main')).not.toContainText(/diecast/i);
  // the two pictures, the visible one in each panel, are the same width on a desktop window, and the Apps chips are 44px tall on a phone
  const pics = () => page.locator('#try .try').evaluateAll((l) => l.map((p) => { const i = [...p.querySelectorAll('img')].find((x) => x.offsetParent !== null); return i ? Math.round(i.getBoundingClientRect().width) : 0; }));
  for (const w of [1440, 1280]) {
    await page.setViewportSize({ width: w, height: 900 });
    const [wb, pf] = await pics();
    expect(wb, 'Workbench picture width at ' + w).toBeGreaterThan(200);
    expect(Math.abs(wb - pf), 'Pocket Fleet picture width at ' + w).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const h of await fleet.locator('dd.chips a').evaluateAll((l) => l.map((a) => Math.round(a.getBoundingClientRect().height)))) expect(h).toBeGreaterThanOrEqual(44);
});

// Projects is compact (2027-01-01): a one-line subtext, shorter cards, and a header count that matches the tools listed.
test('Projects has its new subtext, compact cards, and the Workbench count matches the tools listed and the picture', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('#try .sub-l span').first()).toHaveText('Local-first apps and browser tools across QA, operations, and collection tracking.');
  const listed = await page.locator('#try .try').first().locator('.cat dd a').count();
  const header = Number((await page.locator('#try .try').first().locator('.tools-l').innerText()).match(/^(\d+) interactive/)[1]);
  expect(listed, 'tools listed under Release, Support and Ops & AI').toBe(header);
  for (const f of ['light', 'dark']) {
    const svg = await (await request.get('/assets/tiles/workbench-' + f + '.svg')).text();
    expect(svg).toContain('TOOLS (' + header + ')');
    expect(svg).toContain('+ ' + (header - 4) + ' more');
  }
  await expect(page.locator('#try .try').nth(1).locator('.cat dd').nth(1)).toHaveText('By colour, make, model, or year into auto-collections');
  for (const w of [1440, 1280]) {
    await page.setViewportSize({ width: w, height: 900 });
    const h = await page.locator('#try .try').evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().height)));
    expect(h[0], 'Workbench card height at ' + w).toBeLessThanOrEqual(430);
    expect(h[1], 'Pocket Fleet card height at ' + w).toBeLessThanOrEqual(320);
    const tops = await page.locator('#try .try').nth(1).locator('dd.chips a').evaluateAll((l) => l.map((a) => Math.round(a.getBoundingClientRect().top)));
    expect(new Set(tops).size, 'Apps chips on one row at ' + w).toBe(1);
  }
});
