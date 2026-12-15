var SUN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>';
/* theme */
(function(){var r=document.documentElement,b=document.getElementById('theme');
 function set(t){r.setAttribute('data-theme',t);var d=t==='dark';b.innerHTML=d?SUN:MOON;var l=d?'Switch to Light Mode':'Switch to Dark Mode';b.setAttribute('aria-label',l);b.title=l}
 var s;try{s=localStorage.getItem('theme')}catch(e){}
 set(s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
 b.onclick=function(){var n=r.getAttribute('data-theme')==='dark'?'light':'dark';set(n);try{localStorage.setItem('theme',n)}catch(e){}};})();

// A lesson plays when it scrolls into view. Without this script it is simply all shown.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.lesson').forEach(function (fig) {
    if (still || !window.IntersectionObserver) return;
    var play = fig.querySelector('.lesson-play'), lines = fig.querySelectorAll('.l'), last = lines[lines.length - 1];
    function label(paused) { fig.classList.toggle('held', paused); play.textContent = paused ? 'Play' : 'Pause'; }
    function start() {
      fig.classList.remove('run', 'over');
      void fig.offsetWidth;
      fig.classList.add('run');
      label(false);
    }
    fig.classList.add('wait');
    play.textContent = 'Play';
    fig.querySelector('.lesson-controls').hidden = false;
    var seen = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      seen.disconnect();
      start();
    }, { rootMargin: '0px 0px -25% 0px' });
    seen.observe(fig);
    last.addEventListener('animationend', function () { fig.classList.add('over'); play.textContent = 'Play'; });
    play.addEventListener('click', function () {
      seen.disconnect();
      if (!fig.classList.contains('run') || fig.classList.contains('over')) start();
      else label(!fig.classList.contains('held'));
    });
    fig.querySelector('.lesson-again').addEventListener('click', function () { seen.disconnect(); start(); });
  });
})();

// The schedule and the quiz take the place of the plain table and list.
document.querySelectorAll('.practice').forEach(function (p) {
  p.querySelector('.plain').hidden = true;
  p.querySelector('.app').hidden = false;
});

document.querySelectorAll('.sched').forEach(function (root) {
  root.addEventListener('click', function (e) {
    var day = e.target.closest('.day');
    if (day) {
      root.querySelectorAll('.day').forEach(function (d) { d.setAttribute('aria-pressed', d === day); });
      root.querySelectorAll('.daypanel').forEach(function (p) {
        p.hidden = p.dataset.for !== day.dataset.day;
        // Putting the picture back stops a video that is playing in a day no longer shown.
        var frame = p.hidden && p.querySelector('iframe');
        if (frame) frame.parentNode.innerHTML = frame.parentNode.poster;
      });
      return;
    }
    var play = e.target.closest('.vid-play');
    if (!play) return;
    // Nothing plays from YouTube until the reader asks for it.
    var box = play.parentNode, frame = document.createElement('iframe');
    box.poster = box.innerHTML;
    frame.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.id + '?autoplay=1';
    frame.title = play.getAttribute('aria-label').replace('Play the video', 'Video');
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    box.replaceChildren(frame);
    frame.focus();
  });
});

