var SUN='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',MOON='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>';
/* theme */
(function(){var r=document.documentElement,b=document.getElementById('theme');
 function set(t){r.setAttribute('data-theme',t);var d=t==='dark';b.innerHTML=d?SUN:MOON;var l=d?'Switch to Light Mode':'Switch to Dark Mode';b.setAttribute('aria-label',l);b.title=l}
 var s;try{s=localStorage.getItem('theme')}catch(e){}
 set(s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
 b.onclick=function(){var n=r.getAttribute('data-theme')==='dark'?'light':'dark';set(n);try{localStorage.setItem('theme',n)}catch(e){}};})();

// Replay an animation on a project page: putting the drawing back in the page starts it again.
document.querySelectorAll('.replay').forEach(function (b) {
  b.addEventListener('click', function () {
    var svg = b.closest('figure').querySelector('svg');
    svg.replaceWith(svg.cloneNode(true));
  });
});
