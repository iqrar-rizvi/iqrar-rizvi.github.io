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
  // 1000 x 780: a narrower, taller window than before, so the text is bigger at card size and the picture fills the column.
  const W = 1000, H = 780, SB = 250, X = 290, R = 960;
  const tools = [['Triage', false], ['Gate', true], ['Test Plan', false], ['Escalation', false]];
  const side = tools.map(([name, on], i) => {
    const y = 150 + i * 66;
    return `${on ? `<rect x="0" y="${y}" width="${SB}" height="56" fill="${c.accent}" fill-opacity="0.14"/><rect x="0" y="${y}" width="5" height="56" fill="${c.accent}"/>` : ''}<circle cx="36" cy="${y + 28}" r="5.5" fill="${on ? c.accent : c.mute}" fill-opacity="${on ? 1 : 0.7}"/><text x="58" y="${y + 36}" font-size="26" font-weight="${on ? 700 : 500}" fill="${on ? c.accent : c.text}">${name}</text>`;
  }).join('');
  const more = `<text x="58" y="${150 + 4 * 66 + 36}" font-size="26" font-weight="500" fill="${c.mute}">+ 10 more</text>`;
  const gate = (y, name, res, color) => `<line x1="${X}" y1="${y}" x2="${R}" y2="${y}" stroke="${c.hair}"/><text x="${X}" y="${y + 42}" font-size="30" font-weight="700" fill="${c.text}">${name}</text><rect x="${R - 112}" y="${y + 12}" width="112" height="40" rx="20" fill="none" stroke="${color}" stroke-width="2"/><text x="${R - 56}" y="${y + 40}" text-anchor="middle" font-size="22" font-weight="700" fill="${color}">${res}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${F}">
<rect width="${W}" height="${H}" fill="${c.page}"/>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="${c.page}" stroke="${c.hair}" stroke-width="1.5"/>
<path d="M0 15a15 15 0 0 1 15-15h${W - 30}a15 15 0 0 1 15 15v39H0z" fill="${c.bar}"/><line x1="0" y1="54" x2="${W}" y2="54" stroke="${c.hair}"/>
<circle cx="32" cy="27" r="8" fill="#ff5f57"/><circle cx="58" cy="27" r="8" fill="#febc2e"/><circle cx="84" cy="27" r="8" fill="#28c840"/>
<text x="${W / 2}" y="34" text-anchor="middle" font-size="24" font-weight="500" fill="${c.mute}" font-family="${MONO}">workbench · 14 local tools</text>
<path d="M1 55h${SB - 1}v${H - 55 - 15}a14 14 0 0 1-14 14H15a14 14 0 0 1-14-14z" fill="${c.side}"/><line x1="${SB}" y1="55" x2="${SB}" y2="${H - 2}" stroke="${c.hair}"/>
<text x="36" y="116" font-size="22" font-weight="700" fill="${c.mute}" letter-spacing="1.5">TOOLS (14)</text>
${side}${more}
<text x="${X}" y="126" font-size="46" font-weight="700" fill="${c.text}">Release Gate</text>
<text x="${X}" y="166" font-size="24" fill="${c.mute}">Can this release ship, and why not?</text>
<rect x="${X}" y="198" width="${R - X}" height="104" rx="16" fill="${c.card}" stroke="${c.hair}" stroke-width="1.5"/><rect x="${X}" y="198" width="8" height="104" rx="4" fill="${c.no}"/>
<text x="${X + 36}" y="268" font-size="56" font-weight="700" fill="${c.no}">NO-GO</text><text x="${R - 24}" y="264" text-anchor="end" font-size="30" fill="${c.mute}">2.4.0</text>
${gate(330, 'Smoke tests', 'Pass', c.yes)}${gate(394, 'API contract', 'Fail', c.no)}${gate(458, 'Performance', 'Pass', c.yes)}
<line x1="${X}" y1="522" x2="${R}" y2="522" stroke="${c.hair}"/>
<text x="${X}" y="574" font-size="24" font-weight="700" fill="${c.mute}" letter-spacing="1.5">BLOCKING</text>
<circle cx="${X + 7}" cy="612" r="6" fill="${c.no}"/><text x="${X + 26}" y="620" font-size="27" fill="${c.text}">API contract: failed, and the policy requires it.</text>
<rect x="${X}" y="666" width="264" height="62" rx="31" fill="${c.text}"/><text x="${X + 132}" y="705" text-anchor="middle" font-size="24" font-weight="700" fill="${c.on}">Copy Markdown</text>
</svg>
`;
}
for (const k of ['dark', 'light']) writeFileSync(new URL(`../assets/tiles/workbench-${k}.svg`, import.meta.url), draw(T[k]));
console.log('workbench art written');
