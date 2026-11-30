/* Theme toggle: remembers the choice, falls back to the system preference */
(function () {
  var root = document.documentElement;
  function apply(t, save) {
    root.setAttribute('data-theme', t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', t === 'dark' ? '#0E1519' : '#A61C20');
    if (save) { try { localStorage.setItem('lb_theme', t); } catch (e) {} }
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      var ar = (root.lang || 'ar') !== 'en';
      var label = t === 'dark' ? (ar ? 'الوضع الفاتح' : 'Light mode') : (ar ? 'الوضع الداكن' : 'Dark mode');
      b.setAttribute('aria-label', label); b.setAttribute('title', label);
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-toggle]');
    if (!b) return;
    apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
  function init() { apply(root.getAttribute('data-theme') || 'light', false); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  try {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var h = function (e) { var s = null; try { s = localStorage.getItem('lb_theme'); } catch (x) {} if (s !== 'dark' && s !== 'light') apply(e.matches ? 'dark' : 'light', false); };
    mq.addEventListener ? mq.addEventListener('change', h) : mq.addListener(h);
  } catch (e) {}
  new MutationObserver(function () { apply(root.getAttribute('data-theme') || 'light', false); }).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
;(function () { function lim() { document.querySelectorAll('form input[type=text],form input[type=email],form input[type=tel],form input:not([type])').forEach(function (i) { if (i.maxLength < 0) i.maxLength = 120; }); document.querySelectorAll('form textarea').forEach(function (t) { if (t.maxLength < 0) t.maxLength = 2000; }); } if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lim); else lim(); })();
