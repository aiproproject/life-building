(() => {
  const lang0 = localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar';
  let lang = lang0;
  const T = {
    ar: { all: 'كل المشروعات', loc: 'الموقع', country: 'الدولة', cat: 'النوع', year: 'السنة', area: 'المساحة', status: 'الحالة', client: 'الجهة', about: 'عن المشروع', scope: 'نطاق العمل والنقاط الفنية', gallery: 'صور المشروع', map: 'موقع المشروع', ctaH: 'عايز مشروع زي ده؟', ctaP: 'ابعتلنا تفاصيل مشروعك ونرد عليك بمعاينة هندسية مبدئية.', wa: 'واتساب', inq: 'اطلب معاينة', next: 'المشروع التالي', prev: 'المشروع السابق', more: 'مشروعات أخرى', nf: 'المشروع غير موجود', back: 'رجوع للمشروعات', closeLbl: 'إغلاق', prevLbl: 'السابق', nextLbl: 'التالي', cats: { residential: 'سكني', commercial: 'تجاري وإداري', finishing: 'تشطيبات' } },
    en: { all: 'All projects', loc: 'Location', country: 'Country', cat: 'Type', year: 'Year', area: 'Area', status: 'Status', client: 'Client', about: 'About the project', scope: 'Scope & technical points', gallery: 'Project photos', map: 'Project location', ctaH: 'Want a project like this?', ctaP: 'Send us your project details and we will reply with an initial engineering assessment.', wa: 'WhatsApp', inq: 'Request a visit', next: 'Next project', prev: 'Previous project', more: 'More projects', nf: 'Project not found', back: 'Back to projects', closeLbl: 'Close', prevLbl: 'Previous', nextLbl: 'Next', cats: { residential: 'Residential', commercial: 'Commercial & Admin', finishing: 'Finishing' } }
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (o, f = '') => (o && typeof o === 'object' ? o[lang] || o.ar || o.en || f : o || f);
  const img = (p) => { p = String(p || ''); return /^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p; };
  const id = decodeURIComponent((location.pathname.split('/project/')[1] || '').split('/')[0] || new URLSearchParams(location.search).get('id') || '');
  let data = null;
  const main = document.getElementById('pjMain');
  const slidesOf = (p) => {
    const s = Array.isArray(p.slides) ? p.slides.filter((x) => x && x.image) : [];
    return s.length ? s : [{ image: p.image || 'assets/images/hero-architecture.jpg', caption: p.summary }];
  };
  let slides = [], lbIdx = 0, lbLastFocus = null;
  function lb(i) {
    lbIdx = (i + slides.length) % slides.length;
    document.getElementById('pjLbImg').src = img(slides[lbIdx].image);
    document.getElementById('pjLbImg').alt = tr(slides[lbIdx].caption) || '';
    document.getElementById('pjLbCap').textContent = tr(slides[lbIdx].caption);
    const box = document.getElementById('pjLightbox');
    if (box.hidden) {
      lbLastFocus = document.activeElement;
      box.hidden = false;
      document.getElementById('pjLbClose').focus();
    }
  }
  function lbClose() {
    const box = document.getElementById('pjLightbox');
    if (box.hidden) return;
    box.hidden = true;
    if (lbLastFocus && document.contains(lbLastFocus)) lbLastFocus.focus();
    lbLastFocus = null;
  }
  function render() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const L = T[lang];
    document.getElementById('pjLbClose').setAttribute('aria-label', L.closeLbl);
    document.getElementById('pjLbPrev').setAttribute('aria-label', L.prevLbl);
    document.getElementById('pjLbNext').setAttribute('aria-label', L.nextLbl);
    document.querySelectorAll('[data-i18n]').forEach((n) => (n.textContent = L[n.dataset.i18n] || n.textContent));
    const projects = data.projects || [];
    const idx = projects.findIndex((p) => p.id === id);
    if (idx < 0) {
      main.innerHTML = `<div class="pj-wrap pj-loading"><h2>${esc(L.nf)}</h2><a class="pj-btn pj-btn-primary" href="/#projects">${esc(L.back)}</a></div>`;
      return;
    }
    const p = projects[idx];
    slides = slidesOf(p);
    const title = tr(p.title);
    document.title = `${title} — ${tr(data.settings?.brandName, 'LIFE BUILDING')}`;
    const country = p.country ? tr(p.country) : T[lang] === L && lang === 'ar' ? 'مصر' : 'Egypt';
    const facts = [
      [L.country, country], [L.loc, tr(p.location)], [L.cat, L.cats[p.category] || tr(p.badge)],
      [L.year, p.year], [L.area, tr(p.area)], [L.status, tr(p.status)], [L.client, tr(p.client)]
    ].filter(([, v]) => v);
    const specs = (p.specs && (p.specs[lang] || p.specs.ar || p.specs.en)) || [];
    const hasMap = Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng));
    const wa = (data.contact && data.contact.whatsapp) || '201065188153';
    const prev = projects[(idx - 1 + projects.length) % projects.length];
    const next = projects[(idx + 1) % projects.length];
    const others = projects.filter((x) => x.id !== p.id).slice(0, 3);
    const np = (q, label) => `<a class="pj-np" href="/project/${encodeURIComponent(q.id)}"><img src="${esc(img(q.image))}" alt="${esc(tr(q.title))}" loading="lazy"/><div><small>${esc(label)}</small><b>${esc(tr(q.title))}</b></div></a>`;
    main.innerHTML = `
    <section class="pj-hero"><img id="pjHeroImg" src="${esc(img(slides[0].image))}" alt="${esc(title)}"/>
      <div class="pj-hero-text"><div class="pj-wrap"><div class="pj-chips"><span class="pj-chip">${esc(tr(p.badge) || L.cats[p.category] || '')}</span><span class="pj-chip pj-chip-w">${esc(country)}</span></div>
      <h1>${esc(title)}</h1><p><i data-lucide="map-pin"></i>${esc(tr(p.location))}</p></div></div></section>
    <div class="pj-wrap"><div class="pj-facts">${facts.map(([k, v]) => `<div class="pj-fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <section class="pj-section"><div class="pj-grid2"><div><h2>${esc(L.about)}</h2><div class="pj-desc">${esc(tr(p.fullDesc) || tr(p.summary))}</div></div>
      ${specs.length ? `<div><h2>${esc(L.scope)}</h2><ul class="pj-list">${specs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}</div></section>
    <section class="pj-section"><h2>${esc(L.gallery)}</h2><div class="pj-gallery">${slides.map((s, i) => `<button type="button" data-i="${i}"><img src="${esc(img(s.image))}" alt="${esc(tr(s.caption) || title)}" loading="lazy"/>${tr(s.caption) ? `<span>${esc(tr(s.caption))}</span>` : ''}</button>`).join('')}</div></section>
    ${hasMap ? `<section class="pj-section"><h2>${esc(L.map)}</h2><div id="pjMap"></div></section>` : ''}
    <div class="pj-cta"><div><h3>${esc(L.ctaH)}</h3><p>${esc(L.ctaP)}</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="pj-btn pj-btn-primary" href="/#contact"><span>${esc(L.inq)}</span></a><a class="pj-btn pj-btn-wa" target="_blank" rel="noopener" href="https://wa.me/${esc(String(wa).replace(/\D/g, ''))}?text=${encodeURIComponent(title)}"><i data-lucide="message-circle"></i><span>${esc(L.wa)}</span></a></div></div>
    ${projects.length > 1 ? `<div class="pj-nextprev">${np(prev, L.prev)}${np(next, L.next)}</div>` : ''}
    ${others.length ? `<section class="pj-section" style="padding-top:0"><h2>${esc(L.more)}</h2><div class="pj-more">${others.map((q) => np(q, tr(q.location))).join('')}</div></section>` : ''}
    </div><footer class="pj-footer">© LIFE BUILDING</footer>`;
    main.querySelectorAll('.pj-gallery button').forEach((b) => b.addEventListener('click', () => lb(Number(b.dataset.i))));
    document.getElementById('pjHeroImg').addEventListener('click', () => lb(0));
    if (window.lucide) window.lucide.createIcons();
    if (hasMap && window.L) {
      const m = window.L.map('pjMap', { scrollWheelZoom: false }).setView([Number(p.lat), Number(p.lng)], Number(p.zoom) || 14);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(m);
      window.L.marker([Number(p.lat), Number(p.lng)]).addTo(m);
    }
  }
  document.getElementById('pjLang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('lb_lang', lang); render(); });
  document.getElementById('pjLbClose').addEventListener('click', lbClose);
  document.getElementById('pjLbPrev').addEventListener('click', () => lb(lbIdx - 1));
  document.getElementById('pjLbNext').addEventListener('click', () => lb(lbIdx + 1));
  document.addEventListener('keydown', (e) => { if (document.getElementById('pjLightbox').hidden) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lb(lbIdx - 1); if (e.key === 'ArrowRight') lb(lbIdx + 1); });
  const boot = () => fetch('/api/content').then((r) => r.json()).then((d) => { data = d; render(); }).catch(() => { main.innerHTML = '<div class="pj-wrap pj-loading">Error</div>'; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('load', () => { if (data) render(); });
})();
