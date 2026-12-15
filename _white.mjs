// node white.mjs name... -> reports frames whose average brightness is high (a white flash)
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const names = process.argv.slice(2);
const starts = JSON.parse(fs.readFileSync('assets/real/starts.json', 'utf8'));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 800, height: 420 } });
for (const name of names) {
  await p.goto('http://127.0.0.1:4196/assets/real/' + name + '.webm');
  const res = await p.evaluate(async (start) => {
    const v = document.querySelector('video'); await new Promise(r => v.readyState >= 1 ? r() : v.addEventListener('loadedmetadata', r));
    const c = document.createElement('canvas'); c.width = 80; c.height = 42; const x = c.getContext('2d');
    const bad = [];
    for (let t = start; t < v.duration - 0.05; t += 0.1) {
      v.pause(); await new Promise(r => { v.onseeked = r; v.currentTime = t; });
      x.drawImage(v, 0, 0, 80, 42); const d = x.getImageData(0, 0, 80, 42).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3;
      const m = s / (d.length / 4); if (m > 150) bad.push(+t.toFixed(1) + ':' + Math.round(m));
    }
    return { dur: v.duration, bad };
  }, starts[name] || 0);
  console.log(name, 'start', starts[name], res.bad.length ? 'WHITE ' + res.bad.join(' ') : 'ok');
}
await b.close();