document.querySelectorAll('.quiz').forEach(function (root) {
  var items = root.querySelectorAll('.qitem'), next = root.querySelector('.next'), end = root.querySelector('.qend'),
    qn = root.querySelector('.qn'), qs = root.querySelector('.qs'), bar = root.querySelector('.qbar i'), i = 0, score = 0;
  function count() { qs.textContent = score + ' correct'; }
  function draw() {
    var over = i >= items.length;
    items.forEach(function (x, k) { x.hidden = k !== i; });
    next.hidden = true;
    end.hidden = !over;
    bar.style.width = (i * 100 / items.length) + '%';
    qn.textContent = over ? 'Done' : 'Question ' + (i + 1) + ' of ' + items.length;
    count();
    if (over) end.querySelector('p').textContent = 'Score: ' + score + ' of ' + items.length + '. ' + root.getAttribute(score >= +root.dataset.pass ? 'data-pass-message' : 'data-fail-message');
  }
  // Focus follows the quiz, so a keyboard or screen reader is never left on a button that has gone.
  function go() { draw(); (i < items.length ? items[i].querySelector('.qtext') : end.querySelector('p')).focus(); }
  root.addEventListener('click', function (e) {
    var opt = e.target.closest('.opt');
    if (opt) {
      var item = opt.closest('.qitem');
      if (item.classList.contains('done')) return;
      var opts = item.querySelectorAll('.opt'), right = +item.dataset.answer, ok = opts[right] === opt, why = item.querySelector('.why');
      item.classList.add('done');
      if (ok) score++;
      else opt.classList.add('wrong');
      opts[right].classList.add('right');
      opts.forEach(function (o) { o.setAttribute('aria-disabled', 'true'); });
      why.textContent = (ok ? '✓ Correct. ' : '✗ Not quite. The answer is: ' + opts[right].textContent.replace(/\.$/, '') + '. ') + why.dataset.why;
      count();
      next.textContent = i === items.length - 1 ? 'See score' : 'Next question';
      next.hidden = false;
      next.focus();
      return;
    }
    if (e.target.closest('.next')) { i++; go(); }
    if (e.target.closest('.again')) {
      i = 0;
      score = 0;
      items.forEach(function (x) {
        x.classList.remove('done');
        x.querySelector('.why').textContent = '';
        x.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('right', 'wrong'); o.removeAttribute('aria-disabled'); });
      });
      go();
    }
  });
  draw();
});

document.querySelectorAll('.copy').forEach(function (b) {
  var timer;
  b.hidden = false;
  function say(word) {
    b.textContent = word;
    clearTimeout(timer);
    timer = setTimeout(function () { b.textContent = 'Copy'; }, 2000);
  }
  b.addEventListener('click', function () {
    var text = b.closest('.copybox').querySelector('code').textContent.replace(/\n$/, '');
    if (!navigator.clipboard) return say('Copy failed');
    navigator.clipboard.writeText(text).then(function () { say('Copied'); }, function () { say('Copy failed'); });
  });
});

// Replay an animation on a project page: putting the drawing back in the page starts it again.
document.querySelectorAll('.replay').forEach(function (b) {
  b.addEventListener('click', function () {
    var fig = b.closest('figure, .live'), vid = fig.querySelector('video'), pic = fig.querySelector('img'), svg = fig.querySelector('svg');
    if (vid) { vid.currentTime = +vid.dataset.start || 0; vid.play(); var p = fig.querySelector('.vpause'); if (p) { p.setAttribute('aria-pressed', 'false'); p.textContent = 'Pause'; } return; }
    if (pic) { var next = pic.getAttribute('src').split('?')[0] + '?r=' + Date.now(), pre = new Image(); pre.onload = function () { pic.src = next; }; pre.src = next; }
    else svg.replaceWith(svg.cloneNode(true));
  });
});

