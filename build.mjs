// Builds index.html and assets/ from src/. Run: node build.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { buildPages, buildWriting } from './src/pages.mjs';
import { buildEnablement } from './src/enablement.mjs';
import { buildTraining } from './src/training.mjs';
import { buildApps } from './src/apps.mjs';
import { buildOperations } from './src/operations.mjs';
import { LOGOS } from './src/logos.mjs';
import { fillIdeas } from './src/ideas.mjs';
import { fillPlatform } from './src/platform.mjs';
import { fillDevops } from './src/devops.mjs';
import { buildHome } from './src/home.mjs';
import { TILE_ART, WINDOW_BAR } from './src/tiles.mjs';
import { header, rail as railLinks } from './src/chrome.mjs';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const write = (p, s) => {
  const u = new URL(p, import.meta.url);
  fs.mkdirSync(new URL('.', u), { recursive: true });
  fs.writeFileSync(u, s);
};

// data.js is plain browser script: it defines IC, svg, SECTIONS, P, esc, thumb, ONE.
const ctx = vm.createContext({ Math, String });
vm.runInContext(fillDevops(fillPlatform(fillIdeas(read('./src/data.js')))), ctx);
const run = (code) => vm.runInContext(code, ctx);

const rail = railLinks();
// A drawing for each card: the same ones that animate elsewhere, here as the finished picture. They are held still by the stylesheet.
const thumbFor = (title) => (TILE_ART[title] ? TILE_ART[title]() : run(`(function(t){var T=THUMBS[t];return T?TH[T[0]](T[1]):''})(${JSON.stringify(title)})`));
const { sections } = buildHome(run('P'), thumbFor);

const chip = ([n, d]) => '<li><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor" fill-rule="evenodd"><path d="' + d + '"/></svg>' + n + '</li>';
// Six rows by what the tools do, each stretched to the page width. Every logo must sit in exactly one row.
const TOOL_ROWS = [
  ['Python', 'TypeScript', 'JavaScript', 'Node.js', 'React', 'SQL', 'DuckDB'],
  ['Playwright', 'Cypress', 'Cucumber', 'pytest', 'Pact', 'Testcontainers'],
  ['GraphQL', 'Postman', 'k6', 'Apache JMeter', 'axe', 'Checkly'],
  ['GitHub Actions', 'GitLab CI', 'Docker', 'Terraform', 'Kubernetes', 'Linux'],
  ['PostgreSQL', 'Prometheus', 'Grafana', 'Sentry', 'OpenTelemetry', 'Langfuse'],
  ['Git', 'Jira', 'TestRail', 'Claude Code', 'Excel'],
];
if ([...TOOL_ROWS.flat()].sort().join() !== Object.keys(LOGOS).sort().join()) throw new Error('The tool rows and the logos file list different tools');
const tools = '<div class="tools-wrap">' + TOOL_ROWS.map((row) => '<ul class="tools">' + row.map((n) => chip([n, LOGOS[n]])).join('') + '</ul>').join('') + '</div>';
const body = read('./src/body.html').replace('{{HEADER}}', () => header({ home: true })).replace('{{RAIL}}', () => rail).replace('{{TOOLS}}', () => tools).replace('{{SECTIONS}}', () => WINDOW_BAR + sections);

const favicon =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0f766e"/><text x="16" y="22" font-family="Arial" font-size="16" font-weight="700" text-anchor="middle" fill="#fff">IR</text></svg>'
  );

const desc =
  'Iqrar Rizvi: enablement, training, test automation and product work, with live examples.';
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Iqrar Rizvi: Enablement, Training and Test Automation</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="Iqrar Rizvi: Enablement, Training and Test Automation">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#0f1115">
<link rel="icon" href="${favicon}">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="stylesheet" href="assets/site.css">
</head>
${body}
<script src="assets/site.js"></script>
</body>
</html>
`;

write('./index.html', html);
write('./assets/site.css', read('./src/site.css'));
write('./assets/site.js', read('./src/theme.js') + read('./src/client.js'));
write('./assets/page.js', read('./src/theme.js'));
for (const dir of ['enablement', 'product-management', 'training', 'writing', 'apps', 'operations']) fs.rmSync(new URL(`./${dir}/`, import.meta.url), { recursive: true, force: true });
const art = ([kind, spec]) => run(`TH.${kind}(${JSON.stringify(spec)})`);
const pages = [...buildPages({ rail, favicon, art }), ...buildEnablement({ rail, favicon, art }), ...buildWriting({ rail, favicon, art }), ...(await buildTraining({ rail, favicon, art })), ...buildApps({ rail, favicon, art }), ...buildOperations({ rail, favicon })];
const built = new Set(pages.map((p) => p.url));
for (const u of run('P.map(function(p){return p.u||""})')) {
  if (u.startsWith('/') && !built.has(u)) throw new Error('Card links to a page that is not built: ' + u);
}
fs.writeFileSync(new URL('./.nojekyll', import.meta.url), '');
console.log('built index.html', html.length, 'bytes and', pages.length, 'pages');
