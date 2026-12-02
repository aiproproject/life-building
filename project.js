(() => {
  const lang0 = localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar';
  let lang = lang0;
  const T = {
    ar: { all: 'المشروعات', loc: 'الموقع', country: 'الدولة', cat: 'النوع', year: 'السنة', area: 'المساحة', status: 'الحالة', client: 'الجهة', about: 'عن المشروع', scope: 'نطاق العمل والنقاط الفنية', gallery: 'صور المشروع', map: 'موقع المشروع', steps: [['الفكرة','نبدأ من احتياج المشروع'],['التصميم','مخططات ومجسمات 3D قبل أول طوبة'],['التنفيذ','أعمال ميدانية وفق معايير جودة واضحة'],['الإشراف','مهندس متابع على الموقع حتى التسليم'],['التسليم','تسليم هندسي بعد مراجعة فنية نهائية']], gal: 'من الموقع', ctaH: 'هل تريد مشروعاً مماثلاً؟', ctaP: 'أرسل إلينا تفاصيل مشروعك وسنرد عليك بمعاينة هندسية مبدئية.', wa: 'واتساب', inq: 'اطلب معاينة', next: 'المشروع التالي', prev: 'المشروع السابق', more: 'مشروعات أخرى', nf: 'المشروع غير موجود', back: 'العودة إلى المشروعات', closeLbl: 'إغلاق', prevLbl: 'السابق', nextLbl: 'التالي', cats: { residential: 'سكني', commercial: 'تجاري وإداري', finishing: 'تشطيبات' } },
    en: { all: 'Projects', loc: 'Location', country: 'Country', cat: 'Type', year: 'Year', area: 'Area', status: 'Status', client: 'Client', about: 'About the project', scope: 'Scope & technical points', gallery: 'Project photos', map: 'Project location', steps: [['The idea','We start from what the project needs'],['Design','3D drawings and models before the first brick'],['Execution','Site work to clear quality standards'],['Supervision','An engineer on site until handover'],['Handover','Engineering handover after a final technical review']], gal: 'From the site', ctaH: 'Want a project like this?', ctaP: 'Send us your project details and we will reply with an initial engineering assessment.', wa: 'WhatsApp', inq: 'Request a visit', next: 'Next project', prev: 'Previous project', more: 'More projects', nf: 'Project not found', back: 'Back to projects', closeLbl: 'Close', prevLbl: 'Previous', nextLbl: 'Next', cats: { residential: 'Residential', commercial: 'Commercial & Admin', finishing: 'Finishing' } }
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
  let mapInst = null;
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
  function topicChips(p, L) {
    const sIds = Array.isArray(p.sectorIds) ? p.sectorIds : p.category === 'residential' ? ['sec1'] : p.category === 'commercial' ? ['sec4'] : [];
    const vIds = Array.isArray(p.serviceIds) ? p.serviceIds : [];
    const chips = [].concat((data.sectors || []).filter((s) => sIds.includes(s.id)).map((s) => ['sector', s]), (data.services || []).filter((s) => vIds.includes(s.id)).map((s) => ['service', s]));
    if (!chips.length) return '';
    return `<div class="pj-topics"><small>${lang === 'ar' ? 'القطاع والخدمات' : 'Sector & services'}</small>${chips.map(([k, s]) => `<a class="pj-topic" href="/#${k}=${encodeURIComponent(s.id)}">${esc(tr(s.title))}</a>`).join('')}</div>`;
  }
  function render() {
    if (mapInst) { try { mapInst.remove(); } catch (e) {} mapInst = null; } // re-renders must not leak Leaflet instances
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
    // Per-project SEO/social meta (SPA page: update tags after render)
    const pageDesc = tr(p.summary) || document.title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', pageDesc);
    const projectUrl = `${location.origin}/project/${encodeURIComponent(id)}`;
    [['meta[name="description"]', pageDesc], ['meta[property="og:title"]', document.title], ['meta[property="og:description"]', pageDesc], ['meta[property="og:url"]', projectUrl], ['meta[name="twitter:title"]', document.title], ['meta[name="twitter:description"]', pageDesc]].forEach(([sel, val]) => {
      const el = document.querySelector(sel);
      if (el) el.setAttribute('content', val);
    });
    if (slides[0] && slides[0].image) {
      const absImg = new URL(img(slides[0].image), location.origin).href;
      ['meta[property="og:image"]', 'meta[name="twitter:image"]'].forEach((sel) => {
        const el = document.querySelector(sel);
        if (el) el.setAttribute('content', absImg);
      });
    }
    let canon = document.querySelector('link[rel="canonical"]');
    if (!canon) { canon = document.createElement('link'); canon.setAttribute('rel', 'canonical'); document.head.appendChild(canon); }
    canon.setAttribute('href', projectUrl);
    const country = p.country ? tr(p.country) : T[lang] === L && lang === 'ar' ? 'مصر' : 'Egypt';
    const facts = [
      [L.country, country], [L.cat, L.cats[p.category] || tr(p.badge)],
      [L.year, p.year], [L.area, tr(p.area)], [L.status, tr(p.status)], [L.client, tr(p.client)]
    ].filter(([, v]) => v);
    const specs = (p.specs && (p.specs[lang] || p.specs.ar || p.specs.en)) || [];
    const hasMap = Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng));
    const wa = (data.contact && (data.contact.whatsappNumber || data.contact.whatsapp)) || '201065188153';
    const prev = projects[(idx - 1 + projects.length) % projects.length];
    const next = projects[(idx + 1) % projects.length];
    const others = projects.filter((x) => x.id !== p.id).slice(0, 3);
    const np = (q, label) => `<a class="pj-np" href="/project/${encodeURIComponent(q.id)}"><img src="${esc(img(q.image))}" alt="${esc(tr(q.title))}" loading="lazy"/><div><small>${esc(label)}</small><b>${esc(tr(q.title))}</b></div></a>`;
    main.innerHTML = `
    <section class="pj-hero"><img id="pjHeroImg" src="${esc(img(slides[0].image))}" alt="${esc(title)}"/>
      <div class="pj-hero-text"><div class="pj-wrap"><span class="pj-chip">${esc(tr(p.badge) || L.cats[p.category] || '')}</span>
      <h1>${esc(title)}</h1>${tr(p.location) ? `<p><i data-lucide="map-pin"></i>${esc(tr(p.location))}</p>` : ''}</div></div></section>
    <div class="pj-wrap pj-story">
    <div class="pj-infocard">
      <div class="pj-facts">${facts.map(([k, v]) => `<div class="pj-fact"><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
      ${topicChips(p, L)}
    </div>
    ${tr(p.summary) ? `<p class="pj-lead">${esc(tr(p.summary))}</p>` : ''}
    <ol class="pj-journey">
      <li class="pj-step"><i class="pj-dot">1</i><div><h3>${esc(L.steps[0][0])}</h3><p class="pj-sub">${esc(L.steps[0][1])}</p>${tr(p.fullDesc) ? `<div class="pj-desc">${esc(tr(p.fullDesc))}</div>` : ''}</div></li>
      <li class="pj-step"><i class="pj-dot">2</i><div><h3>${esc(L.steps[1][0])}</h3><p class="pj-sub">${esc(L.steps[1][1])}</p></div></li>
      <li class="pj-step"><i class="pj-dot">3</i><div><h3>${esc(L.steps[2][0])}</h3><p class="pj-sub">${esc(L.steps[2][1])}</p>${specs.length ? `<ul class="pj-list">${specs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
        ${slides.length > 1 || tr(slides[0].caption) ? `<div class="pj-gallery">${slides.map((s, i) => `<button type="button" data-i="${i}"><img src="${esc(img(s.image))}" alt="${esc(tr(s.caption) || title)}" loading="lazy"/>${tr(s.caption) ? `<span>${esc(tr(s.caption))}</span>` : ''}</button>`).join('')}</div>` : ''}</div></li>
      <li class="pj-step"><i class="pj-dot">4</i><div><h3>${esc(L.steps[3][0])}</h3><p class="pj-sub">${esc(L.steps[3][1])}</p></div></li>
      <li class="pj-step"><i class="pj-dot pj-dot-end"><i data-lucide="check"></i></i><div><h3>${esc(L.steps[4][0])}</h3><p class="pj-sub">${esc(L.steps[4][1])}</p>${hasMap ? `<div class="pj-mapbox"><div id="pjMap"></div><a class="pj-maplink" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${Number(p.lat)},${Number(p.lng)}" aria-label="Google Maps"><i data-lucide="external-link"></i></a></div>${tr(p.location) ? `<p class="pj-maploc"><i data-lucide="map-pin"></i>${esc(tr(p.location))}</p>` : ''}` : ''}</div></li>
    </ol>
    <div class="pj-cta"><div><h3>${esc(L.ctaH)}</h3><p>${esc(L.ctaP)}</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="pj-btn pj-btn-primary" href="/#contact"><span>${esc(L.inq)}</span></a><a class="pj-btn pj-btn-wa" target="_blank" rel="noopener" href="https://wa.me/${esc(String(wa).replace(/\D/g, ''))}?text=${encodeURIComponent(title)}"><i data-lucide="message-circle"></i><span>${esc(L.wa)}</span></a></div></div>
    ${projects.length > 1 ? `<div class="pj-nextprev">${np(prev, L.prev)}${np(next, L.next)}</div>` : ''}
    ${others.length ? `<section class="pj-section" style="padding-top:0"><h2>${esc(L.more)}</h2><div class="pj-more">${others.map((q) => np(q, tr(q.location))).join('')}</div></section>` : ''}
    </div><footer class="pj-footer">© ${lang === "ar" ? "لايف بيلدنج" : "LIFE BUILDING"}</footer>`;
    main.querySelectorAll('.pj-gallery button').forEach((b) => b.addEventListener('click', () => lb(Number(b.dataset.i))));
    document.getElementById('pjHeroImg').addEventListener('click', () => lb(0));
    window.lbSizeImages?.();
    if (window.lucide) window.lucide.createIcons();
    if (hasMap && window.L) {
      const pt = [Number(p.lat), Number(p.lng)];
      const m = window.L.map('pjMap', { scrollWheelZoom: false, attributionControl: true, zoomControl: true }).setView(pt, Math.min(Math.max(Number(p.zoom) || 14, 11), 16));
      m.attributionControl.setPrefix(false);
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { attribution: '© Esri', maxZoom: 19 }).addTo(m);
      const pin = window.L.divIcon({ className: 'pj-pin', html: '<svg viewBox="0 0 40 52" width="40" height="52"><path d="M20 1C9.5 1 1.5 9 1.5 19.2 1.5 33 20 51 20 51s18.5-18 18.5-31.8C38.5 9 30.5 1 20 1z" fill="#A61C20" stroke="#fff" stroke-width="2.5"/><circle cx="20" cy="19" r="7" fill="#fff"/></svg>', iconSize: [40, 52], iconAnchor: [20, 51] });
      window.L.marker(pt, { icon: pin, keyboard: false }).addTo(m);
      mapInst = m;
      [200, 700, 1600].forEach((ms) => setTimeout(() => { try { m.invalidateSize(); } catch (e) {} }, ms));
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(() => { try { m.invalidateSize(); } catch (e) {} });
        ro.observe(document.getElementById('pjMap'));
      }
    }
  }
  const langBtn = document.getElementById('pjLang'); const syncLang = () => { langBtn.setAttribute('aria-label', lang === 'ar' ? 'English' : 'عربي'); langBtn.title = lang === 'ar' ? 'English' : 'عربي'; }; syncLang();
  document.getElementById('pjLang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; localStorage.setItem('lb_lang', lang); syncLang(); render(); });
  document.getElementById('pjLbClose').addEventListener('click', lbClose);
  document.getElementById('pjLbPrev').addEventListener('click', () => lb(lbIdx - 1));
  document.getElementById('pjLbNext').addEventListener('click', () => lb(lbIdx + 1));
  document.addEventListener('keydown', (e) => { if (document.getElementById('pjLightbox').hidden) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowLeft') lb(lbIdx - 1); if (e.key === 'ArrowRight') lb(lbIdx + 1); });
  const boot = () => window.lbGetContent().then((d) => { data = d; render(); }).catch(() => { main.innerHTML = '<div class="pj-wrap pj-loading">Error</div>'; });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