// A small button back to the top, shown only once the bottom of the page is reached.
(function () {
  var footer = document.querySelector('footer'), main = document.getElementById('main');
  if (!footer || !main) return;
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'totop';
  b.setAttribute('aria-label', 'Back to top');
  b.innerHTML = '<span aria-hidden="true">\u2191</span> Top';
  document.body.insertBefore(b, footer);
  function check() {
    var page = document.documentElement;
    var on = scrollY > 0 && innerHeight + scrollY >= page.scrollHeight - 6;
    // Above the footer, so it never covers the footer text, however many lines that takes.
    if (on) b.style.bottom = footer.offsetHeight + 12 + 'px';
    b.classList.toggle('on', on);
  }
  b.addEventListener('click', function () {
    // The button disappears on the way up, so the keyboard position goes to the start of the page.
    main.setAttribute('tabindex', '-1');
    main.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  // The page can also grow with no scroll, such as when the email box opens.
  if (window.ResizeObserver) new ResizeObserver(check).observe(document.body);
  check();
})();

// The folder explorer on a course page: pick a row, or press Next, to read what that folder or file is for.
document.querySelectorAll('[data-tree]').forEach(function (root) {
  var nodes = JSON.parse(root.getAttribute('data-nodes')), kinds = JSON.parse(root.getAttribute('data-kinds'));
  var rows = root.querySelectorAll('.tr'), info = root.querySelector('.info'), cur = 0;
  function add(parent, tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; parent.appendChild(e); return e; }
  function show(i) {
    cur = i;
    var n = nodes[i], k = kinds[n[0]];
    rows.forEach(function (r, j) { r.classList.toggle('on', j === i); r.setAttribute('aria-pressed', j === i); });
    info.className = 'info k-' + n[0];
    info.textContent = '';
    add(info, 'div', 'kind', k[0]); add(info, 'div', 'what', k[1]); add(info, 'div', 'path', n[1]); add(info, 'div', 'ttitle', n[2]);
    add(info, 'p', '', n[3]); add(info, 'p', 'like', n[4]);
    if (n[5]) add(info, 'div', 'inside', n[5]);
    var nav = add(info, 'div', 'nav', ''); add(nav, 'span', '', (i + 1) + ' of ' + nodes.length);
    var b = add(nav, 'button', '', 'Next'); b.type = 'button'; b.setAttribute('data-next', '');
  }
  root.addEventListener('click', function (e) {
    var r = e.target.closest('.tr');
    if (r) { show(+r.getAttribute('data-i')); return; }
    if (e.target.closest('[data-next]')) { show((cur + 1) % nodes.length); root.querySelector('[data-next]').focus(); }
  });
  var first = root.querySelector('[data-next]'); if (first) first.hidden = false;
});

// Recordings of the real apps: a card or top panel plays its recording once when it comes into view, and again when it is
// pointed at or focused. With reduced motion it stays on its still picture. The top panel also has Replay and Pause buttons.
(function () {
  var vids = document.querySelectorAll('video.appvid');
  if (!vids.length) return;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play(v) { v.currentTime = +v.dataset.start || 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  vids.forEach(function (v) {
    v.addEventListener('loadedmetadata', function () { if (v.currentTime === 0 && +v.dataset.start) v.currentTime = +v.dataset.start; });
    var card = v.closest('a.card');
    if (card && !calm) { card.addEventListener('mouseenter', function () { play(v); }); card.addEventListener('focus', function () { play(v); }); }
  });
  var pauses = document.querySelectorAll('.vpause');
  pauses.forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.closest('figure, .live').querySelector('video'), pause = !v.paused;
      if (pause) v.pause(); else v.play();
      b.setAttribute('aria-pressed', String(pause)); b.textContent = pause ? 'Play' : 'Pause';
    });
  });
  if (calm || !('IntersectionObserver' in window)) return;
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { seen.unobserve(e.target); play(e.target); } });
  }, { threshold: 0.6 });
  vids.forEach(function (v) { seen.observe(v); });
})();
var rail=document.getElementById('rail');
var items=[].slice.call(rail.querySelectorAll('a.item'));
function spy(){var y=scrollY+120,cur=0;items.forEach(function(a,i){var el=document.querySelector(a.getAttribute('href'));if(el&&el.offsetParent!==null&&el.getBoundingClientRect().top+scrollY<=y)cur=i});if(innerHeight+scrollY>=document.documentElement.scrollHeight-6)cur=items.length-1;items.forEach(function(a,i){a.setAttribute('aria-current',i===cur)})}
addEventListener('scroll',spy,{passive:true});
/* robot at the desk */
var META=[['Start Tour','Welcome to Iqrar\u2019s Portfolio'],['Enablement','Guides, onboarding and review workflows that keep a team current.'],['Training','Courses with lesson plans, quizzes and proof that people learned.'],['Test Automation','Automated checks and a release gate that catch problems before users do.'],['Product Management','Case studies that start with a problem and show the decisions.'],['Apps','Small tools for trainers and testers, with the details behind each.'],['Writing','One change, written for the customer, the support agent and the manager.'],['Art','Small interactive pieces made with AI.']];
var show=document.getElementById('show'),world=document.getElementById('world'),ov=document.getElementById('overlay'),sts=[].slice.call(show.querySelectorAll('.st')),dots=document.getElementById('dots'),card=document.getElementById('metacard'),meta=document.getElementById('meta2'),pp=document.getElementById('pp'),arm=document.getElementById('armanim'),waving=document.getElementById('waveanim'),stitle=document.getElementById('stitle'),sline=document.getElementById('sline'),i=0,timer,still=matchMedia('(prefers-reduced-motion: reduce)').matches,playing=!still,busy=null;
// A scene whose section is not on the page is skipped, so it returns when the section does.
var here=sts.map(function(x){return x.dataset.go==='welcome'||!!document.getElementById(x.dataset.go)}),on=function(_,k){return here[k]};
sts=sts.filter(on);META=META.filter(on);
sts.forEach(function(_,k){var d=document.createElement('i');d.onclick=function(){go(k);tick()};dots.appendChild(d)});
var LOOK=[['grin','#0f9d8a'],['happy','#0f9d8a'],['grin','#6d4aff'],['cool','#12a150'],['squint','#d9480f'],['happy','#0284c7'],['blush','#c2255c'],['spark','#1c7ed6']];
LOOK=LOOK.filter(on);
function look(){var L=LOOK[i];[].forEach.call(ov.querySelectorAll('.ey'),function(g){var e=g.dataset.e,on=(e===L[0])||(L[0]==='cool'&&e==='late');g.style.display=on?'':'none'});ov.style.setProperty('--ant',L[1])}
// The welcome scene stands for no section. Without this script its title goes to the first one.
function setText(){var w=sts[i].dataset.go==='welcome',to=w?sts[1]:sts[i];look();stitle.textContent=META[i][0];sline.textContent=META[i][1];card.setAttribute('aria-label',w?META[i][0]:'Open '+META[i][0]);
// On the welcome scene it moves the show on, so it is a button there and a link elsewhere.
if(w)card.setAttribute('role','button');else card.removeAttribute('role');card.href='#'+to.dataset.go}
// A wave, then the arm stays out towards the topics.
function wave(){if(still)return;try{if(sts[i].dataset.go==='welcome')waving.beginElement();else waving.endElement()}catch(e){}}
function go(k){var n=(k+sts.length)%sts.length;if(n===i)return;var dist=Math.abs(n-i),dir=n>i?1:-1;i=n;
 if(!still&&sts[i].dataset.go!=='welcome'){arm.setAttribute('values',dir>0?'0 9 -24;-55 9 -24;0 9 -24':'0 9 -24;35 9 -24;0 9 -24');try{arm.beginElement()}catch(e){}}
 sts.forEach(function(x,j){x.classList.toggle('on',j===i);x.classList.toggle('out',j<i);});
 wave();
 show.classList.toggle('hello',sts[i].dataset.go==='welcome');
 [].forEach.call(dots.children,function(d,j){d.classList.toggle('on',j===i)});
 if(still){setText()}else{meta.classList.add('swap');ov.classList.add('blinking');setTimeout(function(){setText();meta.classList.remove('swap')},260);setTimeout(function(){ov.classList.remove('blinking')},380)}
 show.classList.toggle('t3',sts[i].dataset.go==='test-automation')}
