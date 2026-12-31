// Draws the Pocket Fleet picture for the Projects panel, in the same window style and size as the Workbench picture:
// a slim sidebar (Scan lit) and one scan result on the right, with two recent scans below. Two files (light, dark) because an image cannot follow the site's theme switch.
// Run: node scripts/pocket-fleet-art.mjs
import { writeFileSync } from 'node:fs';

const T = {
  dark: { page: '#0e1013', card: '#15181d', hair: '#232832', text: '#f2f3f5', mute: '#9aa3b0', accent: '#d97757', own: '#e58b7c', ownBg: '#2a1f20', new: '#5fbf9b', newBg: '#16241f', want: '#cfae78', wantBg: '#262016', on: '#0e1013', bar: '#12151a', side: '#101318' },
  light: { page: '#ffffff', card: '#f6f7f9', hair: '#dfe3e8', text: '#14171c', mute: '#5b6472', accent: '#A94D2B', own: '#a8432f', ownBg: '#f8e8e4', new: '#0f6b4f', newBg: '#e3f3ec', want: '#8a5a24', wantBg: '#f4ebdc', on: '#ffffff', bar: '#f0f2f5', side: '#f3f4f7' },
};
const F = 'Roboto, Arial, Helvetica, sans-serif';
const MONO = "'JetBrains Mono', ui-monospace, Consolas, monospace";

function draw(c) {
  const W = 1000, H = 780, SB = 250, X = 290, R = 960;
  const items = [['Scan', true], ['Cars', false], ['Collections', false], ['Wishlist', false]];
  const side = items.map(([name, on], i) => {
    const y = 150 + i * 66;
    return `${on ? `<rect x="0" y="${y}" width="${SB}" height="56" fill="${c.accent}" fill-opacity="0.14"/><rect x="0" y="${y}" width="5" height="56" fill="${c.accent}"/>` : ''}<circle cx="36" cy="${y + 28}" r="5.5" fill="${on ? c.accent : c.mute}"/><text x="58" y="${y + 37}" font-size="27" font-weight="${on ? 700 : 500}" fill="${on ? c.text : c.mute}">${name}</text>`;
  }).join('');
  const more = `<text x="58" y="${150 + 4 * 66 + 36}" font-size="26" font-weight="500" fill="${c.mute}">+ 2 more</text>`;
  const row = (y, k, v) => `<line x1="${X}" y1="${y}" x2="${R}" y2="${y}" stroke="${c.hair}"/><text x="${X}" y="${y + 42}" font-size="28" fill="${c.mute}">${k}</text><text x="${R}" y="${y + 42}" text-anchor="end" font-size="30" font-weight="700" fill="${c.text}">${v}</text>`;
  const scan = (y, name, label, fg, bg) => `<text x="${X}" y="${y + 6}" font-size="27" font-weight="500" fill="${c.text}">${name}</text><rect x="${R - 210}" y="${y - 26}" width="210" height="44" rx="22" fill="${bg}" stroke="${fg}" stroke-opacity=".55" stroke-width="1.5"/><text x="${R - 105}" y="${y + 5}" text-anchor="middle" font-size="22" font-weight="700" fill="${fg}">${label}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${F}">
<rect width="${W}" height="${H}" fill="${c.page}"/>
<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="${c.page}" stroke="${c.hair}" stroke-width="1.5"/>
<path d="M0 15a15 15 0 0 1 15-15h${W - 30}a15 15 0 0 1 15 15v39H0z" fill="${c.bar}"/><line x1="0" y1="54" x2="${W}" y2="54" stroke="${c.hair}"/>
<circle cx="32" cy="27" r="8" fill="#ff5f57"/><circle cx="58" cy="27" r="8" fill="#febc2e"/><circle cx="84" cy="27" r="8" fill="#28c840"/>
<text x="${W / 2}" y="34" text-anchor="middle" font-size="24" font-weight="500" fill="${c.mute}" font-family="${MONO}">pocket-fleet · 42 cars</text>
<path d="M1 55h${SB - 1}v${H - 55 - 15}a14 14 0 0 1-14 14H15a14 14 0 0 1-14-14z" fill="${c.side}"/><line x1="${SB}" y1="55" x2="${SB}" y2="${H - 2}" stroke="${c.hair}"/>
<text x="36" y="116" font-size="22" font-weight="700" fill="${c.mute}" letter-spacing="1.5">MY FLEET (42)</text>
${side}${more}
<text x="${X}" y="126" font-size="46" font-weight="700" fill="${c.text}">Scan result</text>
<text x="${X}" y="166" font-size="24" fill="${c.mute}">QR label read at the shop</text>
<rect x="${X}" y="198" width="${R - X}" height="104" rx="16" fill="${c.card}" stroke="${c.hair}" stroke-width="1.5"/><rect x="${X}" y="198" width="8" height="104" rx="4" fill="${c.own}"/>
<text x="${X + 36}" y="248" font-size="38" font-weight="700" fill="${c.own}">Already owned x2</text><text x="${X + 36}" y="282" font-size="24" fill="${c.mute}">1967 Chevrolet Camaro</text>
${row(330, 'Colour', 'Blue')}${row(394, 'Packaging', 'Carded')}
<line x1="${X}" y1="458" x2="${R}" y2="458" stroke="${c.hair}"/>
<text x="${X}" y="510" font-size="24" font-weight="700" fill="${c.mute}" letter-spacing="1.5">RECENT SCANS</text>
${scan(562, '1989 Toyota Corolla', 'Not owned', c.new, c.newBg)}${scan(620, 'Twin Mill', 'On wishlist', c.want, c.wantBg)}
<rect x="${X}" y="676" width="264" height="58" rx="29" fill="${c.text}"/><text x="${X + 132}" y="712" text-anchor="middle" font-size="24" font-weight="700" fill="${c.on}">Scan next car</text>
</svg>
`;
}
for (const k of ['dark', 'light']) writeFileSync(new URL(`../assets/tiles/pocket-fleet-${k}.svg`, import.meta.url), draw(T[k]));
console.log('pocket fleet art written');
