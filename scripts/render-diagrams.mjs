// Renders every mermaid block in content/**/full/*.md to a static SVG next to the content.
// Run when a diagram changes: npm run diagrams. The SVGs are committed, so the site needs no diagram script.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const root = path.resolve(import.meta.dirname, '..');
const lib = path.join(root, 'node_modules/mermaid/dist/mermaid.min.js');

const jobs = [];
for (const sec of fs.readdirSync(path.join(root, 'content'))) {
  const full = path.join(root, 'content', sec, 'full');
  if (!fs.existsSync(full)) continue;
  for (const f of fs.readdirSync(full).filter((x) => x.endsWith('.md'))) {
    const md = fs.readFileSync(path.join(full, f), 'utf8').replaceAll('\r\n', '\n');
    [...md.matchAll(/```mermaid\n([\s\S]*?)```/g)].forEach((m, i) => {
      jobs.push({ out: path.join(root, 'content', sec, 'diagrams', `${f.replace(/\.md$/, '')}-${i + 1}.svg`), code: m[1] });
    });
  }
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent('<html><body></body></html>');
await page.addScriptTag({ path: lib });
await page.evaluate(() => mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict', flowchart: { htmlLabels: false } }));
fs.mkdirSync(path.join(root, 'content/product-management/diagrams'), { recursive: true });
let n = 0;
for (const j of jobs) {
  const svg = await page.evaluate(async ({ code, id }) => (await mermaid.render(id, code)).svg, { code: j.code, id: `d${n++}` });
  fs.mkdirSync(path.dirname(j.out), { recursive: true });
  fs.writeFileSync(j.out, svg.replaceAll('\r\n', '\n') + '\n');
}
await browser.close();
console.log('rendered', jobs.length, 'diagrams');