function push(){if(still)return;arm.setAttribute('values','0 9 -24;-45 9 -24;0 9 -24');try{arm.beginElement()}catch(e){}}
// The show waits while someone is on a topic pill, so it does not take the pill away from them.
var topics=show.querySelector('.topics');
function choosing(){return topics.matches(':hover')||topics.contains(document.activeElement)}
function tick(){clearInterval(timer);if(playing)timer=setInterval(function(){if(!choosing())go(i+1)},9000)}
function setP(p){playing=p;if(p)ov.unpauseAnimations();else ov.pauseAnimations();document.body.classList.toggle('paused',!p);show.classList.toggle('paused',!p);pp.textContent=p?'❚❚':'▶';pp.setAttribute('aria-label',p?'Pause slideshow':'Play slideshow');pp.title=p?'Pause':'Play';tick()}
// The title changes a moment after the scene does, so go by what the button says now.
function says(){return card.getAttribute('role')==='button'}
function tour(){if(sts[i].dataset.go!=='welcome')return;go(i+1);if(!still&&!playing)setP(true);else tick()}
card.addEventListener('click',function(e){
 // The second click of a double-click must not follow the link the button has just become.
 if(e.detail>1){e.preventDefault();return}
 if(!says()||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();tour()});
// Space acts when released, as on any button, and never scrolls the page while held.
var space=false;
card.addEventListener('keydown',function(e){if(e.key!==' ')return;if(says()&&!e.repeat)space=true;if(says()||space)e.preventDefault()});
card.addEventListener('keyup',function(e){if(e.key!==' '||!space)return;space=false;tour()});
document.getElementById('prev').onclick=function(){go(i-1);tick()};document.getElementById('next').onclick=function(){go(i+1);tick()};pp.onclick=function(){setP(!playing)};
var vx=null,view=document.getElementById('view');
view.addEventListener('pointerdown',function(e){vx=e.clientX});
view.addEventListener('pointerup',function(e){if(vx===null)return;var d=e.clientX-vx;vx=null;if(d<-50){go(i+1);tick()}else if(d>50){go(i-1);tick()}});
view.addEventListener('pointercancel',function(){vx=null});
(function(){var ths=[].slice.call(document.querySelectorAll('.thumb')),vis=[];function restart(t){t.classList.remove('run');void t.getBoundingClientRect();t.classList.add('run')}
 if(still||!('IntersectionObserver' in window))return;
 var io=new IntersectionObserver(function(es){es.forEach(function(e){var k=vis.indexOf(e.target);if(e.isIntersecting){if(k<0)vis.push(e.target);restart(e.target)}else{if(k>-1)vis.splice(k,1);e.target.classList.remove('run')}})},{threshold:.35});
 ths.forEach(function(t){io.observe(t)});setInterval(function(){if(playing)vis.forEach(restart)},9500)})();
(function(){var sm=document.getElementById('showmail'),box=document.getElementById('mailbox'),f=document.getElementById('check'),q=document.getElementById('q'),ans=document.getElementById('ans'),err=document.getElementById('err'),rev=document.getElementById('reveal'),addr=document.getElementById('addr'),cp=document.getElementById('copy'),tt=document.getElementById('toast'),x=0,y=0,ok=false;
 function newQ(){x=2+Math.floor(Math.random()*7);y=2+Math.floor(Math.random()*7);q.textContent='What is '+x+' + '+y+'?';ans.value=''}
 sm.onclick=function(){var open=box.hidden;box.hidden=!open;sm.setAttribute('aria-expanded',open);if(open&&!ok){newQ();ans.focus()}};
 f.onsubmit=function(e){e.preventDefault();if(parseInt(ans.value,10)===x+y){ok=true;err.textContent='';f.hidden=true;addr.textContent=atob("aXFyYXIuaC5yaXp2aStwb3J0Zm9saW9AZ21haWwuY29t");rev.hidden=false;cp.focus()}else{err.textContent='Not quite. Try again.';newQ();ans.focus()}};
 cp.onclick=function(){var t=addr.textContent;function say(m){tt.textContent=m;tt.classList.add('on');setTimeout(function(){tt.classList.remove('on')},2500)}try{navigator.clipboard.writeText(t).then(function(){say('Email copied')},function(){say('Copy blocked. Select the address and press Ctrl+C.')})}catch(e){say('Copy blocked. Select the address and press Ctrl+C.')}};
})();
setText();wave();sts[0].classList.add('on');[].forEach.call(dots.children,function(d,j){d.classList.toggle('on',j===0)});setP(playing);
spy();

// The checks strip: hover, focus or a click on a check shows how it is enforced, in one line under the grid.
(function () {
  var strip = document.getElementById('checks');
  if (!strip) return;
  var btns = strip.querySelectorAll('.chk'), notes = strip.querySelectorAll('.chk-notes p'), pinned = -1;
  function show(i) {
    notes.forEach(function (p, k) { p.classList.toggle('on', k === i + 1); });
    btns.forEach(function (b, k) { b.parentNode.classList.toggle('cur', k === i); });
  }
  btns.forEach(function (b, i) {
    b.addEventListener('mouseenter', function () { show(i); });
    b.addEventListener('focus', function () { show(i); });
    b.addEventListener('mouseleave', function () { show(pinned); });
    b.addEventListener('blur', function () { show(pinned); });
    b.addEventListener('click', function () {
      pinned = pinned === i ? -1 : i;
      btns.forEach(function (x, k) { x.setAttribute('aria-pressed', String(k === pinned)); });
      show(pinned);
    });
  });
})();

// Reveals: headings, intros and cards below the first screen slide up and fade in as they arrive. Nothing is hidden if the
// script fails, because the class is only added here, and nothing moves for people who ask for less motion.
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var items = [];
  document.querySelectorAll('#sections section').forEach(function (s) {
    var head = s.querySelector('.head'), intro = s.querySelector('.intro');
    [head, intro].forEach(function (e) { if (e) items.push(e); });
    s.querySelectorAll('.card').forEach(function (c, i) { c.style.setProperty('--d', (i % 3) * 0.08 + 's'); items.push(c); });
  });
  ['.live', '#checks'].forEach(function (q) { var e = document.querySelector(q); if (e) items.push(e); });
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12 });
  items.forEach(function (e) {
    if (e.getBoundingClientRect().top < innerHeight) return;   // already on the first screen: leave it where it is
    e.classList.add('appear'); io.observe(e);
  });
})();

