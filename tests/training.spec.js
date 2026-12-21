import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const O = '/training/qa-automation-onboarding/';
const PAGES = [
  O, `${O}full/`, `${O}quiz/`, `${O}lesson-plan/`, `${O}scoring-guide/`, `${O}survey/`,
  `${O}materials/qa-automation-2-week-schedule/`,
  `${O}materials/qa-automation-10-day-cheat-sheet/`,
  `${O}materials/testing-types-cheat-sheet/`,
  `${O}materials/test-strategy-and-automation-test-plan-template/`,
  '/training/git-workflow-guide/', '/training/git-workflow-guide/full/', '/training/git-workflow-guide/quiz/',
  '/training/jira-workflow-guide/', '/training/jira-workflow-guide/full/', '/training/jira-workflow-guide/quiz/',
];

for (const url of PAGES) {
  test(`${url} has the note, one h1 and no sideways scroll at 390px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.note')).toHaveText('Drafted with Claude and reviewed by me.');
    // CI's Linux fonts are wider than a developer machine's, so test with the widest common case.
    await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('#rail a[aria-current="true"]')).toHaveAttribute('href', '/#training');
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

test('Training cards open the three courses, and no placeholder is left in the section', async ({ page }) => {
  await page.goto('/');
  for (const c of ['qa-automation-onboarding', 'git-workflow-guide', 'jira-workflow-guide']) {
    await expect(page.locator(`#training a.card[href="/training/${c}/"]`)).toHaveCount(1);
  }
  await expect(page.locator('#training div.card.soon')).toHaveCount(0);
});

test('the onboarding course page reaches its lesson plan, quiz, scoring guide, survey, full version and handouts', async ({ page }) => {
  await page.goto(O);
  for (const sub of ['full/', 'quiz/', 'lesson-plan/', 'scoring-guide/', 'survey/', 'materials/qa-automation-2-week-schedule/', 'materials/testing-types-cheat-sheet/']) {
    await expect(page.locator(`main a[href^="${O}${sub}"]`).first()).toBeVisible();
  }
  await page.locator(`main a[href="${O}quiz/"]`).first().click();
  await expect(page).toHaveURL(/\/quiz\/$/);
  await page.getByRole('link', { name: /QA Automation Onboarding/ }).click();
  await expect(page).toHaveURL(/qa-automation-onboarding\/$/);
});

test('each course page leaves out the text link to the full version, since the Full version card is first in the grid, and the template link stays in the same tab', async ({ page }) => {
  for (const course of ['qa-automation-onboarding', 'git-workflow-guide', 'jira-workflow-guide']) {
    await page.goto(`/training/${course}/`);
    await expect(page.getByText('Read the full version'), course).toHaveCount(0);
    // The one way in is the first card of the Learn row.
    await expect(page.locator('.pk-grid').first().locator('a').first(), course).toContainText('Full version');
    await expect(page.locator('main a[href$="/full/"]'), course).toHaveCount(1);
  }
  await page.goto(O);
  const tpl = page.getByRole('link', { name: 'Open the template' });
  await expect(tpl).toBeVisible();
  // It goes to a page on this site, so it opens here, with no new-tab arrow.
  expect(await tpl.getAttribute('target')).toBeNull();
  expect(await tpl.getAttribute('href')).toContain('/training/qa-automation-onboarding/materials/');
});

test('the onboarding page says each spec once, lists Copilot to set up, and keeps the handout card title short', async ({ page }) => {
  await page.goto(O);
  // The specs live in the At a Glance table, so the line under the title does not say them again.
  const hero = await page.locator('.hero').innerText();
  for (const spec of ['Audience:', 'Tools:', 'Length:']) expect(hero, spec).not.toContain(spec);
  await expect(page.locator('.hero')).toContainText('Links checked 12 November');
  const start = page.locator('#getting-started').locator('xpath=..');
  await expect(start.locator('li')).toHaveCount(3);
  await expect(start).toContainText('GitHub Copilot');
  await expect(start).toContainText('Day 3');
  const card = page.locator('a', { hasText: 'Test Strategy Template' }).first();
  await expect(card).toBeVisible();
  expect((await card.innerText()).length).toBeLessThan(45);
});

test('handout pages show the document and offer no download', async ({ page, request }) => {
  await page.goto(`${O}materials/qa-automation-2-week-schedule/`);
  await expect(page.locator('.handout table')).toContainText('VS Code');
  expect(await page.locator('main a[href$=".docx"], a[download]').count()).toBe(0);
  for (const url of PAGES) expect(await (await request.get(url)).text()).not.toMatch(/href="[^"]*\.docx"/);
});

test('courses link to the case studies on this site, not the old one', async ({ request }) => {
  let found = false;
  for (const url of PAGES) {
    const html = await (await request.get(url)).text();
    expect(html).not.toContain('rizvihiqrar.github.io/product-portfolio');
    if (html.includes('href="/product-management/')) found = true;
  }
  expect(found).toBe(true);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });

  test('without scripts, quiz answers on a course page stay closed until opened', async ({ page }) => {
    await page.goto('/training/git-workflow-guide/');
    const answers = page.locator('main details', { has: page.locator('summary', { hasText: 'Show answer' }) });
    await expect(answers).toHaveCount(8);
    const first = answers.first();
    await expect(first).not.toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).toHaveAttribute('open', '');
  });
});

test('handout tables have one header row and ordinary cells below it', async ({ page }) => {
  await page.goto('/training/qa-automation-onboarding/materials/qa-automation-2-week-schedule/');
  await expect(page.locator('.handout thead tr')).toHaveCount(1);
  expect(await page.locator('.handout tbody td').count()).toBeGreaterThan(10);
  await expect(page.locator('.handout tbody th')).toHaveCount(0);
});

test('no page promises clicking or one-at-a-time questions that are not there (the folder explorer is the one place that clicks)', async ({ request }) => {
  for (const url of PAGES) {
    const html = await (await request.get(url)).text();
    expect(html).not.toMatch(/one question at a time|reason after each pick/i);
    if (/Click a folder or file/.test(html)) expect(html, url).toContain('data-tree');
  }
});

for (const [course, facts] of [['git-workflow-guide', 'No prior Git experience needed'], ['jira-workflow-guide', 'Complete (reopen only if regression)']]) {
  test(`${course} says its specs once, sets its two cards side by side and repeats no section`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`/training/${course}/`);
    const hero = await page.locator('.hero').innerText();
    for (const spec of ['Audience:', 'Tools:', 'Length:']) expect(hero, spec).not.toContain(spec);
    await expect(page.locator('.hero')).toContainText('Links checked 21 December');
    await expect(page.locator('main')).toContainText(facts);
    for (const name of ['The Result', 'What I Would Change', 'How It Was Designed']) await expect(page.getByRole('heading', { level: 2, name, exact: true }), name).toHaveCount(1);
    const tops = await page.locator('#in-this-course + .pk .pk-card').evaluateAll((a) => a.map((x) => Math.round(x.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
  });
}
