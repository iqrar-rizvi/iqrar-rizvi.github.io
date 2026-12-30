import { test, expect } from '@playwright/test';
import { PAGES } from '../scripts/sample-look.mjs';

// The round icon in a notice box (the ! badge, and the check and cross variants) must sit on the middle of the first line of text.
// It used to be nudged down by a fixed 3px, which drifted off-centre. This measures the icon against the text, in light and dark, on a phone and a wide screen.
// The main site has no icon notice boxes of its own; its one status dot (the Local only badge on app pages) is measured the same way.
const SELECTORS = '.banner, .status, .box, .meta-strip .badge';
const SITE_PAGES = ['/apps/alert-enrichment/'];
const TOLERANCE = 2;
const NO_NOTICE = new Set(['/assets/knowledge-base/sample-search.html', '/assets/schema-docs/sample-dictionary.html']); // these pages have no notice box

async function measure(page) {
  return page.evaluate((sel) => {
    return [...document.querySelectorAll(sel)].filter((el) => el.getClientRects().length).map((el) => {
      const before = getComputedStyle(el, '::before');
      if (before.content === 'none' || before.content === 'normal') return null; // no icon on this box
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const bt = parseFloat(cs.borderTopWidth), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom), bb = parseFloat(cs.borderBottomWidth);
      const h = parseFloat(before.height), mt = parseFloat(before.marginTop), mb = parseFloat(before.marginBottom);
      // The icon is the first flex item: with flex-start it sits at the top margin edge, with center it is the middle of the content box.
      const content = r.height - bt - bb - pt - pb;
      if (!/^(flex-start|center)$/.test(cs.alignItems)) return { text: el.textContent.trim().slice(0, 40), cls: el.className, icon: -999, line: 0, h };
      const icon = cs.alignItems === 'center' ? r.top + bt + pt + content / 2 + (mt - mb) / 2 : r.top + bt + pt + mt + h / 2;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
      const t = w.nextNode();
      const range = document.createRange();
      range.selectNodeContents(t);
      const line = range.getClientRects()[0];
      return { text: el.textContent.trim().slice(0, 40), cls: el.className, icon, line: line.top + line.height / 2, h };
    }).filter(Boolean);
  }, SELECTORS);
}

const targets = [...PAGES.map((c) => `/${c.file}`), ...SITE_PAGES];

for (const url of targets) {
  for (const scheme of ['light', 'dark']) {
    for (const width of [390, 1440]) {
      test(`${url}: notice icons sit on the middle of the first text line (${scheme}, ${width}px)`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto(url);
        const boxes = await measure(page);
        for (const b of boxes) {
          expect(Math.abs(b.icon - b.line), `${url} ${b.cls} "${b.text}": icon centre ${b.icon.toFixed(1)} vs text centre ${b.line.toFixed(1)}`).toBeLessThanOrEqual(TOLERANCE);
        }
        if (!NO_NOTICE.has(url)) expect(boxes.length, `${url} has a notice box with an icon`).toBeGreaterThan(0);
      });
    }
  }
}

test('the shared notice CSS has no pixel nudge on the icon', async () => {
  const fs = await import('node:fs');
  const css = fs.readFileSync(new URL('../scripts/sample-shared.css', import.meta.url), 'utf8');
  expect(css).not.toMatch(/::before\{[^}]*translateY/);
});
