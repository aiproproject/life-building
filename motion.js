/* v25.10.30 gentle motion: section reveal and stagger. Opacity/transform only, no layout shift. */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  function run() {
    var vh = window.innerHeight || 800;
    var seen = new Set();
    var targets = [];
    document.querySelectorAll('main .container, section .container, footer .container').forEach(function (c) {
      if (c.closest('.hero, #map-journey, .lba-panel, [data-no-motion]')) return;
      Array.prototype.forEach.call(c.children, function (el) {
        if (seen.has(el)) return;
        if (el.matches('.reveal-up, script, style, template') || el.closest('.reveal-up') || el.querySelector('.reveal-up')) return;
        var r = el.getBoundingClientRect();
        if (r.height < 20 || r.top < vh * 0.95) return;
        seen.add(el);
        targets.push(el);
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('mo-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { el.classList.add('mo'); io.observe(el); });
    setTimeout(function () { targets.forEach(function (el) { el.classList.add('mo-in'); }); }, 7000);

    /* Section entry cue: a short crimson line grows at the top of each section as it comes in. */
    document.querySelectorAll('main > section, body > section').forEach(function (sec) {
      if (sec.matches('.hero') || sec.getBoundingClientRect().top < vh * 0.5) return;
      if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
      var mark = document.createElement('i');
      mark.className = 'mo-mark';
      mark.setAttribute('aria-hidden', 'true');
      sec.insertBefore(mark, sec.firstChild);
      var mio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { mark.classList.add('mo-in'); mio.disconnect(); }
      }, { threshold: 0, rootMargin: '0px 0px -25% 0px' });
      mio.observe(sec);
    });

    /* light stagger for card grids already using .reveal-up */
    document.querySelectorAll('.reveal-up').forEach(function (el) {
      if (el.classList.contains('in-view')) return;
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el) % 4;
      if (!idx) return;
      el.style.transitionDelay = (idx * 70) + 'ms';
      var clear = function () { el.style.transitionDelay = ''; };
      el.addEventListener('transitionend', clear, { once: true });
      setTimeout(clear, 1400);
    });
  }
  if (document.readyState === 'complete') setTimeout(run, 300);
  else window.addEventListener('load', function () { setTimeout(run, 300); }, { once: true });
})();
