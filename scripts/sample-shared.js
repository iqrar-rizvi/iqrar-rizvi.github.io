(function(){var r=document.documentElement,b=document.getElementById('theme-toggle');
function set(t){r.setAttribute('data-theme',t);if(!b)return;var l=t==='dark'?'Switch to Light Mode':'Switch to Dark Mode';b.setAttribute('aria-label',l);b.title=l}
var s;try{s=localStorage.getItem('theme')}catch(e){}
set(s==='dark'||s==='light'?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
if(b)b.addEventListener('click',function(){var n=r.getAttribute('data-theme')==='dark'?'light':'dark';set(n);try{localStorage.setItem('theme',n)}catch(e){}});
})();

(function(){
var b=document.createElement('button');b.type='button';b.className='totop';b.setAttribute('aria-label','Back to top');var ar=document.createElement('span');ar.setAttribute('aria-hidden','true');ar.textContent='\u2191';b.appendChild(ar);b.appendChild(document.createTextNode(' Top'));document.body.appendChild(b);
function check(){var d=document.documentElement;b.classList.toggle('on',scrollY>0&&innerHeight+scrollY>=d.scrollHeight-6)}
b.addEventListener('click',function(){var m=document.getElementById('main');if(!m)return;m.setAttribute('tabindex','-1');m.focus({preventScroll:true});scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
addEventListener('scroll',check,{passive:true});addEventListener('resize',check);if(window.ResizeObserver)new ResizeObserver(check).observe(document.body);check();
})();
