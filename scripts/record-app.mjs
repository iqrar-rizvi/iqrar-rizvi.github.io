// Records a real app of the small-apps repository as a short silent video and a still frame.
// Usage: node scripts/record-app.mjs <url of the running app> [output folder] [release-triage|release-gate]
//   e.g. node scripts/record-app.mjs http://127.0.0.1:4190/small-apps/ assets/apps release-gate
// The app is driven the way a person would, one scene per app (see SCENES below).
// A round cursor is drawn on the page because recorded videos do not show the mouse.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = (process.argv[2] || '').replace(/\/$/, '');
const out = process.argv[3] || 'assets/apps';
const slug = process.argv[4] || 'release-triage';
const scheme = process.argv[5] || 'light';   // the files are named slug-light and slug-dark, so the card can match the site's theme
if (!base) { console.error('Give the address of the running app'); process.exit(1); }
const tmp = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'rec-'));
const W = 1200, H = 630;                  // the size of the video
const VW = 1440, VH = 756;                // the size of the browser window, so the whole checklist fits (same shape)

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, colorScheme: scheme, recordVideo: { dir: tmp, size: { width: W, height: H } } });
await ctx.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(3,105,161,.35);border:2px solid #0369a1;z-index:99999;pointer-events:none;transition:transform .08s';
    document.body.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; });
    addEventListener('mousedown', () => { c.style.transform = 'scale(.7)'; });
    addEventListener('mouseup', () => { c.style.transform = ''; });
  });
});
const t0 = Date.now();
const page = await ctx.newPage();
const moveTo = async (loc) => { const b = await loc.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 14 }); };
const SCENES = {
  'release-triage': async () => {
    await page.goto(`${base}/#/release-triage`);
    await page.getByRole('button', { name: 'Clear' }).waitFor();
    await page.getByRole('button', { name: 'Clear' }).click();
    await page.mouse.move(900, 600);
    ready = (Date.now() - t0) / 1000;
    await page.waitForTimeout(900);                                   // the empty start
    await page.getByLabel('Release summary').click();
    await page.keyboard.type('Reminders can now be snoozed for 10 minutes, 1 hour or until tomorrow.', { delay: 28 });
    await page.waitForTimeout(500);
    await moveTo(page.getByLabel('Customers'));
    await page.waitForTimeout(150);
    await page.getByLabel('Customers').check();
    await page.waitForTimeout(900);                                   // release note and KB update appear
    await moveTo(page.getByLabel('Support', { exact: true }));
    await page.waitForTimeout(150);
    await page.getByLabel('Support', { exact: true }).check();
    await page.waitForTimeout(1000);                                  // macro and training note appear
    await moveTo(page.getByRole('checkbox', { name: 'Release note: needed' }));
    await page.waitForTimeout(150);
    await page.getByRole('checkbox', { name: 'Release note: needed' }).check();
    await page.mouse.move(1400, 730, { steps: 12 });
    await page.waitForTimeout(1500);                                  // the finished checklist
  },
  'release-gate': async () => {
    await page.goto(`${base}/#/release-gate`);
    await page.getByRole('button', { name: 'Clear' }).waitFor();
    await page.getByRole('button', { name: 'Clear' }).click();
    await page.mouse.move(900, 600);
    ready = (Date.now() - t0) / 1000;
    await page.waitForTimeout(900);                                   // the empty start
    await page.getByLabel('Release version').click();
    await page.keyboard.type('2.4.0', { delay: 80 });
    for (const [label, value] of [['Tests run', '24'], ['Failed', '0'], ['Passed only on retry', '1']]) {
      const box = page.getByLabel(label).first();
      await moveTo(box); await box.click(); await page.keyboard.type(value, { delay: 90 });
    }
    await moveTo(page.getByLabel('API contract check'));
    await page.getByLabel('API contract check').selectOption('pass');
    await page.waitForTimeout(500);
    await moveTo(page.getByLabel('Performance run'));
    await page.getByLabel('Performance run').selectOption('fail');   // NO-GO and the reason
    await page.waitForTimeout(1800);
    await page.getByLabel('Performance run').selectOption('pass');   // GO
    await page.mouse.move(1400, 730, { steps: 12 });
    await page.waitForTimeout(1600);
  },
};
let ready = 0;
if (!SCENES[slug]) { console.error('Unknown app: ' + slug); process.exit(1); }
await SCENES[slug]();
fs.mkdirSync(out, { recursive: true });
await page.screenshot({ path: path.join(out, `${slug}-${scheme}.png`) });
const video = page.video();
await ctx.close();
await browser.close();
fs.copyFileSync(await video.path(), path.join(tmp, 'raw.webm'));
fs.copyFileSync(path.join(tmp, 'raw.webm'), path.join(out, `${slug}-${scheme}.webm`));
console.log(`wrote ${out}/${slug}.webm and ${slug}.png; the app is ready ${ready.toFixed(2)} seconds in, so start the video at about ${Math.max(0, ready - 0.3).toFixed(1)}`);
