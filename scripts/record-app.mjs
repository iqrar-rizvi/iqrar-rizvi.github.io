// Records the real Release Triage app (the small-apps repository) as a short silent video and a still frame.
// Usage: node scripts/record-app.mjs <url of the running app> [output folder]
//   e.g. node scripts/record-app.mjs http://127.0.0.1:4190/small-apps/ assets/apps
// The app is driven the way a person would: clear the form, type a release, tick who is affected, tick a piece.
// A round cursor is drawn on the page because recorded videos do not show the mouse.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = (process.argv[2] || '').replace(/\/$/, '');
const out = process.argv[3] || 'assets/apps';
if (!base) { console.error('Give the address of the running app'); process.exit(1); }
const tmp = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'rec-'));
const W = 1200, H = 630;                  // the size of the video
const VW = 1440, VH = 756;                // the size of the browser window, so the whole checklist fits (same shape)

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, colorScheme: 'light', recordVideo: { dir: tmp, size: { width: W, height: H } } });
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
await page.goto(`${base}/#/release-triage`);
await page.getByRole('button', { name: 'Clear' }).waitFor();
await page.getByRole('button', { name: 'Clear' }).click();
await page.mouse.move(900, 600);
const ready = (Date.now() - t0) / 1000;
await page.waitForTimeout(900);                                   // the empty start
await page.getByLabel('Release summary').click();
await page.keyboard.type('Reminders can now be snoozed for 10 minutes, 1 hour or until tomorrow.', { delay: 28 });
await page.waitForTimeout(500);
const moveTo = async (loc) => { const b = await loc.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 14 }); };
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
fs.mkdirSync(out, { recursive: true });
await page.screenshot({ path: path.join(out, 'release-triage.png') });
const video = page.video();
await ctx.close();
await browser.close();
fs.copyFileSync(await video.path(), path.join(tmp, 'raw.webm'));
fs.copyFileSync(path.join(tmp, 'raw.webm'), path.join(out, 'release-triage.webm'));
console.log(`wrote ${out}/release-triage.webm and release-triage.png; the app is ready ${ready.toFixed(2)} seconds in, so start the video at about ${Math.max(0, ready - 0.3).toFixed(1)}`);
