// Builds index.html and assets/ from src/. Run: node build.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { buildPages, buildWriting } from './src/pages.mjs';
import { buildEnablement } from './src/enablement.mjs';
import { buildTraining } from './src/training.mjs';
import { buildApps } from './src/apps.mjs';

const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const write = (p, s) => {
  const u = new URL(p, import.meta.url);
  fs.mkdirSync(new URL('.', u), { recursive: true });
  fs.writeFileSync(u, s);
};

// data.js is plain browser script: it defines IC, svg, SECTIONS, P, esc, thumb, ONE.
const ctx = vm.createContext({ Math, String });
vm.runInContext(read('./src/data.js'), ctx);
const run = (code) => vm.runInContext(code, ctx);

// A section with nothing in it yet is left off the page and the menu until it has a card.
run('SECTIONS=SECTIONS.filter(function(s){return P.some(function(p){return p.s===s.id})})');

const rail =
  '<div class="top"><a class="brand" href="/">Iqrar Rizvi</a><button class="icon-btn" id="theme" aria-label="Switch to Dark Mode" title="Switch to Dark Mode"></button></div>' +
  run(
    `'<a class="item" href="#home"><span>'+svg('home')+'</span>Home</a>'+SECTIONS.map(function(s){return '<a class="item" href="#'+s.id+'"><span>'+svg(s.icon)+'</span>'+s.rail+'</a>'}).join('')+'<a class="item" href="#about"><span>'+svg('user')+'</span>About</a><a class="item" href="#contact"><span>'+svg('mail')+'</span>Contact</a>'`
  );

const sections = run(`SECTIONS.map(function(s){
  function card(p){
    var one=ONE[p.t]||p.b,ext=p.u&&/^https?:/.test(p.u);
    var inner=thumb(p.t)+'<div class="body"><h3>'+esc(p.t)+(ext?' <span class="ext" aria-hidden="true">\\u2197</span>':'')+(p.chip?' <span class="chip blue"><i></i>'+esc(p.chip)+'</span>':'')+'</h3><p class="blurb2">'+esc(one)+'</p>'+(p.r?'<div class="res">'+esc(p.r)+'</div>':'')+'</div>';
    if(p.soon||!p.u)return '<div class="card soon" style="--sc:'+s.color+'">'+inner+'</div>';
    return '<a class="card" href="'+p.u+'"'+(ext?' target="_blank" rel="noopener"':'')+' style="--sc:'+s.color+'" aria-label="'+esc(p.t+': '+one+(p.r?' '+p.r+'.':''))+'">'+inner+'</a>';
  }
  function rows(g){
    return (g!=='Next'||P.some(function(p){return p.s===s.id&&p.g!==g})?'<p class="grp">'+g+'</p>':'')+'<ul class="plan">'+P.filter(function(p){return p.s===s.id&&p.g===g}).map(function(p){return '<li><b>'+(p.u?'<a href="'+p.u+'">'+esc(p.t)+'</a>':esc(p.t))+'</b><span>'+esc(p.b)+'</span><em>'+esc(p.tags[0][0])+'</em></li>'}).join('')+'</ul>';
  }
  var cards=s.id==='roadmap'?['Now','Next'].filter(function(g){return P.some(function(p){return p.s===s.id&&p.g===g})}).map(rows).join(''):'<div class="grid">'+P.filter(function(p){return p.s===s.id}).map(card).join('')+'</div>';
  return '<section id="'+s.id+'" data-sec="'+s.id+'"><div class="head"><h2 style="--sc:'+s.color+'">'+(s.acc?s.title.replace(s.acc,'<span class="acc">'+s.acc+'</span>'):s.title)+'</h2></div><p class="intro">'+s.intro+'</p>'+cards+'</section>';
}).join('')`);

// The welcome scene offers one pill per topic, so it follows the menu. The pills are HTML, so they
// stay the size of Start Tour however small the drawing gets; the drawing gets small copies for phones.
const welcome = run(`(function(){var about={enablement:'Guides',training:'Courses','test-automation':['Automation','Tests'],product:'Impact',apps:'Small apps',writing:'Samples',art:'Interactive'};
  var l=SECTIONS.filter(function(s){return s.id!=='roadmap'}),rows=Math.ceil(l.length/2);
  var links=l.map(function(s){var a=about[s.id];if(!a)throw new Error('No welcome pill text for '+s.id);var tag=[].concat(a)[0],name=[].concat(a)[1]||s.rail;
    return '        <li><a class="topic" href="#'+s.id+'"><span class="topicpill" style="--c:'+s.color+'">'+esc(name)+' <span aria-hidden="true">\\u2192</span></span><span class="tg">'+esc(tag)+'</span></a></li>'}).join('\\n');
  var mini=l.map(function(s,k){return '          <rect class="mini" x="'+(300+Math.floor(k/rows)*250)+'" y="'+(52+(k%rows)*Math.min(56,Math.floor(168/rows)))+'" width="210" height="34" rx="17" fill="'+s.color+'"/>'}).join('\\n');
  return {mini:mini,list:'      <div class="topics"><p>Welcome to Iqrar’s Portfolio</p><ul style="--rows:'+rows+'">\\n'+links+'\\n      </ul></div>'}})()`);

const body = read('./src/body.html').replace('{{MINI}}', () => welcome.mini).replace('{{TOPICS}}', () => welcome.list).replace('{{RAIL}}', () => rail).replace('{{SECTIONS}}', () => sections);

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
for (const dir of ['enablement', 'product-management', 'training', 'writing', 'apps']) fs.rmSync(new URL(`./${dir}/`, import.meta.url), { recursive: true, force: true });
const art = ([kind, spec]) => run(`TH.${kind}(${JSON.stringify(spec)})`);
const pages = [...buildPages({ rail, favicon, art }), ...buildEnablement({ rail, favicon, art }), ...buildWriting({ rail, favicon, art }), ...(await buildTraining({ rail, favicon, art })), ...buildApps({ rail, favicon, art })];
const built = new Set(pages.map((p) => p.url));
for (const u of run('P.map(function(p){return p.u||""})')) {
  if (u.startsWith('/') && !built.has(u)) throw new Error('Card links to a page that is not built: ' + u);
}
fs.writeFileSync(new URL('./.nojekyll', import.meta.url), '');
console.log('built index.html', html.length, 'bytes and', pages.length, 'pages');
