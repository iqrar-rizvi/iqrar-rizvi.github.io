import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import { PRACTICE, daysFrom, questionsFrom } from '../src/practice.mjs';

const ONBOARDING = '/training/qa-automation-onboarding/';
const readme = (url) => fs.readFileSync(`content/training/${PRACTICE[url].course}/README.md`, 'utf8').replaceAll('\r\n', '\n');
const choices = (url) => JSON.parse(fs.readFileSync(`content/training/${PRACTICE[url].course}/quiz-choices.json`, 'utf8'));

test.beforeEach(async ({ page }) => {
  // The tests check what the page asks YouTube for, not YouTube.
  await page.route(/^https:\/\/(i\.ytimg\.com|www\.youtube-nocookie\.com)\//, (r) => r.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><title>stub</title>' }));
});

test('the three courses have a quiz, and the onboarding course a schedule', () => {
  expect(Object.keys(PRACTICE)).toEqual(['/training/qa-automation-onboarding/', '/training/git-workflow-guide/', '/training/jira-workflow-guide/']);
  const days = daysFrom(readme(ONBOARDING), ONBOARDING);
  expect(days.map((d) => d.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(days.filter((d) => d.video).length).toBe(6);
  expect(days.filter((d) => d.link).length).toBe(2);
});

for (const url of Object.keys(PRACTICE)) {
  const set = choices(url);
  const questions = questionsFrom(readme(url), url);

  test(`${url} runs the quiz to a pass, and again to a fail`, async ({ page }) => {
    await page.goto(url);
    const quiz = page.locator('.quiz');
    for (const good of [true, false]) {
      for (let k = 0; k < questions.length; k++) {
        await expect(quiz.locator('.qn')).toHaveText(`Question ${k + 1} of ${questions.length}`);
        const item = quiz.locator('.qitem:visible');
        await expect(item.locator('.qtext')).toHaveText(questions[k].q);
        const { options, answer } = set.choices[k];
        const pick = good ? answer : (answer + 1) % options.length;
        await item.locator('.opt').nth(pick).click();
        await expect(item.locator('.why')).toContainText(good ? '✓ Correct.' : `The answer is: ${options[answer].replace(/\.$/, '')}.`);
        const next = quiz.getByRole('button', { name: k === questions.length - 1 ? 'See score' : 'Next question' });
        await expect(next).toBeFocused();
        // A second pick must not change the score.
        await item.locator('.opt').nth(answer).click({ force: true });
        await expect(quiz.locator('.qs')).toHaveText(`${good ? k + 1 : 0} correct`);
        await next.press('Enter');
      }
      await expect(quiz.locator('.qend p')).toHaveText(`Score: ${good ? questions.length : 0} of ${questions.length}. ${good ? set.passMessage : set.failMessage}`);
      await expect(quiz.locator('.qend p')).toBeFocused();
      if (good) await quiz.getByRole('button', { name: 'Start again' }).click();
    }
  });

  test(`${url} shows the plain list without scripts and when printed`, async ({ page, browser }) => {
    await page.goto(url);
    await expect(page.locator('.practice > .plain').first()).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.practice > .plain').first()).toBeVisible();
    await expect(page.locator('.quiz')).toBeHidden();
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const plain = await ctx.newPage();
    await plain.goto(`http://127.0.0.1:4173${url}`);
    await expect(plain.locator('.quiz')).toBeHidden();
    await expect(plain.locator('.practice details').first()).toBeVisible();
    await ctx.close();
  });

  for (const scheme of ['light', 'dark']) {
    test(`${url} has no serious accessibility problems part way through (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto(url);
      await page.locator('.qitem:visible .opt').first().click();
      const r = await new AxeBuilder({ page }).include('.practice').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
      expect(r.violations.flatMap((v) => v.nodes.map((x) => `${v.id}: ${x.html.slice(0, 80)}`))).toEqual([]);
    });
  }

  test(`${url} fits a phone with the quiz answered`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    await page.addStyleTag({ content: '.prose, .prose * { font-family: "Courier New", monospace !important }' });
    await page.locator('.qitem:visible .opt').first().click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

for (const url of Object.keys(PRACTICE)) {
  test(`${url} cannot be passed by picking the same place every time`, () => {
    const { pass, choices: all } = choices(url);
    for (const place of [0, 1, 2]) expect(all.filter((c) => c.answer === place).length, `place ${place + 1}`).toBeLessThan(pass);
  });
}

test('the video button shows where the keyboard is', async ({ page }) => {
  await page.goto(ONBOARDING);
  await page.locator('.day[data-day="10"]').focus();
  await page.locator('.day[data-day="1"]').click();
  await page.locator('.day[data-day="10"]').focus();
  await page.keyboard.press('Tab');
  const play = page.getByRole('button', { name: 'Play the video for day 1' });
  await expect(play).toBeFocused();
  // A ring drawn outside would be cut off by the picture's frame.
  await expect(play).toHaveCSS('outline-offset', '-4px');
});

test('a wrong pick of a sentence answer reads cleanly', async ({ page }) => {
  await page.goto(ONBOARDING);
  const quiz = page.locator('.quiz');
  const set = choices(ONBOARDING).choices;
  for (let k = 0; k < 7; k++) {
    await quiz.locator('.qitem:visible .opt').first().click();
    await quiz.locator('.next').click();
  }
  await quiz.locator('.qitem:visible .opt').nth((set[7].answer + 1) % set[7].options.length).click();
  await expect(quiz.locator('.qitem:visible .why')).not.toContainText('..');
});

test('every plain quiz answer sits inside its own question', async ({ request }) => {
  const html = await (await request.get(ONBOARDING)).text();
  const list = html.match(/<ol>(?:(?!<\/ol>)[\s\S])*?integrated terminal[\s\S]*?<\/ol>/)[0];
  expect(list.match(/<details>/g).length).toBe(10);
});

test('picking a day shows its goal, and a video plays only when asked', async ({ page }) => {
  const asked = [];
  page.on('request', (r) => { if (r.url().includes('youtube-nocookie')) asked.push(r.url()); });
  await page.goto(ONBOARDING);
  const days = daysFrom(readme(ONBOARDING), ONBOARDING);
  const panel = page.locator('.daypanel:visible');
  for (const d of days) {
    await page.locator(`.day[data-day="${d.n}"]`).click();
    await expect(panel).toHaveCount(1);
    await expect(panel.locator('.daytitle')).toHaveText(`Day ${d.n}: ${d.title}`);
    await expect(panel).toContainText(d.goal);
    if (d.video) await expect(panel.locator('.vid-play')).toBeVisible();
    else if (d.link) await expect(panel.locator('a.vid')).toHaveAttribute('href', d.link);
    else await expect(panel).toContainText('Hands-on, no video');
  }
  expect(asked).toEqual([]);
  await page.locator('.day[data-day="1"]').click();
  await page.getByRole('button', { name: 'Play the video for day 1' }).click();
  await expect(panel.locator('iframe')).toHaveAttribute('src', `https://www.youtube-nocookie.com/embed/${days[0].video}?autoplay=1`);
  await expect(panel.locator('iframe')).toHaveAttribute('title', 'Video for day 1');
  // Leaving the day stops the video, and the picture is there to play it again.
  await page.locator('.day[data-day="2"]').click();
  await expect(page.locator('.daypanel iframe')).toHaveCount(0);
  await page.locator('.day[data-day="1"]').click();
  await expect(panel.locator('.vid-play')).toBeVisible();
});
