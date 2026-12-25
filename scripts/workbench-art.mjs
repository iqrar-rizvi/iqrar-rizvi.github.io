// Draws the Workbench picture for the Explore panel: Release Triage on the left, Release Gate on the right, inside one
// window. Two files (light, dark) because an image cannot follow the site's theme switch. Run: node scripts/workbench-art.mjs
import { writeFileSync } from 'node:fs';

const T = {
  dark: { page: '#0e1013', card: '#15181d', hair: '#232832', text: '#f2f3f5', mute: '#9aa3b0', accent: '#d97757', yes: '#34d399', no: '#f87171', on: '#0e1013', bar: '#12151a' },
  light: { page: '#ffffff', card: '#f6f7f9', hair: '#dfe3e8', text: '#14171c', mute: '#5b6472', accent: '#b4532f', yes: '#0f8a5f', no: '#c0392b', on: '#ffffff', bar: '#f0f2f5' },
};
const F = 'Roboto, Arial, Helvetica, sans-serif';

function pill(c, x, y, w, label, color, filled) {
  return `<rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="${filled ? color : 'none'}" fill-opacity="${filled ? 0.16 : 1}" stroke="${color}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 23}" text-anchor="middle" font-size="17" font-weight="700" fill="${c.text}">${label}</text>`;
}
function status(c, x, y, label, color) {
  const w = label.length * 9.6 + 26;
  return `<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="none" stroke="${color}" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-size="14" font-weight="700" fill="${color === c.mute ? c.mute : c.text}">${label}</text>`;
}
function draw(c) {
  const toggle = (x, label, w, on) => `<rect x="${x}" y="226" width="${w}" height="46" rx="23" fill="${on ? c.accent : c.card}" fill-opacity="${on ? 0.18 : 1}" stroke="${on ? c.accent : c.hair}" stroke-width="1.5"/><text x="${x + w / 2}" y="256" text-anchor="middle" font-size="19" font-weight="700" fill="${on ? c.text : c.mute}">${on ? '✓ ' : ''}${label}</text>`;
  const row = (y, title, tag, color, dim) => `<g opacity="${dim ? 0.7 : 1}"><rect x="78" y="${y}" width="500" height="74" rx="14" fill="${dim ? 'none' : c.card}" stroke="${c.hair}" stroke-width="1.5"/><text x="102" y="${y + 33}" font-size="21" font-weight="700" fill="${c.text}">${title}</text>${status(c, 102 + title.length * 11.2 + 12, y + 14, tag, color)}<text x="102" y="${y + 58}" font-size="16" fill="${c.mute}">${dim ? 'Nothing for support or customers changes.' : 'Customers see this, so write it down.'}</text></g>`;
  const gate = (y, name, res, color) => `<line x1="676" y1="${y}" x2="1182" y2="${y}" stroke="${c.hair}"/><text x="676" y="${y + 36}" font-size="19" font-weight="700" fill="${c.text}">${name}</text><rect x="1096" y="${y + 14}" width="86" height="30" rx="15" fill="none" stroke="${color}" stroke-width="1.5"/><text x="1139" y="${y + 35}" text-anchor="middle" font-size="15" font-weight="700" fill="${color}">${res}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 708" width="1260" height="708" font-family="${F}">
<rect width="1260" height="708" fill="${c.page}"/>
<rect x="0.75" y="0.75" width="1258.5" height="706.5" rx="14" fill="${c.page}" stroke="${c.hair}" stroke-width="1.5"/>
<path d="M0 15a15 15 0 0 1 15-15h1230a15 15 0 0 1 15 15v33H0z" fill="${c.bar}"/><line x1="0" y1="48" x2="1260" y2="48" stroke="${c.hair}"/>
<circle cx="30" cy="24" r="7" fill="#ff5f57"/><circle cx="54" cy="24" r="7" fill="#febc2e"/><circle cx="78" cy="24" r="7" fill="#28c840"/>
<text x="630" y="30" text-anchor="middle" font-size="16" font-weight="500" fill="${c.mute}">Workbench</text>
<text x="78" y="118" font-size="40" font-weight="700" fill="${c.text}">Release Triage</text>
<text x="78" y="154" font-size="19" fill="${c.mute}">Which notes, guides and replies does this change need?</text>
<text x="78" y="208" font-size="17" font-weight="700" fill="${c.mute}" letter-spacing="1">WHO IS AFFECTED</text>
${toggle(78, 'Customers', 150, true)}${toggle(244, 'Support', 128, true)}${toggle(388, 'Internal operations', 210, false)}
${row(302, 'Release note', 'Needed', c.yes, false)}${row(390, 'Support macro', 'Needed', c.yes, false)}${row(478, 'Training note', 'Skipped', c.mute, true)}
<rect x="78" y="580" width="214" height="52" rx="26" fill="${c.text}"/><text x="185" y="613" text-anchor="middle" font-size="19" font-weight="700" fill="${c.on}">Copy Markdown</text>
<rect x="306" y="580" width="238" height="52" rx="26" fill="none" stroke="${c.hair}" stroke-width="1.5"/><text x="425" y="613" text-anchor="middle" font-size="19" font-weight="700" fill="${c.text}">Copy Gemini Prompt</text>
<line x1="630" y1="84" x2="630" y2="670" stroke="${c.hair}"/>
<text x="676" y="118" font-size="40" font-weight="700" fill="${c.text}">Release Gate</text>
<text x="676" y="154" font-size="19" fill="${c.mute}">Can this release ship, and why not?</text>
<rect x="676" y="190" width="506" height="92" rx="16" fill="${c.card}" stroke="${c.hair}" stroke-width="1.5"/><rect x="676" y="190" width="8" height="92" rx="4" fill="${c.no}"/>
<text x="712" y="251" font-size="46" font-weight="700" fill="${c.no}">NO-GO</text><text x="1158" y="248" text-anchor="end" font-size="22" fill="${c.mute}">2.4.0</text>
${gate(310, 'Smoke tests', 'Pass', c.yes)}${gate(366, 'API contract', 'Fail', c.no)}${gate(422, 'Performance', 'Pass', c.yes)}
<line x1="676" y1="478" x2="1182" y2="478" stroke="${c.hair}"/>
<text x="676" y="520" font-size="17" font-weight="700" fill="${c.mute}" letter-spacing="1">BLOCKING</text>
<circle cx="690" cy="556" r="5" fill="${c.no}"/><text x="710" y="562" font-size="19" fill="${c.text}">API contract: failed, and the policy requires it.</text>
</svg>
`;
}
for (const k of ['dark', 'light']) writeFileSync(new URL(`../assets/tiles/workbench-${k}.svg`, import.meta.url), draw(T[k]));
console.log('workbench art written');
