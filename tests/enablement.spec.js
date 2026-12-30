import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const GUIDES = [
  '/enablement/playbook/onboarding/30-day-ramp/',
  '/enablement/playbook/onboarding/customer-migration-playbook/',
  '/enablement/playbook/onboarding/discovery-call-guide/',
  '/enablement/playbook/release-notes/2026-10-reminder-snooze/',
  '/enablement/playbook/release-notes/2026-11-saved-filters/',
  '/enablement/playbook/troubleshooting/cannot-sign-in/',
  '/enablement/playbook/troubleshooting/reminders-not-arriving/',
  '/enablement/playbook/troubleshooting/web-troubleshooting-for-support/',
];
const LESSON = '/enablement/safe-import/';
const PAGES = ['/enablement/playbook/', '/enablement/playbook/changelog/', '/enablement/release-to-kb/', LESSON, ...GUIDES];

for (const url of PAGES) {
  test(`${url} has the note, one heading and no sideways scroll at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    if (GUIDES.includes(url) || url === LESSON || url.endsWith('/changelog/')) {
      // One compact row: the demo product and the drafting note are two of its pills, and no sentence is left at the top or foot.
      await expect(page.locator('.note, .fine')).toHaveCount(0);
      await expect(page.locator('.prose > .meta .pills')).toContainText('Demo: Tasklane');
      await expect(page.locator('.prose > .meta .pills')).toContainText('Drafted with Claude, reviewed by Iqrar');
    } else if (url.endsWith('/release-to-kb/') || url === '/enablement/playbook/') {
      // The note and the demo disclosure are two of the meta pills here.
      await expect(page.locator('.note')).toHaveCount(0);
      await expect(page.locator('.hero .pills')).toContainText('Demo: Tasklane');
      await expect(page.locator('.hero .pills')).toContainText('Drafted with Claude, reviewed by Iqrar');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#enablement');
  });
  for (const scheme of ['light', 'dark']) {
    test(`${url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('Enablement cards open the playbook, the workflow page and the live simulator', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#enablement a.card[href="/enablement/playbook/"]')).toHaveCount(1);
  await expect(page.locator('#enablement a.card[href="/enablement/release-to-kb/"]')).toHaveCount(1);
  await expect(page.locator('#enablement a.card[href="https://rizvihiqrar.github.io/success-enablement-playbook/"]')).toHaveCount(1);
});

test('the playbook page lists every guide with owner, review date and version', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  for (const g of GUIDES) await expect(page.locator(`main a[href="${g}"]`)).toHaveCount(1);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(8);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])').first()).toContainText('Tasklane 4.');
});

test('Your First Safe Import is a practice lesson: linked from the migration playbook and the playbook page, with the At a Glance table and the repository guide, and not counted as a guide', async ({ page }) => {
  await page.goto('/enablement/playbook/onboarding/customer-migration-playbook/');
  await page.locator('main a[href="/enablement/safe-import/"]').click();
  await expect(page).toHaveURL(/\/enablement\/safe-import\/$/);
  await expect(page.locator('h1')).toHaveText('Your First Safe Import');
  await expect(page.locator('th[colspan="2"]')).toHaveText('At a Glance');
  await expect(page.locator('main a.ext[href$="/playbook/onboarding/safe-import/first-safe-import.md"]').first()).toHaveAttribute('target', '_blank');
  await expect(page.locator('main .proof')).toContainText('12');
  await expect(page.locator('main .proof')).toContainText('99');
  await page.goto('/enablement/playbook/');
  await expect(page.locator('main a[href="/enablement/safe-import/"]')).toHaveCount(1);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(8);
});

test('guide pages show their details, link to other guides on this site, and link to the source', async ({ page }) => {
  await page.goto('/enablement/playbook/onboarding/30-day-ramp/');
  await expect(page.locator('.meta')).toContainText('Owner: Iqrar Rizvi');
  await expect(page.locator('.meta')).toContainText('Applies to: Tasklane 4.2');
  await expect(page.locator('main a[href="/enablement/playbook/troubleshooting/reminders-not-arriving/"]').first()).toBeVisible();
  await expect(page.locator('.meta a.ext')).toHaveAttribute('href', /github\.com\/rizvihiqrar\/success-enablement-playbook\/blob\/main\/playbook\/onboarding\/30-day-ramp\.md$/);
  expect(await page.locator('input[type="checkbox"]').count()).toBe(0);
  await page.locator('main a[href="/enablement/playbook/troubleshooting/reminders-not-arriving/"]').first().click();
  await expect(page).toHaveURL(/reminders-not-arriving\/$/);
});

