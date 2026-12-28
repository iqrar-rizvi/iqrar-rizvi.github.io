// Draws the Workbench picture for the Projects panel: a small window with a slim sidebar of the tools (Release Gate lit) and
// Release Gate as the hero on the right. Two files (light, dark) because an image cannot follow the site's theme switch.
// Run: node scripts/workbench-art.mjs
import { writeFileSync } from 'node:fs';

const T = {
  dark: { page: '#0e1013', card: '#15181d', hair: '#232832', text: '#f2f3f5', mute: '#9aa3b0', accent: '#d97757', yes: '#34d399', no: '#f87171', on: '#0e1013', bar: '#12151a', side: '#101318' },
  light: { page: '#ffffff', card: '#f6f7f9', hair: '#dfe3e8', text: '#14171c', mute: '#5b6472', accent: '#A94D2B', yes: '#0f8a5f', no: '#c0392b', on: '#ffffff', bar: '#f0f2f5', side: '#f3f4f7' },
};
const F = 'Roboto, Arial, Helvetica, sans-serif';
const MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

function draw(c) {
  // The sidebar: the label, four tool rows (Release Gate lit in coral) and a quiet "+ 4 more" line.
  const tools = [['Triage', false], ['Gate', true], ['Test Plan', false], ['Escalation', false]];
  const side = tools.map(([name, on], i) => {
    const y = 134 + i * 62;
    return `${on ? `<rect x="0" y="${y}" width="300" height="52" fill="${c.accent}" fill-opacity="0.14"/><rect x="0" y="${y}" width="5" height="52" fill="${c.accent}"/>` : ''}<circle cx="38" cy="${y + 26}" r="5" fill="${on ? c.accent : c.mute}" fill-opacity="${on ? 1 : 0.7}"/><text x="60" y="${y + 33}" font-size="22" font-weight="${on ? 700 : 500}" fill="${on ? c.accent : c.text}">${name}</text>`;
  }).join('');
  const more = `<text x="60" y="${134 + 4 * 62 + 33}" font-size="22" font-weight="500" fill="${c.mute}">+ 4 more</text>`;
  const gate = (y, name, res, color) => `<line x1="360" y1="${y}" x2="1182" y2="${y}" stroke="${c.hair}"/><text x="360" y="${y + 36}" font-size="22" font-weight="700" fill="${c.text}">${name}</text><rect x="1086" y="${y + 12}" width="96" height="34" rx="17" fill="none" stroke="${color}" stroke-width="1.5"/><text x="1134" y="${y + 36}" text-anchor="middle" font-size="18" font-weight="700" fill="${color}">${res}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 708" width="1260" height="708" font-family="${F}">
<rect width="1260" height="708" fill="${c.page}"/>
<rect x="0.75" y="0.75" width="1258.5" height="706.5" rx="14" fill="${c.page}" stroke="${c.hair}" stroke-width="1.5"/>
<path d="M0 15a15 15 0 0 1 15-15h1230a15 15 0 0 1 15 15v33H0z" fill="${c.bar}"/><line x1="0" y1="48" x2="1260" y2="48" stroke="${c.hair}"/>
<circle cx="30" cy="24" r="7" fill="#ff5f57"/><circle cx="54" cy="24" r="7" fill="#febc2e"/><circle cx="78" cy="24" r="7" fill="#28c840"/>
<text x="630" y="30" text-anchor="middle" font-size="17" font-weight="500" fill="${c.mute}" font-family="${MONO}">workbench · 8 local tools</text>
<path d="M1 49h299v642a14 14 0 0 1-14 14H15a14 14 0 0 1-14-14z" fill="${c.side}"/><line x1="300" y1="49" x2="300" y2="706" stroke="${c.hair}"/>
<text x="38" y="106" font-size="17" font-weight="700" fill="${c.mute}" letter-spacing="1.5">TOOLS (8)</text>
${side}${more}
<text x="360" y="118" font-size="40" font-weight="700" fill="${c.text}">Release Gate</text>
<text x="360" y="154" font-size="21" fill="${c.mute}">Can this release ship, and why not?</text>
<rect x="360" y="190" width="822" height="96" rx="16" fill="${c.card}" stroke="${c.hair}" stroke-width="1.5"/><rect x="360" y="190" width="8" height="96" rx="4" fill="${c.no}"/>
<text x="400" y="255" font-size="48" font-weight="700" fill="${c.no}">NO-GO</text><text x="1158" y="252" text-anchor="end" font-size="26" fill="${c.mute}">2.4.0</text>
${gate(314, 'Smoke tests', 'Pass', c.yes)}${gate(370, 'API contract', 'Fail', c.no)}${gate(426, 'Performance', 'Pass', c.yes)}
<line x1="360" y1="482" x2="1182" y2="482" stroke="${c.hair}"/>
<text x="360" y="524" font-size="17" font-weight="700" fill="${c.mute}" letter-spacing="1.5">BLOCKING</text>
<circle cx="374" cy="560" r="5" fill="${c.no}"/><text x="394" y="567" font-size="21" fill="${c.text}">API contract: failed, and the policy requires it.</text>
<rect x="360" y="610" width="226" height="54" rx="27" fill="${c.text}"/><text x="473" y="644" text-anchor="middle" font-size="20" font-weight="700" fill="${c.on}">Copy Markdown</text>
</svg>
`;
}
for (const k of ['dark', 'light']) writeFileSync(new URL(`../assets/tiles/workbench-${k}.svg`, import.meta.url), draw(T[k]));
console.log('workbench art written');
