// Builds index.html and assets/ from src/. Run: node build.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { buildPages, buildWriting } from './src/pages.mjs';
import { buildEnablement } from './src/enablement.mjs';
import { buildTraining } from './src/training.mjs';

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
    var inner=thumb(p.t)+'<div class="body"><h3>'+esc(p.t)+(ext?' <span class="ext" aria-hidden="true">\\u2197</span>':'')+'</h3><p class="blurb2">'+esc(one)+'</p>'+'</div>';
    if(p.soon||!p.u)return '<div class="card soon" style="--sc:'+s.color+'">'+inner+'</div>';
    return '<a class="card" href="'+p.u+'"'+(ext?' target="_blank" rel="noopener"':'')+' style="--sc:'+s.color+'" aria-label="'+esc(p.t+': '+one)+'">'+inner+'</a>';
  }
  function rows(g){
    return (g!=='Next'||P.some(function(p){return p.s===s.id&&p.g!==g})?'<p class="grp">'+g+'</p>':'')+'<ul class="plan">'+P.filter(function(p){return p.s===s.id&&p.g===g}).map(function(p){return '<li><b>'+(p.u?'<a href="'+p.u+'">'+esc(p.t)+'</a>':esc(p.t))+'</b><span>'+esc(p.b)+'</span><em>'+esc(p.tags[0][0])+'</em></li>'}).join('')+'</ul>';
  }
  var cards=s.id==='roadmap'?['Now','Next'].filter(function(g){return P.some(function(p){return p.s===s.id&&p.g===g})}).map(rows).join(''):'<div class="grid">'+P.filter(function(p){return p.s===s.id}).map(card).join('')+'</div>';
  return '<section id="'+s.id+'" data-sec="'+s.id+'"><div class="head"><h2>'+s.title+'</h2></div><p class="intro">'+s.intro+'</p>'+cards+'</section>';
}).join('')`);

// The welcome scene lists the topics in two columns, read downwards, so it follows the menu.
const tiles = run(`(function(){var about={enablement:'Guides',training:'Courses','test-automation':'Tests',product:'Case studies',apps:'Small apps',writing:'Samples',art:'Interactive'};
  var l=SECTIONS.filter(function(s){return s.id!=='roadmap'}),rows=Math.ceil(l.length/2),h=Math.min(68,Math.floor(220/rows)),top=140-rows*h/2,w=275;
  return l.map(function(s,k){if(!about[s.id])throw new Error('No welcome tile text for '+s.id);var r=k%rows,x=240+Math.floor(k/rows)*300,y=top+r*h,m=y+h/2;
    return '          <g class="a pop tile" data-to="'+s.id+'" style="--t:'+(1.6+k*.4).toFixed(1)+'s">'+(r?'<path class="rule" d="M'+x+' '+y+'h'+w+'"/>':'')+'<rect class="hit" x="'+x+'" y="'+(y+4)+'" width="'+w+'" height="'+(h-8)+'" rx="10"/><circle cx="'+(x+13)+'" cy="'+m+'" r="6" fill="'+s.color+'"/><text class="ink" x="'+(x+28)+'" y="'+(m+6)+'" font-size="16" font-weight="600">'+esc(s.rail)+'</text><text class="dimt sub" x="'+(x+w-32)+'" y="'+(m+5)+'" font-size="13" text-anchor="end">'+esc(about[s.id])+'</text><text class="dimt arrow" x="'+(x+w-22)+'" y="'+(m+5)+'" font-size="15" aria-hidden="true">\\u2192</text></g>'}).join('\\n')})()`);

const body = read('./src/body.html').replace('{{TILES}}', () => tiles).replace('{{RAIL}}', () => rail).replace('{{SECTIONS}}', () => sections);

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
for (const dir of ['enablement', 'product-management', 'training', 'writing']) fs.rmSync(new URL(`./${dir}/`, import.meta.url), { recursive: true, force: true });
const art = ([kind, spec]) => run(`TH.${kind}(${JSON.stringify(spec)})`);
const pages = [...buildPages({ rail, favicon, art }), ...buildEnablement({ rail, favicon, art }), ...buildWriting({ rail, favicon, art }), ...(await buildTraining({ rail, favicon, art }))];
const built = new Set(pages.map((p) => p.url));
for (const u of run('P.map(function(p){return p.u||""})')) {
  if (u.startsWith('/') && !built.has(u)) throw new Error('Card links to a page that is not built: ' + u);
}
fs.writeFileSync(new URL('./.nojekyll', import.meta.url), '');
console.log('built index.html', html.length, 'bytes and', pages.length, 'pages');
