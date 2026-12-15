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