test('the workflow page shows the real workflow file and an example issue', async ({ page }) => {
  await page.goto('/enablement/release-to-kb/');
  await expect(page.locator('pre code.language-yaml')).toContainText('name: Release To Knowledge Base');
  await expect(page.locator('pre code.language-yaml')).toContainText("contains(github.event.pull_request.labels.*.name, 'customer-facing')");
  const blocks = page.locator('pre code.language-markdown');
  await expect(blocks).toHaveCount(3);
  await expect(blocks.nth(0)).toContainText('Missing in the pull request. Ask the author.');
  await expect(blocks.nth(1)).toContainText('## What To Tell Customers');
  await expect(blocks.nth(2)).toContainText('Review Checklist');
  expect(await page.locator('main').innerText()).not.toContain('{{file:');
});

test('each guide has a few words under its link, and the three parts say where their link goes', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  const notes = page.locator('main td small');
  await expect(notes).toHaveCount(8);
  for (const t of await notes.allInnerTexts()) expect(t.length).toBeGreaterThan(10);
  for (const name of ['Jump to the guides', 'See the workflow', 'Open the simulator']) {
    await expect(page.getByRole('link', { name })).toHaveCount(1);
  }
});

test('a guide has a breadcrumb, opens its source in a new tab from the top line, and ends with a previous and next strip', async ({ page }) => {
  await page.goto('/enablement/playbook/troubleshooting/reminders-not-arriving/');
  await expect(page.locator('.crumb a')).toHaveText(['Enablement', 'Playbook']);
  const top = page.locator('.meta a.ext');
  await expect(top).toHaveAttribute('target', '_blank');
  await expect(top).toHaveAttribute('rel', /noopener/);
  await expect(top).toContainText('View source');
  await expect(page.locator('.source')).toHaveCount(0);
  const strip = page.locator('.pager a');
  await expect(strip).toHaveText([/Previous: One Change, Three Readers/, /Source: GitHub Markdown/, /Next: Release to Knowledge Base/]);
  await expect(strip.nth(1)).toHaveAttribute('target', '_blank');
  await expect(strip.nth(1)).toHaveAttribute('rel', /noopener/);
  await strip.first().click();
  await expect(page).toHaveURL(/\/writing\/reminder-snooze\/$/);
});

test('the guides step through in playbook order, and the first and last have one neighbour', async ({ page }) => {
  await page.goto('/enablement/playbook/onboarding/30-day-ramp/');
  const first = await page.locator('.pager a').allTextContents();
  expect(first.some((t) => /Previous/.test(t))).toBe(false);
  expect(first.some((t) => /Next: /.test(t))).toBe(true);
  await page.locator('.pager .next').click();
  await expect(page.locator('.pager .prev')).toContainText('30-Day Ramp');
});

test('the workflow page scans fast: meta pills, a four-step strip, closed examples, and code that wraps', async ({ page }) => {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/enablement/release-to-kb/');
    await expect(page.locator('.hero .pills li')).toHaveText(['Demo: Tasklane', 'Trigger: customer-facing PR', 'Human gate: owner review', 'Drafted with Claude, reviewed by Iqrar']);
    await expect(page.locator('.kbflow li b')).toHaveText(['PR', 'Draft issue', 'Owner review', 'Guides updated']);
    await expect(page.getByRole('heading', { name: 'How It Works & Guardrails' })).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'What Happens' })).toHaveCount(0);
    // The template and the example are closed by default; the workflow file stays open and shows its two permissions.
    for (const d of await page.locator('details.ds-fold').all()) await expect(d).not.toHaveAttribute('open', '');
    await expect(page.locator('pre code.language-yaml')).toContainText('contents: read');
    await expect(page.locator('pre code.language-yaml')).toContainText('issues: write');
    await page.locator('details.ds-fold').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
    const spill = await page.locator('pre').evaluateAll((l) => l.map((p) => p.scrollWidth - p.clientWidth));
    expect(Math.max(...spill)).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('the X link in the header is the X logo, not a cross that looks like a close button', async ({ page }) => {
  await page.goto('/');
  const path = await page.locator('header.site a[href*="x.com"] path').getAttribute('d');
  expect(path).not.toBe('M4 4l16 16M20 4L4 20');
  expect(path.length).toBeGreaterThan(80);
  await expect(page.locator('header.site a[href*="x.com"]')).toHaveAttribute('aria-label', /^X /);
});

