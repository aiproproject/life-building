(() => {
  const lang = localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar';
  const T = {
    ar: { back: 'كل العروض', details: 'التفاصيل', period: 'مدة العرض', from: 'من', to: 'إلى', ended: 'انتهى هذا العرض', nf: 'العرض غير موجود', wa: 'واتساب', ask: 'اطلب العرض', home: 'الرئيسية' },
    en: { back: 'All offers', details: 'Details', period: 'Offer period', from: 'From', to: 'to', ended: 'This offer has ended', nf: 'Offer not found', wa: 'WhatsApp', ask: 'Request this offer', home: 'Home' }
  };
  const L = T[lang];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (o, f = '') => (o && typeof o === 'object' ? o[lang] || o.ar || o.en || f : o || f);
  const img = (p) => { p = String(p || ''); return /^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '/' + p; };
  const id = decodeURIComponent((location.pathname.split('/offer/')[1] || '').split('/')[0] || '');
  const main = document.getElementById('pjMain');
  const fmt = (d) => { try { return new Date(d + 'T00:00:00').toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (_) { return d; } };
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  function notFound() {
    main.innerHTML = `<div class="pj-wrap" style="padding:80px 0;text-align:center"><h2>${esc(L.nf)}</h2><p><a class="pj-btn pj-btn-primary" href="/#offers">${esc(L.back)}</a></p></div>`;
  }
  function render(data) {
    const o = (Array.isArray(data.offers) ? data.offers : []).find((x) => x && String(x.id) === id && x.visible !== false);
    if (!o) return notFound();
    const title = tr(o.title);
    document.title = `${title} — ${tr(data.settings && data.settings.brandName, 'LIFE BUILDING')}`;
    const desc = tr(o.text) || document.title;
    const url = `${location.origin}/offer/${encodeURIComponent(id)}`;
    [['meta[name="description"]', desc], ['meta[property="og:title"]', document.title], ['meta[property="og:description"]', desc], ['meta[property="og:url"]', url], ['meta[name="twitter:title"]', document.title]].forEach(([sel, val]) => {
      const el = document.querySelector(sel); if (el) el.setAttribute('content', val);
    });
    if (o.image) {
      const abs = new URL(img(o.image), location.origin).href;
      ['meta[property="og:image"]', 'meta[name="twitter:image"]'].forEach((sel) => { const el = document.querySelector(sel); if (el) el.setAttribute('content', abs); });
    }
    const dn = parseFloat(String(o.discount ?? '').replace(/[^\d.]/g, ''));
    const badgeH = Number.isFinite(dn) && dn > 0 ? `<span class="offer-badge">${lang === 'ar' ? 'خصم ' + dn + '%' : dn + '% OFF'}</span>` : '';
    const pr = tr(o.price), opr = tr(o.oldPrice);
    const priceH = (pr || opr) ? `<p class="of-price">${pr ? `<strong>${esc(pr)}</strong>` : ''}${opr ? `<s>${esc(opr)}</s>` : ''}</p>` : '';
    const now = Date.now();
    const ended = o.endDate && now > new Date(o.endDate + 'T23:59:59').getTime();
    const detailsText = tr(o.details);
    const paras = String(detailsText || '').split(/\n{1,}/).map((s) => s.trim()).filter(Boolean).map((s) => `<p>${esc(s)}</p>`).join('');
    const btns = (Array.isArray(o.buttons) ? o.buttons : [])
      .filter((b) => b && b.enabled !== false && /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(String(b.link || '').trim()))
      .slice(0, 2)
      .map((b) => {
        const link = String(b.link).trim();
        const isWa = b.type === 'whatsapp' || /wa\.me|api\.whatsapp|whatsapp\.com/i.test(link);
        const label = tr(b.label) || (isWa ? L.wa : L.ask);
        const ext = /^https?:/i.test(link) ? ' target="_blank" rel="noopener"' : '';
        return `<a class="pj-btn ${isWa ? 'pj-btn-primary' : 'pj-btn-ghost'}" href="${esc(link)}"${ext}><span>${esc(label)}</span></a>`;
      }).join('');
    const period = (o.startDate || o.endDate)
      ? `<p class="of-period">${esc(L.period)}: ${o.startDate ? esc(L.from) + ' ' + esc(fmt(o.startDate)) : ''} ${o.endDate ? esc(L.to) + ' ' + esc(fmt(o.endDate)) : ''}</p>` : '';
    main.innerHTML = `
      <div class="pj-wrap of-wrap">
        ${o.image ? `<div class="of-img"><img src="${esc(img(o.image))}" alt="${esc(title)}" />${badgeH}</div>` : ''}
        <h1 class="of-title">${esc(title)}</h1>
        ${priceH}
        ${ended ? `<p class="of-ended">${esc(L.ended)}</p>` : ''}
        ${tr(o.text) ? `<p class="of-lead">${esc(tr(o.text))}</p>` : ''}
        ${paras ? `<section class="of-details"><h2>${esc(L.details)}</h2>${paras}</section>` : ''}
        ${period}
        ${btns ? `<div class="of-actions">${btns}</div>` : ''}
        <p><a class="of-back" href="/#offers">${esc(L.back)}</a></p>
      </div>`;
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  }
  fetch('/api/content', { cache: 'no-store' }).then((r) => r.json()).then(render).catch(notFound);
})();
