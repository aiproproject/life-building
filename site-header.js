/* Shared subpage header, identical controls for careers and project pages. */
(() => {
  const header = document.querySelector('[data-site-header]');
  if (!header) return;
  const careers = header.dataset.siteHeader === 'careers';
  const p = careers ? 'cr' : 'pj';
  const ar = localStorage.getItem('lb_lang') !== 'en';
  const backLabel = ar ? 'رجوع للموقع' : 'Back to site';
  header.innerHTML = `<div class="${careers ? 'container' : 'pj-wrap'} ${p}-header-inner" dir="ltr">
    <a class="${p}-brand" href="/" dir="ltr"><img src="/assets/images/logo-mark.svg" alt="Life Building" width="36" height="36"/><strong><span>LIFE</span> BUILDING</strong></a>
    <nav class="${p}-nav" aria-label="${ar ? 'أدوات الصفحة' : 'Page controls'}">
      <button type="button" class="${p}-icon-btn" data-theme-toggle aria-label="${ar ? 'تغيير المظهر' : 'Change theme'}"><svg class="theme-ico theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><svg class="theme-ico theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg></button>
      <button type="button" class="${p}-icon-btn" id="${careers ? 'crLangToggle' : 'pjLang'}" aria-label="${ar ? 'English' : 'عربي'}"><i data-lucide="languages" style="width:18px;height:18px"></i></button>
      <a class="${p}-icon-btn" href="${careers || header.dataset.siteHeader === 'about' ? '/' : '/#projects'}" aria-label="${backLabel}" title="${backLabel}"><i data-lucide="arrow-left" style="width:18px;height:18px"></i></a>
    </nav></div>`;
})();