// The live look at one app: the steps beside the recording light up as the recording reaches them.
(function () {
  var vs = document.querySelectorAll('.livevid'), list = document.querySelector('.live-steps');
  if (!vs.length || !list) return;
  var steps = list.querySelectorAll('li'), marks = [0.1, 1.0, 4.0, 5.0];   // seconds after the recording's own start
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { steps.forEach(function (s) { s.classList.add('on'); }); list.style.setProperty('--p', '100%'); return; }
  function sync(e) {
    var v = e && e.target || vs[0];
    if (v.offsetParent === null) return;   // the recording for the other theme is hidden
    var t = v.currentTime - (+v.dataset.start || 0), n = 0;
    marks.forEach(function (m, i) { if (t >= m) n = i + 1; });
    steps.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    list.style.setProperty('--p', Math.max(0, (n - 1) / (steps.length - 1) * 100) + '%');
  }
  vs.forEach(function (v) { v.addEventListener('timeupdate', sync); v.addEventListener('seeked', sync); });
})();

// The checks strip shows the result of the latest CI run on main, read from GitHub. If GitHub cannot be reached, nothing is shown.
(function () {
  var chip = document.getElementById('ci-badge');
  if (!chip) return;
  var KEY = 'ci-status', url = 'https://api.github.com/repos/iqrar-rizvi/iqrar-rizvi.github.io/actions/workflows/ci.yml/runs?branch=main&status=completed&per_page=1';
  function show(run) {
    if (!run) return;
    var ok = run.conclusion === 'success';
    chip.className = 'bdg ci ' + (ok ? 'ok' : 'bad');
    chip.querySelector('.r').textContent = ok ? 'All passing' : 'Latest run failed';
    chip.title = 'Latest run on main: ' + run.conclusion + ', ' + String(run.updated_at || '').slice(0, 10);
  }
  function load() {
    try { var c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.at < 600000) return show(c.run); } catch (e) {}
    fetch(url, { headers: { Accept: 'application/vnd.github+json' } }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var r = j && j.workflow_runs && j.workflow_runs[0];
      if (!r) return;
      var run = { conclusion: r.conclusion, updated_at: r.updated_at };
      try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), run: run })); } catch (e) {}
      show(run);
    }).catch(function () {});
  }
  var strip = document.getElementById('checks');
  if (!('IntersectionObserver' in window)) return load();
  new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { o.disconnect(); load(); } }); }, { rootMargin: '300px' }).observe(strip);
})();
