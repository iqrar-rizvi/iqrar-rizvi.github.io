(function(){var r=document.documentElement,b=document.getElementById('theme-toggle');
function set(t){r.setAttribute('data-theme',t);if(!b)return;var l=t==='dark'?'Switch to Light Mode':'Switch to Dark Mode';b.setAttribute('aria-label',l);b.title=l}
var s;try{s=localStorage.getItem('theme')}catch(e){}
set(s==='dark'||s==='light'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
if(b)b.addEventListener('click',function(){var n=r.getAttribute('data-theme')==='dark'?'light':'dark';set(n);try{localStorage.setItem('theme',n)}catch(e){}});
})();
