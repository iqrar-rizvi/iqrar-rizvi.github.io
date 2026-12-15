// Records a real page (one of this site's, or a public one it links to) as a short silent video and a still frame,
// for the cards and top panels. Usage: node scripts/record-page.mjs <slug|all> [output folder]
//   e.g. node scripts/record-page.mjs playbook assets/real
// Each scene below says which address to open and what to do there; by default the page opens, rests for a moment and scrolls down
// the way a person reads it. The still frame is the first screen, taken before anything moves. A round cursor is drawn because
// recordings do not show the mouse.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const SITE = 'https://iqrar-rizvi.github.io';
// url: where to go. read: how far to scroll in pixels (default 1300). steps: replaces the default scroll with your own moves.
// doc: true for this site's own pages: the side menu and the top picture are hidden, so the recording shows the real document.

// Moves a person would make: glide the cursor to something, rest, click it. A step that cannot find its target is skipped and reported,
// so one changed page does not lose the whole recording.
const log = [];
const safe = async (label, fn) => { try { await fn(); } catch (e) { log.push(`${label}: ${e.message.split('\n')[0]}`); } };
const glide = async (page, loc) => {
  await loc.first().scrollIntoViewIfNeeded({ timeout: 4000 });
  const b = await loc.first().boundingBox();
  await page.mouse.move(b.x + Math.min(b.width / 2, 120), b.y + Math.min(b.height / 2, 24), { steps: 16 });
  await page.waitForTimeout(250);
};
const press = async (page, loc, rest = 900) => { await glide(page, loc); await loc.first().click({ timeout: 4000 }); await page.waitForTimeout(rest); };
const look = async (page, loc, rest = 1300) => {
  await loc.first().evaluate((e) => e.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  await page.waitForTimeout(rest);
};
const wheel = async (page, px, rest = 900) => { for (let d = 0; d < px; d += 40) { await page.mouse.wheel(0, 40); await page.waitForTimeout(30); } await page.waitForTimeout(rest); };
const heading = (page, name) => page.getByRole('heading', typeof name === 'string' ? { name, exact: true } : { name });

export const SCENES = {
  'playbook': { url: `${SITE}/enablement/playbook/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(900);
    await safe('jump', () => press(page, page.getByRole('link', { name: /Jump to the guides/ }), 1300));
    await safe('guide', () => press(page, page.getByRole('link', { name: 'Cannot Sign In' }), 1400));
    await safe('read', () => wheel(page, 500, 1200));
  } },
  'release-to-kb': { url: `${SITE}/enablement/release-to-kb/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('issue', () => look(page, heading(page, 'An Example Review Issue'), 1700));
    await safe('file', () => look(page, heading(page, 'The Workflow File'), 1700));
    await safe('run', () => look(page, heading(page, 'Where to See It Run'), 1400));
  } },
  'triage-simulator': { url: 'https://rizvihiqrar.github.io/success-enablement-playbook/', steps: async (page) => {
    await page.waitForTimeout(800);
    await safe('pick', () => press(page, page.getByRole('button', { name: /^Tell the customer it is a known bug/ }), 1700));
    await safe('next', () => press(page, page.getByRole('button', { name: 'Next scenario' }), 1000));
    await safe('pick2', () => press(page, page.locator('button').nth(1), 1700));
  } },
  'qa-onboarding': { url: `${SITE}/training/qa-automation-onboarding/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('units', () => look(page, heading(page, 'Units'), 900));
    await safe('day3', () => press(page, page.getByRole('button', { name: /^Day 3/ }), 1100));
    await safe('day5', () => press(page, page.getByRole('button', { name: /^Day 5/ }), 1100));
    await safe('quiz', () => look(page, heading(page, 'Quiz'), 1100));
  } },
  'git-guide': { url: `${SITE}/training/git-workflow-guide/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(600);
    await safe('commands', () => look(page, heading(page, 'Eight Commands'), 1500));
    await safe('quiz', () => look(page, heading(page, 'Quiz'), 900));
    await safe('wrong', () => press(page, page.getByRole('button', { name: 'Deletes the old version' }), 1300));
    await safe('next', () => press(page, page.getByRole('button', { name: /Next question/ }), 900));
    await safe('choice', () => press(page, page.getByRole('button', { name: /^Git does not allow/ }), 1500));
  } },
  'jira-guide': { url: `${SITE}/training/jira-workflow-guide/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(600);
    await safe('status', () => look(page, heading(page, 'Six Statuses'), 1500));
    await safe('quiz', () => look(page, heading(page, 'Quiz'), 900));
    await safe('wrong', () => press(page, page.getByRole('button', { name: /^The developer/ }), 1300));
    await safe('next', () => press(page, page.getByRole('button', { name: /Next question/ }), 900));
    await safe('choice', () => press(page, page.getByRole('button', { name: /^The summary/ }), 1500));
  } },
  'automation-platform': { url: 'https://github.com/rizvihiqrar/qa-automation-platform', steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('packages', () => press(page, page.locator('a[href$="/tree/main/packages"]:visible'), 2300));
    await safe('one', () => press(page, page.locator('a[href*="/tree/main/packages/"]:visible').nth(2), 2300));
  } },
  'ci-dashboard': { url: 'https://rizvihiqrar.github.io/qa-automation-platform/', steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('charts', async () => { for (const [x, y] of [[420, 330], [520, 340], [650, 320], [820, 350], [940, 330]]) { await page.mouse.move(x, y, { steps: 10 }); await page.waitForTimeout(350); } });
    await safe('data', () => press(page, page.locator('summary', { hasText: 'Show run-by-run data' }), 1500));
    await safe('packages', () => look(page, heading(page, 'Packages'), 1500));
  } },
  'cicd-pipeline': { url: 'https://github.com/rizvihiqrar/cicd-pipeline-demo/actions?query=is%3Asuccess+branch%3Amain', steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('run', () => press(page, page.locator('a[href*="/actions/runs/"]').first(), 2800));
    await safe('read', () => wheel(page, 300, 1000));
  } },
  'program-management': { url: 'https://github.com/rizvihiqrar/qa-automation-platform/tree/main/docs/program-management', steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('folder', () => press(page, page.locator('a[href$="program-management/document-review"]:visible'), 2300));
    await safe('file', () => press(page, page.locator('a[href*="program-management/document-review/"]:visible').nth(1), 2300));
  } },
  'organizing-ideas': { url: `${SITE}/product-management/organizing-ideas/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('result', () => look(page, heading(page, 'The Result'), 1400));
    await safe('changes', () => press(page, page.locator('summary', { hasText: 'Show the changes' }), 1800));
    await safe('full', () => press(page, page.getByRole('link', { name: 'Read the full version' }), 1400));
    await safe('read', () => wheel(page, 400, 1000));
  } },
  'testing-decisions': { url: `${SITE}/product-management/testing-decisions/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('result', () => look(page, heading(page, 'The Result'), 1400));
    await safe('changes', () => press(page, page.locator('summary', { hasText: 'Show the changes' }), 1800));
    await safe('full', () => press(page, page.getByRole('link', { name: 'Read the full version' }), 1400));
    await safe('read', () => wheel(page, 400, 1000));
  } },
  'triaging-tickets': { url: `${SITE}/product-management/triaging-tickets/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('result', () => look(page, heading(page, 'The Result'), 1400));
    await safe('changes', () => press(page, page.locator('summary', { hasText: 'Show the changes' }), 1800));
    await safe('full', () => press(page, page.getByRole('link', { name: 'Read the full version' }), 1400));
    await safe('read', () => wheel(page, 400, 1000));
  } },
  'release-notes-brief': { url: `${SITE}/product-management/changes-to-release-notes/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('result', () => look(page, heading(page, 'The Result'), 1400));
    await safe('changes', () => press(page, page.locator('summary', { hasText: 'Show the changes' }), 1800));
    await safe('full', () => press(page, page.getByRole('link', { name: 'Read the full version' }), 1400));
    await safe('read', () => wheel(page, 400, 1000));
  } },
  'reminder-snooze': { url: `${SITE}/writing/reminder-snooze/`, doc: true, steps: async (page) => {
    await page.waitForTimeout(700);
    await safe('agent', () => look(page, heading(page, /^For the Support Agent/), 1400));
    await safe('manager', () => look(page, heading(page, /^For the Manager/), 1300));
    await safe('changed', () => press(page, page.locator('summary', { hasText: 'Show what changed' }), 1800));
  } },
  'lost-tones': { single: true, url: 'https://rizvihiqrar.github.io/iqrar-ai-art/lost-tones/', steps: async (page) => {
    await page.waitForTimeout(900);
    await safe('close', () => press(page, page.getByRole('button', { name: /close/i }), 500));
    for (const [x, y] of [[430, 150], [700, 210], [560, 300], [860, 260], [330, 330]]) await safe('tap', async () => { await page.mouse.move(x, y, { steps: 12 }); await page.waitForTimeout(200); await page.mouse.click(x, y); await page.waitForTimeout(800); });
  } },
  'hum-of-windows': { single: true, url: 'https://rizvihiqrar.github.io/iqrar-ai-art/hum-of-windows/', steps: async (page) => {
    await page.waitForTimeout(900);
    await safe('begin', async () => { await page.mouse.move(640, 640, { steps: 12 }); await page.mouse.click(640, 640); await page.waitForTimeout(900); });
    for (const [x, y] of [[700, 380], [820, 420], [560, 450], [900, 360]]) await safe('window', async () => { await page.mouse.move(x, y, { steps: 12 }); await page.waitForTimeout(250); await page.mouse.click(x, y); await page.waitForTimeout(900); });
  } },
};

const W = 800, H = 420;            // the size of the video
const VW = 1280, VH = 672;         // the size of the browser window (same shape)
const wanted = process.argv[2];
const out = process.argv[3] || 'assets/real';
// Each scene is recorded once for the dark theme and once for the light theme, so the card matches the site's theme: name-dark and name-light.
// A scene marked single (the art pieces, which have one look of their own) is recorded once, as name-dark.
const SCHEMES = process.argv[4] ? [process.argv[4]] : ['dark', 'light'];
if (!wanted) { console.error('Give a scene name or all: ' + Object.keys(SCENES).join(', ')); process.exit(1); }
const names = wanted === 'all' ? Object.keys(SCENES) : [wanted];
for (const n of names) if (!SCENES[n]) { console.error('Unknown scene: ' + n); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const [base, scheme] of names.flatMap((n) => (SCENES[n].single ? ['dark'] : SCHEMES).map((c) => [n, c]))) {
  const sc = SCENES[base];
  const name = `${base}-${scheme}`;
  const tmp = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'recp-'));
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, colorScheme: scheme, recordVideo: { dir: tmp, size: { width: W, height: H } } });
  // The page's own colour shows from the first frame, so a page that is still loading is never a white flash in a dark recording.
  await ctx.addInitScript((bg) => { const st = document.createElement('style'); st.textContent = 'html{background:' + bg + '}'; (document.head || document.documentElement).appendChild(st); }, scheme === 'dark' ? '#0f1115' : '#ffffff');
  await ctx.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      const c = document.createElement('div');
      c.style.cssText = 'position:fixed;left:-40px;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(3,105,161,.35);border:2px solid #0369a1;z-index:2147483647;pointer-events:none;transition:transform .08s';
      document.body.appendChild(c);
      addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; });
    });
  });
  if (sc.doc) await ctx.addInitScript(() => {
    const css = '#rail,.hero-art,.toast,#top,.crumb{display:none!important}main{margin-left:0!important;padding-left:0!important}';
    const add = () => { const st = document.createElement('style'); st.textContent = css; document.documentElement.appendChild(st); };
    if (document.documentElement) add(); else addEventListener('DOMContentLoaded', add);
  });
  const t0 = Date.now();
  const page = await ctx.newPage();
  try {
    await page.goto(sc.url, { waitUntil: 'load', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    if (sc.doc) await page.addStyleTag({ content: '#rail,.hero-art,.toast,#top,.crumb{display:none!important}main{margin-left:0!important;padding-left:0!important}' });
    // Quiet the things a viewer does not need: cookie bars and the like are left alone, but animations settle first.
    await page.waitForTimeout(900);
    const ready = (Date.now() - t0) / 1000;
    await page.mouse.move(VW * 0.62 + Math.floor(Math.random() * 40), VH * 0.55 + Math.floor(Math.random() * 40), { steps: 8 });
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    if (sc.steps) await sc.steps(page);
    else {
      const read = sc.read ?? 1300;
      await page.waitForTimeout(1100);
      for (let done = 0; done < read; done += 40) { await page.mouse.wheel(0, 40); await page.waitForTimeout(34); }
      await page.waitForTimeout(1300);
    }
    if (log.length) { console.log('  skipped: ' + log.join('; ')); log.length = 0; }
    const video = page.video();
    await ctx.close();
    fs.copyFileSync(await video.path(), path.join(out, `${name}.webm`));
    const size = fs.statSync(path.join(out, `${name}.webm`)).size;
    const sf = path.join(out, 'starts.json'); const st = fs.existsSync(sf) ? JSON.parse(fs.readFileSync(sf, 'utf8')) : {};
    st[name] = +(ready + 0.3).toFixed(1); fs.writeFileSync(sf, JSON.stringify(st, null, 1));
    console.log(`${name}: ready ${ready.toFixed(2)}s, start at about ${(ready + 0.3).toFixed(1)}, ${(size / 1024).toFixed(0)} KB`);
  } catch (e) {
    console.error(`${name}: FAILED ${e.message.split('\n')[0]}`);
    await ctx.close();
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}
await browser.close();
