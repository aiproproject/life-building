'use strict';

// Server-side grid bake for /index.html (v25.10.2, external review finding #1).
// Renders the public content grids (projects, services, sectors, gallery, branches)
// into the raw HTML from site-content.json, so crawlers and no-JS visitors see the
// real cards instead of empty containers. app.js re-renders the same markup after
// load, so nothing changes visually for regular visitors. Baked copy is Arabic,
// the site's default language.

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function tAr(field, fallback = '') {
  if (!field) return fallback;
  if (typeof field === 'string') return field;
  return field.ar !== undefined && field.ar !== '' ? field.ar : fallback || field.en || '';
}

function srvCluster(srv) {
  const t = String(((srv.title && srv.title.ar) || '') + ' ' + ((srv.title && srv.title.en) || '')).toLowerCase();
  if (/تصميم|استشارات|استشارة|مساحة|لاندسكيب|design|consult|survey|landscape/.test(t)) return 'design';
  if (/إدارة|ادارة|حصر|تراخيص|مصالحات|manage|quantit|licens|reconcil/.test(t)) return 'manage';
  return 'build';
}

const CLUSTER_TITLES = { design: 'تصميم واستشارات', build: 'تنفيذ وتشطيبات', manage: 'إدارة وتراخيص' };

function getProjectSlides(proj) {
  if (Array.isArray(proj.slides) && proj.slides.length) {
    return proj.slides.slice(0, 8).map((sl) => ({ image: sl.image, caption: sl.caption || proj.summary || { ar: '', en: '' } }));
  }
  return [{ image: proj.image || 'assets/images/hero-architecture.jpg', caption: proj.summary || { ar: '', en: '' } }];
}

function projectCard(proj, mapEnabled) {
  const cKey = String((proj.country && (proj.country.en || proj.country.ar)) || 'egypt').trim().toLowerCase();
  const hasCoords = Number.isFinite(Number(proj.lat)) && Number.isFinite(Number(proj.lng)) && mapEnabled;
  const slides = getProjectSlides(proj);
  const firstCaption = tAr(slides[0] && slides[0].caption, '');
  const title = tAr(proj.title);
  const imgs = slides
    .map(
      (sl, sIdx) =>
        `<img src="${esc(sl.image)}" alt="${esc(tAr(sl.caption) || title)}" class="project-slide-img${sIdx === 0 ? ' active' : ''}" data-slide-idx="${sIdx}" data-caption="${esc(tAr(sl.caption, ''))}" loading="lazy" decoding="async" />`
    )
    .join('');
  const dots =
    slides.length > 1
      ? `<div class="project-slide-dots">${slides
          .map((_, dIdx) => `<button type="button" class="project-slide-dot${dIdx === 0 ? ' active' : ''}" data-dot-idx="${dIdx}" aria-label="Slide ${dIdx + 1}"></button>`)
          .join('')}</div>`
      : '';
  return `
            <article class="project-card reveal-up" data-proj-cat="${esc(proj.category)}" data-proj-country="${esc(cKey)}" data-proj-id="${esc(proj.id)}">
              <div class="project-img-wrap">
                ${imgs}
                <span class="project-badge">${esc(tAr(proj.badge))}</span>
                <a class="project-open" href="/project/${encodeURIComponent(proj.id)}" aria-label="${esc(title)}"></a>
              </div>
              <div class="project-body">
                <span class="project-loc"><i data-lucide="map-pin" class="lucide-xs"></i> ${esc(tAr(proj.location))}</span>
                <h3><a class="project-title-link" href="/project/${encodeURIComponent(proj.id)}">${esc(title)}</a></h3>
                ${firstCaption ? `<div class="project-slide-caption">${esc(firstCaption)}</div>` : ''}
                ${dots}
                <div class="project-hover-reveal">
                  <p>${esc(tAr(proj.summary))}</p>
                  <div class="project-card-actions">
                    <button type="button" class="btn btn-primary btn-sm project-detail-btn" data-project-id="${esc(proj.id)}">
                      <span>التفاصيل والمواصفات</span>
                      <i data-lucide="arrow-left" class="lucide-xs"></i>
                    </button>
                    ${
                      hasCoords
                        ? `<button type="button" class="btn-fly-map" data-fly-uid="proj_${esc(proj.id)}">
                            <i data-lucide="navigation" class="lucide-xs"></i>
                            <span>الموقع</span>
                          </button>`
                        : ''
                    }
                  </div>
                </div>
              </div>
            </article>`;
}

