import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { decisionsFrom, checksFrom, trainerBoxes, designBlock, withChanges, withSections } from '../src/design.mjs';

const COURSES = [
  { id: 'qa-automation-onboarding', choices: 7, checks: 5, later: /a week later/i },
  { id: 'git-workflow-guide', choices: 5, checks: 3, later: /a month later/i },
  { id: 'jira-workflow-guide', choices: 4, checks: 3, later: /a month later/i },
];

for (const c of COURSES) {
  test(`${c.id}: three closed drawers hold the decisions, the checks and the templates`, async ({ page }) => {
    await page.goto(`/training/${c.id}/`);
    const drawers = page.locator('.ds-fold');
    await expect(drawers).toHaveCount(3);
    for (const d of await drawers.all()) await expect(d).not.toHaveAttribute('open', '');
    await expect(page.locator('#how-it-was-designed')).toBeVisible();

    await drawers.nth(0).locator('summary').click();
    await expect(drawers.nth(0).locator('.ds-card')).toHaveCount(c.choices);
    await expect(drawers.nth(0).locator('.ds-gave').first()).toContainText(/\S/);

    await drawers.nth(1).locator('summary').click();
    const steps = drawers.nth(1).locator('.ds-steps li');
    await expect(steps).toHaveCount(c.checks);
    await expect(steps.last()).toHaveClass(/ds-later/);
    await expect(steps.last().locator('small')).toHaveText(c.later);
    await expect(drawers.nth(1).locator('.ds-note')).toContainText(/no learner/i);

    await drawers.nth(2).locator('summary').click();
    await expect(drawers.nth(2)).toContainText('Open 10');
    await expect(drawers.nth(2)).toContainText('Close 5');
  });

  test(`${c.id}: the drawers sit before Units and do not push the page sideways`, async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/training/${c.id}/`);
      await page.locator('.ds-fold summary').evaluateAll((s) => s.forEach((x) => x.click()));
      const order = await page.evaluate(() => [...document.querySelectorAll('#how-it-was-designed,#units')].map((e) => e.id));
      expect(order).toEqual(['how-it-was-designed', 'units']);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test('the Day 5 lesson plan shows what to cut, what never to cut and what to record', async ({ page }) => {
  await page.goto('/training/qa-automation-onboarding/lesson-plan/');
  const boxes = page.locator('.ds-trainer > div');
  await expect(boxes).toHaveCount(3);
  await expect(boxes.nth(0)).toContainText('Prompt 2');
  await expect(boxes.nth(1)).toContainText('review step');
  await expect(boxes.nth(2)).toContainText('did not reach the benchmark');
  // The three notes are told apart by colour, not by position alone.
  const edges = await boxes.evaluateAll((b) => b.map((x) => getComputedStyle(x).borderTopColor));
  expect(new Set(edges).size).toBe(3);
  // Nothing is left behind as a plain paragraph.
  await expect(page.locator('p', { hasText: /^If time runs short, cut first:/ })).toHaveCount(0);
});

test('the templates page holds both blank templates and the course drawers link to it', async ({ page }) => {
  await page.goto('/training/qa-automation-onboarding/');
  await page.locator('.ds-fold summary').last().click();
  await page.getByRole('link', { name: /both blank templates/i }).click();
  await expect(page).toHaveURL(/\/training\/templates\/$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Course Page Template' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'One-Page Lesson Plan Template' })).toBeVisible();
  await expect(page.locator('.ds-trainer > div')).toHaveCount(3);
  await expect(page.locator('table')).toHaveCount(3);
});

for (const scheme of ['light', 'dark']) {
  test(`the new sections have no accessibility problems (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    for (const url of ['/training/qa-automation-onboarding/', '/training/qa-automation-onboarding/lesson-plan/', '/training/templates/']) {
      await page.goto(url);
      await page.locator('.ds-fold summary').evaluateAll((s) => s.forEach((x) => x.click()));
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${url} ${v.id}: ${x.html.slice(0, 70)}`))).toEqual([]);
    }
  });
}

// The parsers, on small pretend courses.
const table = '## Design Decisions\n\n| Decision | Why | What I Gave Up |\n|---|---|---|\n| A **bold** choice | Because `code`. | Speed |\n\n## How Learning Was Checked\n\n- **During:** a check\n- **A week later:** a follow-up\n\nNo learner results are published.\n';

test('a decisions table becomes cards, and bold and code are kept', () => {
  const cards = decisionsFrom(table, 'x');
  expect(cards).toHaveLength(1);
  expect(cards[0]).toContain('<b>bold</b>');
  expect(cards[0]).toContain('<code>code</code>');
  expect(cards[0]).toContain('What I gave up');
});

test('a decisions list ends in one "what it cost" box', () => {
  const md = '## Design Decisions\n\n- **One.** Why one.\n- **Two.** Why two.\n- **What it cost:** nothing else.\n';
  const cards = decisionsFrom(md, 'x');
  expect(cards).toHaveLength(3);
  expect(cards[2]).toContain('ds-cost');
  expect(cards[2]).toContain('Nothing else.');
});

test('the checks must end with a later check and say that no results are published', () => {
  expect(checksFrom(table, 'x').steps.map((s) => s.label)).toEqual(['During', 'A week later']);
  expect(() => checksFrom(table.replace('A week later', 'At the end'), 'x')).toThrow(/later/);
  expect(() => checksFrom(table.replace('No learner results are published.', 'Great results.'), 'x')).toThrow(/no learner results/);
});

test('markdown the sections cannot show is refused instead of printed raw', () => {
  expect(() => decisionsFrom(table.replace('Speed', 'See [this](https://example.com)'), 'x')).toThrow(/only bold and code/);
});

test('the trainer notes need three labelled paragraphs, in order', () => {
  const ok = '<!-- site:trainer -->\n**If time runs short, cut first:** A.\n\n**Never cut:** B.\n\n**Afterwards, record:** C.\n<!-- /site:trainer -->';
  expect(trainerBoxes(ok, 'x')).toContain('ds-never');
  expect(trainerBoxes('no notes here', 'x')).toBeNull();
  expect(() => trainerBoxes(ok.replace('**Never cut:** B.\n\n', ''), 'x')).toThrow(/three paragraphs/);
  expect(() => trainerBoxes(ok.replace('Never cut', 'Skip'), 'x')).toThrow(/must start with/);
});

test('the design block names how many choices and checks it holds', () => {
  const html = designBlock(table, 'x');
  expect(html).toContain('1 choice<');
  expect(html).toContain('2 checks, the last one later');
});

const STUDIES = ['organizing-ideas', 'testing-decisions', 'triaging-tickets', 'changes-to-release-notes'];

for (const s of STUDIES) {
  test(`${s}: what I would change sits in a closed drawer, and the full-version link stays outside it`, async ({ page }) => {
    await page.goto(`/product-management/${s}/`);
    const drawer = page.locator('.ds-fold').filter({ hasText: 'Show the changes' });
    await expect(drawer).toHaveCount(1);
    await expect(drawer).not.toHaveAttribute('open', '');
    const items = await drawer.locator('li').count();
    expect(items).toBeGreaterThan(0);
    await expect(drawer.locator('summary span')).toHaveText(items + (items === 1 ? ' change' : ' changes'));
    await expect(page.getByRole('link', { name: 'Read the full version' })).toBeVisible();
    await expect(drawer.getByRole('link', { name: 'Read the full version' })).toHaveCount(0);
    await drawer.locator('summary').click();
    await expect(drawer.locator('li').first()).toBeVisible();
    // The full version keeps its own layout; only the triage one folds its flow chart away.
    await page.goto(`/product-management/${s}/full/`);
    // (Organizing Ideas folds its two tables away as text of the pipeline.)
    await expect(page.locator('.ds-fold')).toHaveCount(s === 'triaging-tickets' || s === 'organizing-ideas' ? 1 : 0);
  });
}

test('the drawer for what I would change counts its items and refuses a page without the list', () => {
  const html = '<h2 id="what-i-would-change">What I Would Change</h2>\n<ul>\n<li>One</li>\n<li>Two</li>\n</ul>\n<p><a href="/x/">Read the full version</a></p>';
  const out = withChanges(html, 'x');
  expect(out).toContain('2 changes');
  expect(out.indexOf('</details>')).toBeLessThan(out.indexOf('Read the full version'));
  expect(() => withChanges('<p>nothing</p>', 'x')).toThrow(/What I Would Change/);
});

test('writing sample: three reader cards with tags, a source block for the raw note, and the takeaway in plain view', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/writing/reminder-snooze/');
  await expect(page.locator('.ds-fold')).toHaveCount(0);
  await expect(page.getByText('The same product change, written for')).toHaveCount(0);
  const cards = page.locator('section.card-sec.reader');
  await expect(cards).toHaveCount(3);
  await expect(cards.locator('h2 .tag')).toHaveText(['Help Article', 'Quick Reference', 'Summary']);
  for (const c of await cards.all()) {
    const s = await c.evaluate((e) => { const x = getComputedStyle(e); return [x.backgroundColor, x.borderTopWidth, x.borderTopLeftRadius]; });
    expect(s[0]).toBe('rgb(21, 24, 29)');
    expect(parseFloat(s[1])).toBeGreaterThan(0.9);
  }
  const raw = page.locator('blockquote.raw');
  await expect(raw).toHaveCount(1);
  const r = await raw.evaluate((e) => { const x = getComputedStyle(e); return [x.borderLeftColor, x.borderLeftWidth, x.fontFamily, x.backgroundColor]; });
  expect(r[0]).toBe('rgb(217, 119, 87)');
  expect(parseFloat(r[1])).toBeGreaterThanOrEqual(2.5);
  expect(r[2]).toContain('JetBrains Mono');
  expect(r[3]).toBe('rgb(21, 24, 29)');
  await expect(page.getByText('The facts stay the same.')).toBeVisible();
  await expect(page.locator('section.card-sec:has(#what-changed-between-versions)')).toHaveCount(1);
  await expect(page.locator('section.card-sec h2')).toHaveCount(4);
  await expect(page.getByRole('link', { name: 'Reminders Not Arriving' })).toBeVisible();
});

test('sections: every heading of a sub page sits in a card, reader headings split into a name and a tag, and a page without headings or a heading without an id is left alone', () => {
  const html = '<p>x</p><h2 id="for-the-a">For the A: Tag One</h2><p>a</p><h2 id="the-raw-note">The Raw Note</h2><blockquote>q</blockquote><h2 id="plain-one">Plain One</h2><p>b</p>';
  const out = withSections(html);
  expect(out).toContain('<section class="card-sec reader" aria-labelledby="for-the-a"><h2 id="for-the-a">For the A <span class="tag">Tag One</span></h2><p>a</p></section>');
  expect(out).toContain('<section class="card-sec" aria-labelledby="plain-one">');
  expect(out).not.toContain('aria-labelledby="the-raw-note"');
  expect(withSections('<p>nothing</p>')).toBe('<p>nothing</p>');
  expect(withSections('<p>x</p><h2>no id</h2><p>y</p>')).toBe('<p>x</p><h2>no id</h2><p>y</p>');
});
