// The parts every page shares: the header with the name and the icons, and the one text list on the left.
const ICON = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 10.5V16M8 7.6v.1M12 16v-5.5M12 13c0-1.6 1-2.5 2.3-2.5S16.5 11.4 16.5 13v3"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
  x: '<path fill="currentColor" stroke="none" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
  github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 00-1.3-3.2 4.2 4.2 0 00-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 00-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 00-.1 3.2A4.6 4.6 0 004 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
};
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;
const link = (href, label, n) =>
  `<a href="${href}" target="_blank" rel="noopener" aria-label="${label} (opens in a new tab)" title="${label}">${svg(n)}</a>`;

// On the home page the name is the one h1, set large in the header. On every other page it is the same size, as a link to the home page, so the header never changes between pages.
export const header = ({ home = false } = {}) => `<header class="site"><div class="hr">${home ? '<h1 class="brand big"><a href="/">Iqrar Rizvi</a></h1>' : '<a class="brand big" href="/">Iqrar Rizvi</a>'}
<div class="ic" id="icons">
<button id="showmail" type="button" aria-expanded="false" aria-controls="mailbox" aria-label="Show email address" title="Email">${svg('mail')}</button>
${link('https://www.linkedin.com/in/iqrar-rizvi', 'LinkedIn', 'linkedin')}
${link('https://www.instagram.com/iqrar.rizvi.ai/', 'Instagram', 'instagram')}
${link('https://x.com/iqrar_rizvi_ai', 'X', 'x')}
${link('https://github.com/rizvihiqrar', 'GitHub', 'github')}
<button id="theme" type="button" aria-label="Switch to Dark Mode" title="Switch to Dark Mode"></button>
</div></div>
<div class="mailbox" id="mailbox" hidden aria-live="polite">
<p class="check-why" id="check-why">One quick sum shows my email address and keeps spam bots out.</p>
<form id="check" class="check" aria-describedby="check-why"><label for="ans" id="q">What is 4 + 3?</label><input id="ans" inputmode="numeric" autocomplete="off" aria-describedby="err"><button class="btn small" type="submit">Verify</button><span id="err" class="err" role="alert"></span></form>
<div class="reveal" id="reveal" hidden><span class="addr" id="addr"></span><button class="btn small" id="copy" type="button">Copy</button></div>
</div></header>`;

export const TOAST = '<div class="toast" id="toast" role="status"></div>';

// The four words after About Me are the four in the first sentence of About, in the same order. Projects comes next, and Art (side projects) last.
export const MENU = [
  ['about', 'About Me'],
  ['qa', 'QA Automation'],
  ['operations', 'Operations'],
  ['enablement', 'Enablement'],
  ['training', 'Training'],
  ['try', 'Projects'],
  ['art', 'Art'],
];
export const rail = () => MENU.map(([id, name]) => `<a class="item" href="#${id}">${name}</a>`).join('');
