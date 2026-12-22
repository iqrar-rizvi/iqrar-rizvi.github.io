var SUN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>';
/* email: shown only after a sum is answered, so the address is not in the page */
(function(){var sm=document.getElementById('showmail');if(!sm)return;var box=document.getElementById('mailbox'),f=document.getElementById('check'),q=document.getElementById('q'),ans=document.getElementById('ans'),err=document.getElementById('err'),rev=document.getElementById('reveal'),addr=document.getElementById('addr'),cp=document.getElementById('copy'),tt=document.getElementById('toast'),x=0,y=0,ok=false;
 function newQ(){x=2+Math.floor(Math.random()*7);y=2+Math.floor(Math.random()*7);q.textContent='What is '+x+' + '+y+'?';ans.value=''}
 sm.onclick=function(){var open=box.hidden;box.hidden=!open;sm.setAttribute('aria-expanded',open);if(open&&!ok){newQ();ans.focus()}};
 f.onsubmit=function(e){e.preventDefault();if(parseInt(ans.value,10)===x+y){ok=true;err.textContent='';f.hidden=true;addr.textContent=atob("aXFyYXIuaC5yaXp2aStwb3J0Zm9saW9AZ21haWwuY29t");rev.hidden=false;cp.focus()}else{err.textContent='Not quite. Try again.';newQ();ans.focus()}};
 cp.onclick=function(){var t=addr.textContent;function say(m){tt.textContent=m;tt.classList.add('on');setTimeout(function(){tt.classList.remove('on')},2500)}try{navigator.clipboard.writeText(t).then(function(){say('Email copied')},function(){say('Copy blocked. Select the address and press Ctrl+C.')})}catch(e){say('Copy blocked. Select the address and press Ctrl+C.')}};
})();
/* theme */
(function(){var r=document.documentElement,b=document.getElementById('theme');
 function set(t){r.setAttribute('data-theme',t);var d=t==='dark';b.innerHTML=d?SUN:MOON;var l=d?'Switch to Light Mode':'Switch to Dark Mode';b.setAttribute('aria-label',l);b.title=l}
 var s;try{s=localStorage.getItem('theme')}catch(e){}
 set(s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
 b.onclick=function(){var n=r.getAttribute('data-theme')==='dark'?'light':'dark';set(n);try{localStorage.setItem('theme',n)}catch(e){}};})();

// A lesson fades in when it scrolls into view. Without this script it is simply all shown.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.lesson').forEach(function (fig) {
    if (still || !window.IntersectionObserver) return;
    fig.classList.add('wait');
    var seen = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      seen.disconnect();
      fig.classList.add('run');
    }, { rootMargin: '0px 0px -25% 0px' });
    seen.observe(fig);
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
    var text = b.closest('.copybox, .lesson-ask').querySelector('code, .ask-text').textContent.replace(/\n$/, '');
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

// A small button back to the top, shown only once the bottom of the page is reached. Its right edge lines up with the last icon in the header.
(function () {
  var footer = document.querySelector('footer'), main = document.getElementById('main'), last = document.getElementById('theme');
  if (!footer || !main || !last) return;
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
    b.style.bottom = footer.offsetHeight - parseFloat(getComputedStyle(footer).paddingTop) + 8 + 'px';
    b.style.right = page.clientWidth - last.getBoundingClientRect().right + 'px';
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

/* device preview: on a wide screen only, shows this same page in a phone, Android or tablet sized frame. The page itself needs nothing: it already adapts to the width. */
(function(){
 var theme=document.getElementById('theme'),bar=theme&&theme.parentNode;if(!bar||!window.matchMedia)return;
 var PHONE='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
  DESK='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="2.5" y="4" width="19" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  SIZES=[['Phone',390,'<rect x="8" y="3" width="28" height="58" rx="6"/><path d="M18 55h8"/>','0 0 44 64'],['Android',360,'<rect x="8" y="3" width="28" height="58" rx="3"/><path d="M19 55h6"/>','0 0 44 64'],['Tablet',820,'<rect x="7" y="4" width="48" height="54" rx="6"/><path d="M26 51h10"/>','0 0 62 62']];
 var b=document.createElement('button');b.id='device';b.type='button';b.setAttribute('aria-expanded','false');
 function label(on){var l=on?'Back to desktop view':'Preview on a phone';b.innerHTML=on?DESK:PHONE;b.setAttribute('aria-label',l);b.title=l}
 label(false);bar.insertBefore(b,theme);
 var pane=null,frame=null,size=0;
 function pick(i){size=i;var s=SIZES[i];frame.style.width=s[1]+'px';[].forEach.call(pane.querySelectorAll('.dsz'),function(x,j){x.setAttribute('aria-pressed',j===i)});frame.setAttribute('title','This page at '+s[1]+' pixels wide ('+s[0]+')')}
 function open(){
  var hdr=document.querySelector('header.site');scrollTo(0,0);document.documentElement.classList.add('dv-on');
  pane=document.createElement('div');pane.id='devpane';pane.style.top=hdr.getBoundingClientRect().bottom+'px';
  var h='<div class="dbar" role="group" aria-label="Preview size">';
  SIZES.forEach(function(s){h+='<button type="button" class="dsz" aria-pressed="false"><svg viewBox="'+s[3]+'" aria-hidden="true" focusable="false">'+s[2]+'</svg>'+s[0]+' '+s[1]+'</button>'});
  pane.innerHTML=h+'</div><div class="dstage"><iframe class="dframe"></iframe></div>';
  document.body.appendChild(pane);frame=pane.querySelector('iframe');
  frame.src=location.href;
  pane.querySelector('.dbar').addEventListener('click',function(e){var x=e.target.closest('.dsz');if(x)pick([].indexOf.call(pane.querySelectorAll('.dsz'),x))});
  pick(size);label(true);b.setAttribute('aria-expanded','true');
 }
 function close(){if(!pane)return;var there;try{there=frame.contentWindow.location.href}catch(e){}pane.remove();pane=frame=null;document.documentElement.classList.remove('dv-on');label(false);b.setAttribute('aria-expanded','false');/* Links followed inside the frame carry over: the desktop view opens on the page you reached. */if(there&&there!=='about:blank'&&there!==location.href){location.href=there;return}b.focus()}
 b.onclick=function(){pane?close():open()};
 addEventListener('keydown',function(e){if(e.key==='Escape'&&pane)close()});
 /* The theme button keeps working while the preview is open: the frame follows it. */
 theme.addEventListener('click',function(){if(frame&&frame.contentDocument)frame.contentDocument.documentElement.setAttribute('data-theme',document.documentElement.getAttribute('data-theme'))});
 /* Back to a narrow window: leave the preview, since the page is already phone sized. */
 matchMedia('(max-width:899px)').addEventListener('change',function(m){if(m.matches)close()});
})();
// The left list marks the section being read.
var items = [].slice.call(document.querySelectorAll('#rail a.item'));
function spy() {
  var y = scrollY + 140, cur = 0;
  items.forEach(function (a, i) {
    var el = document.querySelector(a.getAttribute('href'));
    if (el && el.getBoundingClientRect().top + scrollY <= y) cur = i;
  });
  // At the very bottom the last section is the one being read, even if it is short.
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = items.length - 1;
  items.forEach(function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}
addEventListener('scroll', spy, { passive: true });
addEventListener('resize', spy);
spy();
