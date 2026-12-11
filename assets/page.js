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
    var svg = b.closest('figure').querySelector('svg');
    svg.replaceWith(svg.cloneNode(true));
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
