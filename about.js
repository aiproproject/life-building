(() => {
  const lang = localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar';
  const T = {
    ar: {
      title: 'من نحن', story: 'قصتنا', vision: 'رؤيتنا', numbers: 'لايف بيلدنج بالأرقام', services: 'ما نقدمه', sectors: 'القطاعات التي نعمل بها', founder: 'كلمة المؤسس',
      since: 'منذ 2012', hq: 'المقر الرئيسي',
      s1: 'بدأت لايف بيلدنج رحلتها سنة 2012 في العاشر من رمضان، وكان عهدها مع كل عميل بسيطاً وصادقاً: أن تعمل في مشروعه كأنه بيتها الشخصي.',
      cat: { design: 'التصميم والاستشارات', execution: 'التنفيذ والتشطيبات', infra: 'البنية التحتية والمرافق' },
      cta: 'هل أنت مستعد لبدء مشروعك؟ تواصل معنا', wa: 'واتساب', contact: 'نموذج التواصل', projects: 'شاهد مشاريعنا', projTitle: 'أبرز مشاريعنا'
    },
    en: {
      title: 'About us', story: 'Our story', vision: 'Our vision', numbers: 'Life Building in numbers', services: 'What we offer', sectors: 'Sectors we work in', founder: "Founder's word",
      since: 'Since 2012', hq: 'Headquarters',
      s1: 'Life Building began its journey in 2012 in 10th of Ramadan City, with a simple and sincere promise to every client: to work on their project as if it were our own home.',
      cat: { design: 'Design & consulting', execution: 'Execution & finishing', infra: 'Infrastructure & utilities' },
      cta: 'Ready to start your project? Contact us', wa: 'WhatsApp', contact: 'Contact form', projects: 'See our projects', projTitle: 'Featured projects'
    }
  };
  const L = T[lang];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (o, f = '') => (o && typeof o === 'object' ? o[lang] || o.ar || o.en || f : o || f);
  const main = document.getElementById('pjMain');
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = `${L.title} — LIFE BUILDING`;
  function render(d) {
    const st = d.settings || {}, hero = d.hero || {}, f = d.founder || {};
    const wa = String(((d.contact || {}).whatsappNumber) || '201065188153').replace(/\D/g, '');
    const brand = tr(st.brandName, 'LIFE BUILDING');
    const der = { st1: String(new Date().getFullYear() - 2012), st2: Array.isArray(d.branches) && d.branches.length ? String(d.branches.filter((b) => b && b.visible !== false).length) : '', st3: Array.isArray(d.services) && d.services.length ? String(d.services.length) : '', st4: Array.isArray(d.sectors) && d.sectors.length ? String(d.sectors.length) : '' };
    const stats = (Array.isArray(hero.stats) ? hero.stats : []).map((s0) => { const s = { ...s0 }; if (der[s.id]) s.num = (String(s.num).startsWith('+') ? '+' : '') + der[s.id]; return s; }).map((s) => `<div class="ab-stat"><strong dir="ltr">${esc(s.num)}</strong><span>${esc(tr(s.label))}</span></div>`).join('');
    const cats = ['design', 'execution', 'infra'];
    const ico = (n) => (n && /^[a-z0-9-]+$/i.test(n)) ? `<i class="ab-ico" data-lucide="${n}" aria-hidden="true"></i>` : '';
    const svc = cats.map((c) => {
      const items = (Array.isArray(d.services) ? d.services : []).filter((s) => s.category === c);
      return items.length ? `<div class="ab-group"><h3>${esc(L.cat[c])}</h3><ul>${items.map((s) => `<li>${ico(s.icon)}<strong>${esc(tr(s.title))}</strong><span>${esc(tr(s.desc))}</span></li>`).join('')}</ul></div>` : '';
    }).join('');
    const sec = (Array.isArray(d.sectors) ? d.sectors : []).map((s) => `<li>${ico(s.icon)}<strong>${esc(tr(s.title))}</strong><span>${esc(tr(s.desc))}</span></li>`).join('');
    const prj = (Array.isArray(d.projects) ? d.projects : []).filter((p) => p && p.id && p.visible !== false).slice(0, 4).map((p) => `<a class="ab-proj" href="/project/${encodeURIComponent(p.id)}"><img src="${esc(p.image || '')}" alt="${esc(tr(p.title))}" loading="lazy" decoding="async"><span class="ab-proj-t">${esc(tr(p.title))}</span><span class="ab-proj-s">${esc(tr(p.location))}</span></a>`).join('');
    const q = tr(f.quote);
    main.innerHTML = `
      <section class="ab-hero"><div class="pj-wrap">
        <span class="ab-tag">${esc(tr(st.sinceBadge, L.since))}</span>
        <h1>${esc(L.title)}</h1>
        <p class="ab-lead">${esc(tr(st.brandSub))}</p>
      </div></section>
      <section class="ab-sec ab-sec-a"><div class="pj-wrap ab-narrow">
        <h2>${esc(L.story)}</h2>
        <p>${esc(L.s1)}</p>
        ${tr(hero.description) ? `<p>${esc(tr(hero.description))}</p>` : ''}
        ${tr(st.topbarHq) ? `<p class="ab-hq">${esc(tr(st.topbarHq))}</p>` : ''}
      </div></section>
      <section class="ab-sec ab-sec-b"><div class="pj-wrap ab-narrow">
        <h2>${esc(L.vision)}</h2>
        <p class="ab-slogan">${esc(tr(hero.titleHighlight, lang === 'ar' ? 'نبني مستقبلك' : 'Build Your Future'))}</p>
        ${tr(hero.titleLine1) ? `<p>${esc(tr(hero.titleLine1))}</p>` : ''}
      </div></section>
      ${stats ? `<section class="ab-sec ab-sec-a"><div class="pj-wrap"><h2>${esc(L.numbers)}</h2><div class="ab-stats">${stats}</div></div></section>` : ''}
      ${prj ? `<section class="ab-sec ab-sec-c"><div class="pj-wrap"><h2>${esc(L.projTitle)}</h2><div class="ab-projs">${prj}</div></div></section>` : ''}
      ${svc ? `<section class="ab-sec ab-sec-c"><div class="pj-wrap"><h2>${esc(L.services)}</h2>${svc}</div></section>` : ''}
      ${sec ? `<section class="ab-sec ab-sec-a"><div class="pj-wrap"><h2>${esc(L.sectors)}</h2><ul class="ab-sectors">${sec}</ul></div></section>` : ''}
      ${q ? `<section class="ab-sec ab-sec-b"><div class="pj-wrap ab-narrow"><h2>${esc(L.founder)}</h2><p class="ab-quote">${esc(q)}</p><p class="ab-sign"><strong>${esc(tr(f.signatureName))}</strong><span>${esc(tr(f.signatureRole))}</span></p></div></section>` : ''}
      <section class="ab-cta"><div class="pj-wrap ab-narrow">
        <h2>${esc(L.cta)}</h2>
        <div class="of-actions">
          <a class="pj-btn pj-btn-primary" href="https://wa.me/${wa}" target="_blank" rel="noopener"><span>${esc(L.wa)}</span></a>
          <a class="pj-btn pj-btn-ghost" href="/#contact"><span>${esc(L.contact)}</span></a>
        </div>
        <p><a class="of-back" href="/#projects">${esc(L.projects)}</a></p>
      </div></section>`;
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons();
  }
  fetch('/api/content', { cache: 'no-store' }).then((r) => r.json()).then(render).catch(() => { main.innerHTML = ''; });
})();
