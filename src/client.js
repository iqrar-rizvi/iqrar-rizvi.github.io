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