test('every playbook page has the same header, and the facts agree', async ({ page }) => {
  const seen = new Set();
  for (const url of PAGES) {
    await page.goto(url);
    const h = await page.evaluate(() => {
      const b = document.querySelector('header.site .brand'), cs = getComputedStyle(b);
      return JSON.stringify({ name: b.textContent, size: cs.fontSize, weight: cs.fontWeight, spacing: cs.letterSpacing, icons: [...document.querySelectorAll('header.site .ic > *')].map((e) => e.id || e.getAttribute('aria-label') || e.title) });
    });
    seen.add(h);
  }
  expect(seen.size).toBe(1);
  // Release 4.1 has one date, on its page and in the changelog.
  await page.goto('/enablement/playbook/release-notes/2026-10-reminder-snooze/');
  const day = (await page.locator('main').innerText()).match(/Released (\d{4}-\d\d-\d\d)/)[1];
  await page.goto('/enablement/playbook/changelog/');
  await expect(page.locator('main')).toContainText(day + ': Release 4.1');
  // One spelling: practice, never practise, on the playbook pages.
  for (const url of PAGES) { await page.goto(url); expect(await page.locator('main').innerText()).not.toMatch(/practis/i); }
});

// Enablement Trackers (a platform package) and the Support Knowledge Base Starter (a playbook piece): each has a tile, a page built like the Operations package pages,
// and a checked-in sample. The numbers must match the package README and TECHNICAL.md and the playbook README.
const PIECES = [
  { title: 'Enablement Trackers', url: '/enablement/enablement-trackers/', source: 'qa-automation-platform/tree/main/packages/enablement-trackers', repoLabel: /View Package And Proofs/, sample: '/assets/enablement-trackers/sample/index.html', proof: ['625', '16 of 16', '4 of 4', '42'], rows: 11 },
  { title: 'Support Knowledge Base Starter', url: '/enablement/knowledge-base/', source: 'success-enablement-playbook/tree/main/playbook/knowledge-base', repoLabel: /View The Guide And Proofs/, sample: '/assets/knowledge-base/sample-search.html', proof: ['60', '159', '9 of 9', '15'], rows: 9 },
];

