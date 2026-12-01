(function(){try{var t=localStorage.getItem('lb_theme');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';var r=document.documentElement;r.setAttribute('data-theme',t);r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#0E1519':'#A61C20');}catch(e){}})();

/* One shared content request per page, including the assistant. */
window.lbGetContent = function () {
  if (!window.lbContentRequest) {
    window.lbContentRequest = fetch('/api/content').then(function (r) {
      if (!r.ok) throw new Error('Content unavailable');
      return r.json();
    }).catch(function (e) { window.lbContentRequest = null; throw e; });
  }
  return window.lbContentRequest;
};

/* Intrinsic dimensions for bundled photos prevent lazy-image layout shifts. */
window.lbImageSizes={"/assets/images/project-housing-276.jpg":[1200,896],"/assets/images/project-smart-commercial.jpg":[1200,896],"/assets/images/hero-architecture.jpg":[1200,670],"/assets/images/og-preview.jpg":[1200,630],"/assets/images/real/model-276-1.jpg":[848,1200],"/assets/images/real/model-276-2.jpg":[864,1152],"/assets/images/real/site-hashmi-1.jpg":[1200,677],"/assets/images/real/site-hashmi-3.jpg":[677,1200],"/assets/images/real/site-hashmi-2.jpg":[1200,677],"/assets/images/real/cover-official.jpg":[1280,720]};
window.lbSizeImages=function(){ document.querySelectorAll('img').forEach(function(i){var u;try{u=new URL(i.getAttribute('src'),location.href)}catch(e){return}var s=u.origin===location.origin&&window.lbImageSizes[u.pathname];if(s&&!i.hasAttribute('width')&&!i.hasAttribute('height')){i.width=s[0];i.height=s[1];}});};

// CSP-safe non-blocking CSS: inline onload handlers are blocked by script-src 'self',
// so flip deferred stylesheets (fonts, leaflet) from this same-origin script instead.
function lbFlipCss(){document.querySelectorAll('link[data-cssflip]').forEach(function (l) { l.media = 'all'; });}
lbFlipCss();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lbFlipCss);
