(() => {
  const lang = localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar';
  const T = {
    ar: { title: 'عروضنا', sub: 'عروض وباقات لايف بيلدنج الحالية', view: 'تفاصيل العرض', soon: 'عروض جديدة قريباً', soonText: 'نجهز عروضاً وباقات جديدة. تواصل معنا عبر واتساب وسنخبرك بكل جديد.', wa: 'تواصل عبر واتساب', until: 'ينتهي في', home: 'الصفحة الرئيسية' },
    en: { title: 'Our Offers', sub: 'Current Life Building offers and packages', view: 'View offer', soon: 'New offers coming soon', soonText: 'We are preparing new offers and packages. Message us on WhatsApp and we will keep you posted.', wa: 'Chat on WhatsApp', until: 'Ends', home: 'Home' }
  };
  const L = T[lang];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (o, f = '') => (o && typeof o === 'object' ? o[lang] || o.ar || o.en || f : o || f);
  const img = (p) => { p = String(p || ''); return /^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p; };
  const fmt = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { return d; } };
  const main = document.getElementById('pjMain');
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = `${L.title} — LIFE BUILDING`;
  const badge = (o) => { const n = parseFloat(String((o && o.discount) ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? `<span class="offer-badge">${lang === 'ar' ? 'خصم ' + n + '%' : n + '% OFF'}</span>` : ''; };
  const priceLine = (o) => { const p = tr(o.price), old = tr(o.oldPrice); return (p || old) ? `<span class="ofl-price">${p ? `<strong>${esc(p)}</strong>` : ''}${old ? `<s>${esc(old)}</s>` : ''}</span>` : ''; };
  function active(o) {
    if (!o || o.visible === false) return false;
    const now = Date.now();
    if (o.startDate && now < new Date(o.startDate + 'T00:00:00').getTime()) return false;
    if (o.endDate && now > new Date(o.endDate + 'T23:59:59').getTime()) return false;
    return true;
  }
  function render(data) {
    const wa = String(((data.contact || {}).whatsappNumber) || '201065188153').replace(/\D/g, '');
    const list = (Array.isArray(data.offers) ? data.offers : []).filter(active);
    const cards = list.map((o) => {
      const t = esc(tr(o.title));
      return `<a class="ofl-card" href="/offer/${encodeURIComponent(o.id)}">
        ${o.image ? `<span class="ofl-img"><img src="${esc(img(o.image))}" alt="${t}" loading="lazy" />${badge(o)}</span>` : ''}
        <span class="ofl-body"><strong>${t}</strong>${priceLine(o)}${tr(o.text) ? `<span class="ofl-text">${esc(tr(o.text))}</span>` : ''}${o.endDate ? `<span class="ofl-date">${esc(L.until)} ${esc(fmt(o.endDate))}</span>` : ''}<span class="ofl-more">${esc(L.view)}</span></span></a>`;
    }).join('');
    const empty = `<div class="ofl-empty"><span class="ofl-empty-ico"><i data-lucide="tag"></i></span><h2>${esc(L.soon)}</h2><p>${esc(L.soonText)}</p><a class="pj-btn pj-btn-primary" href="https://wa.me/${wa}" target="_blank" rel="noopener"><span>${esc(L.wa)}</span></a></div>`;
    main.innerHTML = `<div class="pj-wrap of-wrap ofl-wrap"><h1 class="of-title">${esc(L.title)}</h1><p class="of-lead">${esc(L.sub)}</p>${list.length ? `<div class="ofl-grid">${cards}</div>` : empty}<p><a class="of-back" href="/">${esc(L.home)}</a></p></div>`;
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  }
  fetch('/api/content', { cache: 'no-store' }).then((r) => r.json()).then(render).catch(() => render({}));
})();