module.exports = function createBake(deps) {
  const { CONTENT_FILE, readJsonSafe } = deps;

  return async function bakeIndexGrids(html) {
    let content;
    try {
      content = await readJsonSafe(CONTENT_FILE, {});
    } catch {
      return html;
    }
    if (!content || typeof content !== 'object') return html;
    const mapEnabled = !(content.settings && content.settings.enableMapJourney === false);

    const out = { html };

    // Projects
    if (Array.isArray(content.projects) && content.projects.length) {
      const cards = content.projects.map((p) => projectCard(p, mapEnabled)).join('');
      out.html = out.html.replace('<div class="projects-grid" id="projectsGrid"></div>', `<div class="projects-grid" id="projectsGrid">${cards}</div>`);
    }

    // Services: 3 clusters, up to 2 cards each (same as the client render)
    if (Array.isArray(content.services) && content.services.length) {
      const clusters = ['design', 'build', 'manage']
        .map((k) => {
          const items = content.services.filter((x) => srvCluster(x) === k);
          if (!items.length) return '';
          return `<div class="srv-cluster reveal-up" data-cluster="${k}">
            <h3 class="srv-cluster-title"><span>${CLUSTER_TITLES[k]}</span><small>${items.length}</small></h3>
            <div class="srv-cluster-grid">
              ${items
                .map(
                  (srv) => `
              <div class="service-card topic-card" data-category="${esc(srv.category)}" data-topic="service" data-topic-id="${esc(srv.id)}" role="button" tabindex="0">
                <div class="card-head-row">
                  <div class="card-lucide-box"><i data-lucide="${esc(srv.icon || 'compass')}" class="lucide-md"></i></div>
                </div>
                <h4>${esc(tAr(srv.title))}</h4>
                <p>${esc(tAr(srv.desc))}</p>
              </div>`
                )
                .join('')}
            </div>
          </div>`;
        })
        .join('');
      if (clusters) out.html = out.html.replace('<div class="services-grid" id="servicesGrid"></div>', `<div class="services-grid" id="servicesGrid">${clusters}</div>`);
    }

    // Sectors
    if (Array.isArray(content.sectors) && content.sectors.length) {
      const cards = content.sectors
        .map(
          (sec) => `
          <article class="sector-card reveal-up topic-card" data-topic="sector" data-topic-id="${esc(sec.id)}" role="button" tabindex="0">
            <div class="card-lucide-box"><i data-lucide="${esc(sec.icon || 'building-2')}" class="lucide-sm"></i></div>
            <div>
              <h3>${esc(tAr(sec.title))}</h3>
              <p>${esc(tAr(sec.desc))}</p>
            </div>
          </article>`
        )
        .join('');
      out.html = out.html.replace('<div class="sectors-grid" id="sectorsGrid"></div>', `<div class="sectors-grid" id="sectorsGrid">${cards}</div>`);
    }

    // Gallery
    if (Array.isArray(content.gallery) && content.gallery.length) {
      const figs = content.gallery
        .map(
          (item) => `
          <figure class="gallery-item reveal-up" data-lightbox-src="${esc(item.image)}" data-lightbox-cap="${esc(tAr(item.caption))}">
            <img src="${esc(item.image)}" alt="${esc(tAr(item.caption))}" loading="lazy" />
            <figcaption>
              <span class="gal-step">${esc(tAr(item.step))}</span>
              <p>${esc(tAr(item.caption))}</p>
            </figcaption>
          </figure>`
        )
        .join('');
      out.html = out.html.replace('<div class="gallery-grid" id="galleryGrid"></div>', `<div class="gallery-grid" id="galleryGrid">${figs}</div>`);
    }

    // Branches
    if (Array.isArray(content.branches) && content.branches.length) {
      const cards = content.branches
        .map((br) => {
          const hasCoords = Number.isFinite(Number(br.lat)) && Number.isFinite(Number(br.lng)) && mapEnabled;
          return `
          <div class="branch-card reveal-up">
            <span class="branch-badge">${esc(tAr(br.badge))}</span>
            <h4>${esc(tAr(br.city))}</h4>
            <p class="branch-addr">${esc(tAr(br.address))}</p>
            <div class="branch-foot">
              <div class="branch-icons">
                ${branchPhoneParts(br.phone).ico}
              ${
                hasCoords
                  ? `<a class="branch-dir icon-only-btn" href="https://www.google.com/maps/dir/?api=1&destination=${Number(br.lat)},${Number(br.lng)}" target="_blank" rel="noopener noreferrer" aria-label="${'اتجاهات'}" title="${'اتجاهات'}"><i data-lucide="navigation" class="lucide-sm"></i></a><button type="button" class="branch-map-jump icon-only-btn" data-fly-uid="br_${esc(br.id)}" aria-label="الموقع" title="الموقع">
                      <i data-lucide="map-pin" class="lucide-sm"></i>
                    </button>`
                  : ''
              }
              </div>
              ${branchPhoneParts(br.phone).num}
            </div>
          </div>`;
        })
        .join('');
      out.html = out.html.replace('<div class="branches-full-grid" id="branchesGrid"></div>', `<div class="branches-full-grid" id="branchesGrid">${cards}</div>`);
    }

    // Structured data: one LocalBusiness per branch (address, phone, coordinates from the content file only)
    if (Array.isArray(content.branches) && content.branches.length) {
      try {
        const brand = tAr(content.settings && content.settings.brandName, 'لايف بيلدنج');
        const ld = content.branches.filter((b) => b && b.visible !== false).map((b) => {
          const o = { '@type': 'LocalBusiness', name: brand + ' - ' + tAr(b.city), address: { '@type': 'PostalAddress', streetAddress: tAr(b.address), addressLocality: tAr(b.city), addressCountry: 'EG' } };
          if (b.phone) o.telephone = String(b.phone);
          if (Number.isFinite(Number(b.lat)) && Number.isFinite(Number(b.lng))) o.geo = { '@type': 'GeoCoordinates', latitude: Number(b.lat), longitude: Number(b.lng) };
          return o;
        });
        const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c');
        out.html = out.html.replace('</head>', `<script type="application/ld+json">${json}</script>\n</head>`);
      } catch {}
    }

    // Slider: slide 1 (why us) is static HTML; bake active offers after it plus the indicator bars.
    {
      const now = Date.now();
      const active = (Array.isArray(content.offers) ? content.offers : []).filter((o) => {
        if (!o || o.visible === false) return false;
        if (o.startDate) {
          const t0 = new Date(String(o.startDate) + 'T00:00:00').getTime();
          if (Number.isFinite(t0) && now < t0) return false;
        }
        if (o.endDate) {
          const t1 = new Date(String(o.endDate) + 'T23:59:59').getTime();
          if (Number.isFinite(t1) && now > t1) return false;
        }
        return true;
      });
      const bakeBadge = (o) => { const n = parseFloat(String((o && o.discount) ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? `<span class="offer-badge">خصم ${n}%</span>` : ''; };
      const bakePrice = (o) => { const p = esc(tAr(o.price)); const old = esc(tAr(o.oldPrice)); return (p || old) ? `<p class="offer-price">${p ? `<strong>${p}</strong>` : ''}${old ? `<s>${old}</s>` : ''}</p>` : ''; };
      const waNum = String(((content.contact || {}).whatsappNumber) || '201065188153').replace(/\D/g, '');
      const projList = (Array.isArray(content.projects) ? content.projects : [])
        .filter((p) => p && p.visible !== false)
        .slice()
        .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0))
        .slice(0, (content.sliderConfig && content.sliderConfig.autoProjects === false) ? 0 : Math.max(0, Math.min(6, Number.isFinite(Number((content.sliderConfig || {}).projectCount)) ? Number((content.sliderConfig || {}).projectCount) : 3)));
      const projCount = projList.length;
      const showWhy = !(content.sliderConfig && content.sliderConfig.showWhy === false);
      const projSlides = projList
        .map((p) => {
          const pTitle = esc(tAr(p.title));
          const pLoc = esc(tAr(p.location));
          const pImg = esc((Array.isArray(p.slides) && p.slides.length && p.slides[0].image) || p.image || '');
          const waLink = `https://wa.me/${waNum}?text=${encodeURIComponent(tAr(p.title))}`;
          return `<article class="offer-slide offer-dyn offer-slide-proj" role="group" aria-roledescription="slide"><div class="offer-media"><img src="${pImg}" alt="${pTitle}" loading="lazy" decoding="async" /></div><div class="offer-body"><span class="offer-kicker"><i data-lucide="building-2" class="lucide-xs"></i>آخر مشاريعنا</span><h3>${pTitle}</h3>${pLoc ? `<p class="offer-loc"><i data-lucide="map-pin" class="lucide-xs"></i> ${pLoc}</p>` : ''}<div class="offer-actions"><a class="btn btn-primary btn-md offer-btn" href="/project/${encodeURIComponent(p.id)}"><i data-lucide="arrow-left" class="lucide-xs"></i><span>شاهد المشروع</span></a><a class="btn btn-outline-dark btn-md offer-btn" href="${waLink}" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle" class="lucide-xs"></i><span>عبر واتساب</span></a></div></div></article>`;
        })
        ;
      const offerSlidesArr = active
        .map((o) => {
          const title = esc(tAr(o.title));
          const text = esc(tAr(o.text));
          const btns = (Array.isArray(o.buttons) ? o.buttons : [])
            .filter((b) => b && b.enabled !== false && /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(String(b.link || '').trim()))
            .slice(0, 2)
            .map((b) => {
              const link = String(b.link).trim();
              const isWa = b.type === 'whatsapp' || /wa\.me|api\.whatsapp|whatsapp\.com/i.test(link);
              const label = tAr(b.label) || (isWa ? 'واتساب' : 'التفاصيل والمواصفات');
              const ext = /^https?:/i.test(link) ? ' target="_blank" rel="noopener noreferrer"' : '';
              return `<a class="btn ${isWa ? 'btn-primary' : 'btn-outline-dark'} btn-md offer-btn" href="${esc(link)}"${ext}><i data-lucide="${isWa ? 'message-circle' : 'arrow-left'}" class="lucide-xs"></i><span>${esc(label)}</span></a>`;
            })
            .join('');
          return `<article class="offer-slide offer-dyn" role="group" aria-roledescription="slide"><a class="offer-media" href="/offer/${encodeURIComponent(o.id)}" aria-label="${title}"><img src="${esc(o.image)}" alt="${title}" loading="lazy" decoding="async" />${bakeBadge(o)}</a><div class="offer-body"><h3><a class="offer-title-link" href="/offer/${encodeURIComponent(o.id)}">${title}</a></h3>${bakePrice(o)}<p>${text}</p>${btns ? `<div class="offer-actions">${btns}</div>` : ''}</div></article>`;
        });
      const mixedArr = [];
      for (let k = 0; k < Math.max(offerSlidesArr.length, projSlides.length); k++) {
        if (k < offerSlidesArr.length) mixedArr.push(offerSlidesArr[k]);
        if (k < projSlides.length) mixedArr.push(projSlides[k]);
      }
      const slides = mixedArr.join('');
      const total = active.length + projCount + (showWhy ? 1 : 0) + 1;
      const bars = Array.from({ length: total })
        .map((_, i) => `<button type="button" class="offer-bar${i === 0 ? ' active' : ''}" data-offer-i="${i}" aria-label="شريحة ${i + 1}"></button>`)
        .join('');
      out.html = out.html
        .replace('<!--offers-dyn-->', slides)
        .replace('<article class="offer-slide offer-slide-why" role="group"', showWhy ? '<article class="offer-slide offer-slide-why" role="group"' : '<article class="offer-slide offer-slide-why" hidden role="group"')
        .replace('<section class="section offers-section" id="offers"', total === 0 ? '<section class="section offers-section hidden" id="offers"' : '<section class="section offers-section" id="offers"')
        .replace('<div class="offers-bars" id="offersBars"></div>', `<div class="offers-bars${total < 2 ? ' hidden' : ''}" id="offersBars">${bars}</div>`);
    }

    return out.html;
  };
};