for (const p of PIECES) {
  test(`${p.title} has a tile in Enablement that opens its page`, async ({ page }) => {
    await page.goto('/');
    const card = page.locator(`#enablement a.card[href="${p.url}"]`);
    await expect(card).toHaveCount(1);
    await expect(card.locator('b')).toContainText(p.title);
    await card.click();
    await expect(page).toHaveURL(new RegExp(`${p.url}$`));
  });

  test(`${p.title}: the page has its four sections, the numbers that match the source, and two buttons that open in a new tab`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(p.url);
    await expect(page.locator('h1')).toHaveText(p.title);
    await expect(page.locator('.note')).toHaveText('Built with Claude and reviewed by me. Every example is illustrative.');
    expect(await page.locator('article h2').allTextContents()).toEqual(['The Problem', 'How It Decides', 'How It Was Checked', 'Limits']);
    await expect(page.locator('main')).toHaveAttribute('data-sec', 'enablement');
    await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#enablement');
    const sample = page.getByRole('link', { name: /Open The Sample Report/ });
    await expect(sample).toHaveAttribute('href', p.sample);
    await expect(sample).toHaveAttribute('target', '_blank');
    await expect(sample).toHaveAttribute('rel', /noopener/);
    await expect(sample).toContainText('opens in a new tab');
    const repo = page.getByRole('link', { name: p.repoLabel });
    await expect(repo).toHaveAttribute('href', new RegExp(`${p.source}$`));
    await expect(repo).toHaveAttribute('target', '_blank');
    for (const n of p.proof) await expect(page.locator('.proof')).toContainText(n);
    await expect(page.locator('main tbody tr')).toHaveCount(p.rows);
    expect((await page.locator('main').innerText()).toLowerCase()).toContain('built-in');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  for (const scheme of ['light', 'dark']) {
    test(`${p.url} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(p.url);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

test('the playbook page lists the Support Knowledge Base Starter and Enablement Trackers once each, beside the practice lesson, and they are not counted as guides', async ({ page }) => {
  await page.goto('/enablement/playbook/');
  for (const p of PIECES) await expect(page.locator(`main a[href="${p.url}"]`)).toHaveCount(1);
  await expect(page.locator('main tbody tr:has(a[href^="/enablement/playbook/"])')).toHaveCount(8);
});

// The four pages of the Enablement Trackers sample are the package's own checked-in pages (examples/report/), with LF line endings. They link to each other by file name, so the folder must stay together.
const TRACKERS = [
  { file: 'index.html', h1: 'Enablement Trackers', status: '16 problems found across 3 trackers.' },
  { file: 'onboarding.html', h1: 'Onboarding Path And Skills Tracker', status: '7 people, 34% of path steps done on average, 2 people below a skill target, 8 findings.' },
  { file: 'close.html', h1: 'Month-End Close Checklist', status: 'As of 2027-01-08, business day 7 of the close: 4 of 20 tasks done, 2 tasks overdue, 7 findings.' },
  { file: 'health.html', h1: 'Process Health Check', status: 'Returns Handling: 8 of 16 points, 3 no answers. Flagged: 3 or more no answers.' },
];

for (const t of TRACKERS) {
  const url = `/assets/enablement-trackers/sample/${t.file}`;
  test(`the Enablement Trackers sample ${t.file} is one self-contained page with the tool's numbers, and its links to the other pages work`, async ({ page, request }) => {
    const r = await request.get(url);
    expect(r.status()).toBe(200);
    const html = await r.text();
    expect(html).toContain(`<h1>${t.h1}`);
    expect(html).toContain(`role="status">${t.status}</`);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<(link|img|iframe|form)\b|<script[^>]*\ssrc=/i);
    expect(html).not.toContain('\r');
    await page.goto(url);
    const hrefs = await page.locator('nav a').evaluateAll((l) => l.map((a) => a.getAttribute('href')));
    expect(hrefs).toEqual(['index.html', 'onboarding.html', 'close.html', 'health.html']);
    for (const h of hrefs) expect((await request.get(`/assets/enablement-trackers/sample/${h}`)).status(), h).toBe(200);
  });

  for (const scheme of ['light', 'dark']) {
    test(`the Enablement Trackers sample ${t.file} has no serious accessibility problems (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      await page.locator('details').evaluateAll((l) => l.forEach((d) => { d.open = true; }));
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
    });
  }
}

// The knowledge base sample is the playbook's own search page, built into assets/ by scripts/build-samples.mjs. Its only change is that each article link goes to the Markdown on GitHub, in a new tab, because the articles are not copied to this site.
const KB_PAGE = '/assets/knowledge-base/sample-search.html';
const KB_ARTICLE = 'https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/knowledge-base/';

test('the knowledge base sample is one self-contained page whose only web address is the article folder on GitHub', async ({ request }) => {
  const r = await request.get(KB_PAGE);
  expect(r.status()).toBe(200);
  const html = await r.text();
  expect(html).toContain('<title>Tasklane Support Knowledge Base</title>');
  expect(html.match(/https?:\/\/[^'"\s)<]+/g)).toEqual([KB_ARTICLE]);
  expect(html).not.toMatch(/<(link|img|iframe)\b|<script[^>]*\ssrc=/i);
  expect(html).not.toMatch(/innerHTML|document\.write|eval\(/);
  expect(html).not.toContain('\r');
  for (const id of ['kb-101-cannot-sign-in', 'kb-108-company-sign-in']) expect(html).toContain(`"id":"${id}"`);
  expect((html.match(/"id":"kb-1\d\d-/g) || []).length).toBe(8);
});

test('the knowledge base sample searches by error code and by words, and each result links to its article on GitHub in a new tab', async ({ page }) => {
  await page.goto(KB_PAGE);
  await expect(page.locator('#count')).toHaveText('8 Articles');
  await page.locator('#q').fill('E-1002');
  await expect(page.locator('#count')).toHaveText('1 Result');
  const link = page.locator('#results li a');
  await expect(link).toHaveText('Locked Out After Too Many Tries');
  await expect(link).toHaveAttribute('href', `${KB_ARTICLE}kb-102-account-locked.md`);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
  await expect(page.locator('#results .err')).toContainText('The account is locked for 15 minutes');
  await page.locator('#q').fill('reminder');
  await expect(page.locator('#count')).toHaveText('2 Results');
  await page.locator('#q').fill('zzzz');
  await expect(page.locator('#count')).toHaveText('No Results');
  await expect(page.locator('#empty')).toBeVisible();
  await page.locator('#all').click();
  await expect(page.locator('#count')).toHaveText('8 Articles');
});

test('the knowledge base sample has one pill per topic with its article count, and a pill narrows the list and the search', async ({ page }) => {
  await page.goto(KB_PAGE);
  const pills = page.locator('#topics button');
  await expect(pills).toHaveText(['All Topics (8)', 'Reminders (2)', 'Saved Filters (2)', 'Sign-in (4)']);
  await expect(pills.first()).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Sign-in (4)' }).click();
  await expect(page.locator('#count')).toHaveText('4 Articles In Sign-in');
  await expect(page.locator('#results li')).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Sign-in (4)' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#q').fill('reset');
  await expect(page.locator('#count')).toHaveText('1 Result In Sign-in');
  await page.locator('#q').fill('reminder');
  await expect(page.locator('#count')).toHaveText('No Results');
  await page.locator('#all').click();
  await expect(page.locator('#count')).toHaveText('8 Articles');
  await page.getByRole('button', { name: 'Reminders (2)' }).click();
  await page.getByRole('button', { name: 'Reminders (2)' }).click();
  await expect(page.locator('#count')).toHaveText('8 Articles');
  for (const b of await pills.all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
});

test('the knowledge base sample cards are one big link: the whole card highlights and a click anywhere on it opens the article', async ({ page, context }) => {
  await page.goto(KB_PAGE);
  const card = page.locator('#results li').nth(1);
  const before = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
  await card.hover({ position: { x: 20, y: 110 } });
  await expect.poll(() => card.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(before);
  const popup = context.waitForEvent('page');
  await card.click({ position: { x: 20, y: 110 } });
  expect((await popup).url()).toContain(KB_ARTICLE);
});

test('the onboarding tracker sample has a read-only board that places each person from the table and follows the filter', async ({ page }) => {
  await page.goto('/assets/enablement-trackers/sample/onboarding.html');
  const cols = page.locator('.kcol');
  await expect(cols.locator('h3')).toHaveText([/Just Started\s*2/, /Under Way\s*3/, /Past Halfway\s*2/]);
  await expect(page.locator('.kcard')).toHaveCount(7);
  await expect(page.locator('[draggable], .kcard[tabindex]')).toHaveCount(0);
  await expect(cols.nth(2).locator('.kcard b')).toHaveText([/Callum Reid/, /Sofia Lindqvist/]);
  await page.getByRole('button', { name: 'People With Gaps' }).click();
  await expect(page.locator('.kcard:visible')).toHaveCount(2);
  await expect(cols.nth(2).locator('.kn')).toHaveText('0');
  await expect(page.locator('#status')).toHaveText(/Showing 2 of 7 rows/);
});

for (const scheme of ['light', 'dark']) {
  test(`the knowledge base sample has no serious accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.goto(KB_PAGE);
    await page.locator('#q').fill('sign');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)} ${x.any[0]?.message ?? ''}`))).toEqual([]);
  });
}
