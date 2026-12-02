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

/* Display Western digits consistently without changing stored content or inputs. */
(() => {
  if (location.pathname.startsWith('/admin')) return;
  const western = (s) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x6f0 ? 0x6f0 : 0x660)));
  function normalize(node) {
    if (node.nodeType === 3) {
      if (node.parentElement?.closest('script,style,textarea,input,code,pre')) return;
      const next = western(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    } else if (node.nodeType === 1) {
      if (node.matches('script,style,textarea,input,code,pre')) return;
      const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let t; while ((t = walk.nextNode())) normalize(t);
    }
  }
  function init() {
    normalize(document.body);
    new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'characterData') normalize(record.target);
        else for (const node of record.addedNodes) normalize(node);
      }
    }).observe(document.body, {childList:true,subtree:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* v25.10.27: Arabic accessible names for English aria-labels (restored when the page is switched to English) */
(function () {
  var root = document.documentElement;
  var MAP = { 'Home': 'الرئيسية', 'Primary': 'التنقل الرئيسي', 'Menu': 'القائمة', 'Close': 'إغلاق', 'Previous': 'السابق', 'Next': 'التالي', 'Back to top': 'العودة للأعلى', 'Footer': 'روابط التذييل', 'Social Media': 'حسابات التواصل الاجتماعي', 'Map Styles': 'أنماط الخريطة', 'Remove': 'إزالة', 'English': 'English' };
  var busy = false, t = 0;
  function run() {
    if (busy) return; busy = true;
    var ar = (root.lang || 'ar') !== 'en';
    document.querySelectorAll('[aria-label]').forEach(function (el) {
      var v = el.getAttribute('aria-label'), en = el.getAttribute('data-aria-en');
      if (ar) {
        var base = en || v, m = /^Slide (\d+)$/.exec(base);
        var out = MAP[base] && base !== 'English' ? MAP[base] : (m ? 'شريحة ' + m[1] : null);
        if (out) { if (!en) el.setAttribute('data-aria-en', v); if (v !== out) el.setAttribute('aria-label', out); }
      } else if (en && v !== en) { el.setAttribute('aria-label', en); }
    });
    busy = false;
  }
  function later() { clearTimeout(t); t = setTimeout(run, 150); }
  document.addEventListener('DOMContentLoaded', function () {
    run();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ['lang'] });
  });
})();