function branchPhoneParts(phone) {
  const esc2 = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tel = String(phone || '').replace(/[^\d+]/g, '');
  const d = tel.replace(/\D/g, '');
  const wa = d.startsWith('01') && d.length === 11 ? '2' + d : d.startsWith('201') && d.length === 12 ? d : '';
  const num = `<a href="tel:${esc2(tel)}" class="lb-num" dir="ltr">${esc2(lbIntl(phone))}</a>`;
  const ico = wa
    ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener noreferrer" class="lb-ico" aria-label="WhatsApp ${esc2(phone)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>`
    : `<a href="tel:${esc2(tel)}" class="lb-ico" aria-label="Call ${esc2(phone)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.63 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.83.3 1.7.51 2.6.63A2 2 0 0 1 22 16.92z"/></svg></a>`;
  return { num, ico };
}

// Display an Egyptian number with the country code, e.g. 01065188153 -> +20 106 518 8153.
// Only the text changes; anything that does not look Egyptian is shown as typed.
function lbIntl(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  let n = '';
  if (/^01\d{9}$/.test(d)) n = d.slice(1);
  else if (/^201\d{9}$/.test(d)) n = d.slice(2);
  if (n) return `+20 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
  if (/^0\d{9}$/.test(d)) return `+20 ${d.slice(1, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
  return String(raw || '');
}
