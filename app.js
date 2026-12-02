(() => {
  const savedLang = (() => {
    try {
      return localStorage.getItem('lb_lang');
    } catch {
      return null;
    }
  })();
  let currentLang = savedLang === 'en' ? 'en' : 'ar';
  let activeServiceFilter = 'all';
  let activeProjectFilter = 'all';
  let activeCountryFilter = 'all';
  let activeMapFilter = 'all';
  let siteData = null;

  // File attachment queues
  let estSelectedFiles = [];
  let contactSelectedFiles = [];

  // Map Journey state
  let mapInstance = null;
  let mapTileGroup = null;
  let mapMarkersLayer = null;
  let currentMapStyle = 'minimal';
  let mapStops = [];
  let mapStopFocused = false;
  let autoTourTimer = null;
  let autoTourIdx = 0;

  // Project card auto-slideshow timers
  let projectSlideTimers = [];
  let modalSlides = [];
  let modalSlideIdx = 0;

  const uiStrings = {
    ar: {
      nav_founder: 'من نحن',
      nav_sectors: 'القطاعات',
      nav_services: 'خدماتنا',
      nav_projects: 'المشروعات',
      nav_map: 'الخريطة',
      nav_gallery: 'من الموقع',
      nav_branches: 'الفروع',
      nav_contact: 'تواصل معنا',
      nav_careers: 'الوظائف',
      nav_cta: 'ابدأ مشروعك',
      hub_kicker: 'عروض وباقات', hub_title: 'عروضنا', hub_text: 'تابع أحدث عروض وباقات لايف بيلدنج في مكان واحد.', hub_btn: 'شاهد العروض', hub_wa: 'واتساب',
      offers_tag: 'عروض وباقات',
      offers_title: 'عروض وباقات التشطيبات',
      founder_cta: 'تواصل مع المكتب',
      founder_more: 'تعرّف علينا أكثر', footer_about: 'من نحن', nav_offers_f: 'عروضنا',
      founder_hook: 'لو عندك حلم أرض أو بيت، احكيلنا عنه. هنسمعك الأول.',
      next_services: 'اكتشف خدماتنا', next_founder: 'تعرّف على مؤسس الشركة', next_projects: 'شاهد مشاريعنا', next_map: 'تجوّل على الخريطة', next_contact: 'ابدأ مشروعك معنا', next_top: 'العودة إلى أعلى الصفحة',
      services_all: 'كل الخدمات', srv_cl_design: 'تصميم واستشارات', srv_cl_build: 'تنفيذ وتشطيبات', srv_cl_manage: 'إدارة وتراخيص',
      faq_tag: 'أسئلة شائعة', faq_title: 'أسئلة تتكرر كثيراً — وإجابات واضحة',
      faq_q1: 'كيف تُحتسب تكلفة المشروع؟', faq_a1: 'لا توجد أسعار جاهزة أو قائمة أسعار منشورة؛ يُقدَّر كل مشروع بحسب نوعه ومساحته وتفاصيله. الاستشارة الأولى مجانية: أرسل لنا تفاصيل مشروعك عبر نموذج الطلب أو واتساب وسنرد عليك بعرض مناسب.',
      faq_q2: 'كم تستغرق مدة التنفيذ؟', faq_a2: 'تختلف المدة بحسب حجم المشروع ونطاق العمل. نتفق معك على جدول زمني واضح يُدوَّن في العقد قبل أن نبدأ.',
      faq_q3: 'هل يوجد ضمان على الأعمال؟', faq_a3: 'تتم أعمالنا بعقود واضحة تتضمن بنود الضمان المتفق عليها لكل مشروع. اسأل مهندسينا عن تفاصيل ضمان مشروعك في الاستشارة المجانية.',
      faq_q4: 'هل تساعدون في التراخيص؟', faq_a4: 'نعم — التراخيص والمصالحات من ضمن خدماتنا. أخبرنا بحالتك وسيوضح لك مهندسونا الخطوات المطلوبة.',
      invite_cta: 'هل أنت مستعد لبدء مشروعك؟ تواصل معنا',
      latest_projects: 'آخر مشاريعنا',
      view_project: 'شاهد المشروع',
      hook_tag: 'لماذا لايف بيلدنج',
      hook_title: 'نصمم. ننفذ. نشرف. ونسلّم بجودة عالية',
      hook_b1_t: 'تصميم ومخططات 3D قبل التنفيذ',
      hook_b1_s: 'ترى مشروعك وتعدّله قبل وضع أول طوبة',
      hook_b2_t: 'عقد وميزانية واضحة من البداية',
      hook_b2_s: 'بنود مكتوبة ومراحل دفع محددة، لا مفاجآت',
      hook_b3_t: 'إشراف هندسي ميداني',
      hook_b3_s: 'مهندس متابع في الموقع حتى التسليم',
      hook_cta: 'احجز استشارة',
      hook_cta2: 'مشاريعنا',
      hook_visitors: 'زائر للموقع',
      footer_visits: 'زائر', footer_services: 'خدماتنا', footer_contact: 'تواصل معنا', footer_privacy: 'نستخدم بياناتك لغرض الرد على استفسارك فقط، ولا نشاركها مع أي جهة أخرى.', form_consent: 'بإرسال هذا النموذج توافق على استخدام بياناتك للتواصل معك بخصوص استفسارك فقط.', phone_err: 'أدخل رقماً صحيحاً، مثل 01012345678',
      sectors_tag: 'قطاعاتنا',
      sectors_title: 'نعمل في كافة القطاعات الهندسية',
      sectors_desc: 'خبرة تنفيذية واستشارية ممتدة في قطاعات حيوية عبر المدن الجديدة والمحافظات.',
      services_tag: 'خدماتنا',
      services_title: 'خدماتنا الهندسية تحت سقف واحد',
      filter_design: 'استشارات وتصميم',
      filter_exec: 'تنفيذ وتشطيبات',
      filter_infra: 'بنية تحتية وتراخيص',
      projects_tag: 'سابقة الأعمال',
      projects_title: 'نماذج من مشروعاتنا على أرض الواقع',
      proj_all: 'الكل',
      proj_country_all: 'كل الدول',
      proj_res: 'سكني',
      proj_com: 'تجاري وإداري',
      proj_fin: 'تشطيبات',
      view_details: 'التفاصيل والمواصفات',
      fly_on_map: 'الموقع',
      map_tag: 'الخريطة التفاعلية',
      map_style_soft: 'مبسط',
      map_style_minimal: 'هادئ',
      map_style_streets: 'الشوارع',
      map_style_sat: 'قمر صناعي',
      follow_us: 'تابعنا عبر منصاتنا',
      map_world_btn: 'العالم',
      map_region_btn: 'كل المواقع',
      map_tour_btn: 'جولة',
      map_tour_stop: 'إيقاف',
      map_tab_all: 'الكل',
      map_tab_proj: 'المشروعات',
      map_tab_br: 'الفروع',
      map_legend_proj: 'مشروع',
      map_legend_br: 'فرع',
      map_legend_cluster: 'مجموعة',
      tab_quick_msg: 'رسالة سريعة',
      tab_planner: 'تخطيط ومعاينة',
      gal_tag: 'صور حقيقية 100٪',
      gal_title: 'من قلب الموقع — مراحل التنفيذ',
      gal_desc: 'لقطات فعلية موثقة من مواقع عمل لايف بيلدنج من التأسيس وحتى التسليم.',
      est_tag: 'خطّط لمشروعك بذكاء',
      est_title: 'تقدير مبدئي وحجز معاينة هندسية',
      est_desc: 'حدد تفاصيل مشروعك وأرفق مخططاتك لإرسالها مباشرة للمكتب الهندسي بنقرة واحدة.',
      est_chk_1: 'معاينة هندسية وتقييم فني في الموقع',
      est_chk_2: 'حلول أنظمة ذكية وبيئية موفرة للطاقة',
      est_chk_3: 'إرفاق المخططات وحفظها تلقائياً للمراجعة',
      lbl_sector: 'القطاع',
      lbl_service: 'الخدمة المطلوبة',
      lbl_area: 'المساحة التقريبية',
      sqm: 'م²',
      lbl_branch: 'الفرع الأقرب',
      lbl_opt_name: 'الاسم الكامل',
      lbl_opt_phone: 'الهاتف أو البريد',
      est_summary_lbl: 'ملخص الطلب:',
      est_submit: 'عبر واتساب',
      est_email_btn: 'إرسال مباشر للمكتب',
      branches_tag: 'فروعنا وانتشارنا',
      branches_title: 'نصل إليك عبر فروعنا الرئيسية',
      branches_desc: 'نخدم مشروعاتكم في العاشر من رمضان، الشرقية، القاهرة، 6 أكتوبر، السويس، والإسماعيلية.',
      contact_tag: 'تواصل معنا',
      copy_btn: 'نسخ',
      form_title: 'أرسل استفسارك أو ملفات مشروعك مباشرة',
      lbl_name: 'الاسم الكامل',
      lbl_phone: 'رقم الهاتف',
      lbl_cemail: 'البريد الإلكتروني (اختياري)',
      lbl_drive_link: 'رابط ملفات خارجي / درايف (اختياري)',
      lbl_msg: 'تفاصيل المشروع',
      attach_title: 'أرفق مخططات أو صور المشروع (اختياري)',
      attach_hint: 'PDF, صور, DWG, ZIP (حتى 8 ملفات — 12 ميجابايت)',
      form_submit_direct: 'إرسال للمكتب الهندسي',
      form_submit_wa: 'عبر واتساب',
      form_submit_email: 'تأكيد الإرسال المباشر',
      rights: 'جميع الحقوق محفوظة.',
      modal_cta: 'عبر واتساب',
      modal_email_cta: 'أرسل طلباً مباشراً لهذا المشروع',
      ph_name: 'م. / أ. الاسم بالكامل',
      ph_phone: '010xxxxxxxx',
      ph_email: 'name@example.com',
      ph_drive: 'https://drive.google.com/...',
      ph_msg: 'اكتب تفاصيل المشروع أو الخدمة المطلوبة...',
      sending: 'جاري رفع الملفات والإرسال المباشر...',
      sent_ok: '✓ تم إرسال رسالتك ومرفقاتك مباشرة إلى إدارة لايف بيلدنج بنجاح!',
      est_sent_ok: '✓ تم إرسال طلب المعاينة والمرفقات مباشرة إلى المكتب الهندسي بنجاح!',
      sent_ok_stored: '✓ تم استلام رسالتك ومرفقاتك، وهي محفوظة لدى الإدارة، وسيتم التواصل معك قريباً.',
      est_sent_ok_stored: '✓ تم استلام طلب المعاينة والمرفقات، وهو محفوظ لدى المكتب الهندسي، وسيتم التواصل معك قريباً.',
      est_need_contact: 'يرجى كتابة الاسم ورقم الهاتف أو البريد ليتمكن فريقنا الهندسي من التواصل معك.',
      file_limit_err: 'الحد الأقصى 8 ملفات بإجمالي 12 ميجابايت.'
    },
    en: {
      nav_founder: 'About',
      nav_sectors: 'Sectors',
      nav_services: 'Services',
      nav_projects: 'Projects',
      nav_map: 'Map',
      nav_gallery: 'Live Site',
      nav_branches: 'Branches',
      nav_contact: 'Contact',
      nav_careers: 'Careers',
      nav_cta: 'Start Project',
      hub_kicker: 'Offers & Packages', hub_title: 'Our Offers', hub_text: 'Follow the latest Life Building offers and packages in one place.', hub_btn: 'View offers', hub_wa: 'WhatsApp',
      offers_tag: 'Offers & Packages',
      offers_title: 'Finishing Packages & Offers',
      founder_cta: 'Contact Office',
      founder_more: 'More about us', footer_about: 'About us', nav_offers_f: 'Offers',
      founder_hook: 'If you are dreaming of a home or a piece of land, tell us about it. We will listen first.',
      next_services: 'Explore our services', next_founder: 'Meet the founder', next_projects: 'See our projects', next_map: 'Explore the map', next_contact: 'Start your project', next_top: 'Back to top',
      services_all: 'All services', srv_cl_design: 'Design & Consulting', srv_cl_build: 'Construction & Finishing', srv_cl_manage: 'Management & Licensing',
      faq_tag: 'FAQ', faq_title: 'Common questions, clear answers',
      faq_q1: 'How is the project cost calculated?', faq_a1: 'There are no fixed published prices — every project is priced from its type, area and details. The first consultation is free: send your project details through the request form or WhatsApp and we will reply with a suitable offer.',
      faq_q2: 'How long does execution take?', faq_a2: 'Duration depends on the project size and scope. We agree a clear timeline with you and it is written into the contract before we start.',
      faq_q3: 'Is there a warranty on the work?', faq_a3: 'Our work is done under clear contracts that include the agreed warranty terms for each project. Ask our engineers about your project warranty during the free consultation.',
      faq_q4: 'Do you help with licensing?', faq_a4: 'Yes — licensing and reconciliation is one of our services. Tell us your case and our engineers will explain the required steps.',
      invite_cta: 'Ready to start? Talk to us',
      latest_projects: 'Latest projects',
      view_project: 'View project',
      hook_tag: 'Why Life Building',
      hook_title: 'We design. We build. We supervise. We deliver quality.',
      hook_b1_t: '3D design and drawings before we build',
      hook_b1_s: 'See your project and change it before the first brick',
      hook_b2_t: 'A clear contract and budget from day one',
      hook_b2_s: 'Written terms and fixed payment milestones, no surprises',
      hook_b3_t: 'On-site engineering supervision',
      hook_b3_s: 'An engineer on site with you until handover',
      hook_cta: 'Book a consultation',
      hook_cta2: 'See our projects',
      hook_visitors: 'visitors so far',
      footer_visits: 'visitors', footer_services: 'Services', footer_contact: 'Contact us', footer_privacy: 'We use your details only to respond to your inquiry and do not share them with anyone else.', form_consent: 'By sending this form you agree that we use your details only to contact you about your inquiry.', phone_err: 'Enter a valid number, e.g. 01012345678',
      sectors_tag: 'Our Sectors',
      sectors_title: 'We Deliver Across Core Engineering Sectors',
      sectors_desc: 'Proven consulting and execution expertise across new urban cities and governorates.',
      services_tag: 'Our Services',
      services_title: 'Engineering Services Under One Roof',
      filter_design: 'Design & Consulting',
      filter_exec: 'Execution & Finishing',
      filter_infra: 'Infrastructure & Permits',
      projects_tag: 'Portfolio',
      projects_title: 'Selected Projects Delivered on the Ground',
      proj_all: 'All',
      proj_country_all: 'All countries',
      proj_res: 'Residential',
      proj_com: 'Commercial & Admin',
      proj_fin: 'Finishing',
      view_details: 'Project Specs',
      fly_on_map: 'Locate',
      map_tag: 'Interactive Map',
      map_style_soft: 'Simple',
      map_style_minimal: 'Minimal',
      map_style_streets: 'Streets',
      map_style_sat: 'Satellite',
      follow_us: 'Follow Us',
      map_world_btn: 'World',
      map_region_btn: 'All Sites',
      map_tour_btn: 'Tour',
      map_tour_stop: 'Pause',
      map_tab_all: 'All',
      map_tab_proj: 'Projects',
      map_tab_br: 'Branches',
      map_legend_proj: 'Project',
      map_legend_br: 'Branch',
      map_legend_cluster: 'Cluster',
      tab_quick_msg: 'Quick Message',
      tab_planner: 'Plan & Inspect',
      gal_tag: '100% Real Site Photos',
      gal_title: 'From the Site — Construction Progress',
      gal_desc: 'Authentic snapshots from Life Building sites from structure to final handover.',
      est_tag: 'Plan Smartly',
      est_title: 'Preliminary Estimate & Site Inspection',
      est_desc: 'Configure your project scope and attach blueprints to send directly to our engineering team.',
      est_chk_1: 'On-site engineering inspection & evaluation',
      est_chk_2: 'Smart building & energy-saving eco solutions',
      est_chk_3: 'Direct blueprint & file upload for review',
      lbl_sector: 'Sector',
      lbl_service: 'Required Service',
      lbl_area: 'Approximate Area',
      sqm: 'm²',
      lbl_branch: 'Nearest Branch',
      lbl_opt_name: 'Full Name',
      lbl_opt_phone: 'Phone or Email',
      est_summary_lbl: 'Request Summary:',
      est_submit: 'Via WhatsApp',
      est_email_btn: 'Send Direct Request',
      branches_tag: 'Branches & Coverage',
      branches_title: 'Serving You Through Regional Branches',
      branches_desc: 'Covering 10th of Ramadan, Al-Sharqia, Cairo, 6th of October, Suez, and Ismailia.',
      contact_tag: 'Contact Us',
      copy_btn: 'Copy',
      form_title: 'Send Your Inquiry or Project Files Directly',
      lbl_name: 'Full Name',
      lbl_phone: 'Phone Number',
      lbl_cemail: 'Email Address (Optional)',
      lbl_drive_link: 'Google Drive / External Link (Optional)',
      lbl_msg: 'Project Details',
      attach_title: 'Attach Blueprints or Site Photos (Optional)',
      attach_hint: 'PDF, Images, DWG, ZIP (Up to 8 files — 12MB total)',
      form_submit_direct: 'Send to Engineering Office',
      form_submit_wa: 'Via WhatsApp',
      form_submit_email: 'Confirm Direct Send',
      rights: 'All rights reserved.',
      modal_cta: 'Via WhatsApp',
      modal_email_cta: 'Send Direct Inquiry for This Project',
      ph_name: 'Eng. / Mr. / Ms. Full Name',
      ph_phone: '+20 10xxxxxxxx',
      ph_email: 'name@example.com',
      ph_drive: 'https://drive.google.com/...',
      ph_msg: 'Describe your project, location, or required service...',
      sending: 'Uploading files & sending directly...',
      sent_ok: '✓ Your inquiry and attachments have been sent directly to Life Building!',
      est_sent_ok: '✓ Your inspection request and files were sent directly to our engineering office!',
      sent_ok_stored: '✓ Your inquiry and attachments were received and saved with our team. We will contact you soon.',
      est_sent_ok_stored: '✓ Your inspection request and files were received and saved with our engineering office. We will contact you soon.',
      est_need_contact: 'Please enter your name and phone or email so our team can reach you.',
      file_limit_err: 'Maximum 8 files allowed (up to 12MB total).'
    }
  };

  function refreshLucide() {
    window.lbSizeImages?.();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Strict language lookup so Arabic shows pure Arabic and English shows pure English!
  function tObj(field, fallbackAr = '', fallbackEn = '') {
    if (!field) return currentLang === 'ar' ? fallbackAr : fallbackEn;
    if (typeof field === 'string') return field;
    if (currentLang === 'en') {
      return field.en !== undefined && field.en !== '' ? field.en : fallbackEn || field.ar || '';
    }
    return field.ar !== undefined && field.ar !== '' ? field.ar : fallbackAr || field.en || '';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeHref(url) {
    const s = String(url ?? '').trim();
    if (/^(https?:|tel:|mailto:|#|assets\/)/i.test(s)) return s;
    return '#';
  }

  const toastEl = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3500);
  }

  function ensureBanner(formEl, id) {
    if (!formEl) return null;
    let banner = document.getElementById(id);
    if (!banner) {
      banner = document.createElement('div');
      banner.id = id;
      banner.className = 'form-success-banner';
      const firstAction = formEl.querySelector('.action-pair, button[type="submit"]');
      if (firstAction) formEl.insertBefore(banner, firstAction);
      else formEl.appendChild(banner);
    }
    return banner;
  }

  // Scroll Progress Bar & Sticky Header (60fps GPU-only transform + rAF + passive listener)
  const header = document.getElementById('header');
  const scrollBar = document.getElementById('scrollJourneyBar');
  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        header?.classList.toggle('scrolled', y > 20);
        if (scrollBar) {
          const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
          const ratio = Math.min(1, Math.max(0, y / maxScroll));
          scrollBar.style.transform = `scaleX(${ratio})`;
        }
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  // Mobile Menu
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  function setMenuOpen(open) {
    if (!navMenu || !menuToggle) return;
    navMenu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}" class="lucide-sm"></i>`;
    refreshLucide();
  }
  menuToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!navMenu.classList.contains('open'));
  });
  navMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });
  document.addEventListener('click', (e) => {
    if (!navMenu?.classList.contains('open')) return;
    if (navMenu.contains(e.target) || menuToggle?.contains(e.target)) return;
    setMenuOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu?.classList.contains('open')) setMenuOpen(false);
  });
  let lbResizeT = null;
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu?.classList.contains('open')) setMenuOpen(false);
    clearTimeout(lbResizeT);
    lbResizeT = setTimeout(() => { if (mapInstance) { try { mapInstance.invalidateSize(); } catch {} } }, 180);
  });

  // Topbar copy button
  document.getElementById('topbarEmailBtn')?.addEventListener('click', async (e) => {
    const text = e.currentTarget.getAttribute('data-copy');
    try {
      await navigator.clipboard.writeText(text);
      showToast(currentLang === 'ar' ? `تم نسخ: ${text}` : `Copied: ${text}`);
    } catch {
      showToast(text);
    }
  });

  // Scroll Animations & Counters (Safe: visible elements never stay hidden)
  let revealObserver = null;
  let revealEls = [];
  let revealTicking = false;

  function revealAllNow() {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  function revealVisibleNow() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('in-view')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.92) el.classList.add('in-view');
    });
  }

  // Fallback reveal path: works even if IntersectionObserver never fires.
  window.addEventListener(
    'scroll',
    () => {
      if (revealTicking) return;
      revealTicking = true;
      requestAnimationFrame(() => {
        revealVisibleNow();
        revealTicking = false;
      });
    },
    { passive: true }
  );

  function initScrollAnimations() {
    const enabled = siteData?.settings?.enableAnimations !== false;
    document.documentElement.setAttribute('data-animations', enabled ? 'on' : 'off');
    if (!enabled) {
      document.documentElement.classList.remove('anim-ready');
      return;
    }

    const els = document.querySelectorAll('.reveal-up');
    revealEls = Array.from(els);
    const vh = window.innerHeight || 900;
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 1.1) {
        el.classList.add('in-view');
      }
    });
    document.documentElement.classList.add('anim-ready');

    if (!revealObserver && 'IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
      );
    }

    els.forEach((el) => {
      if (!el.classList.contains('in-view')) {
        revealObserver?.observe(el);
      }
    });

    // Safety net: if the observer never fires (prerender, older browser, fast jump),
    // the page must never stay blank.
    revealVisibleNow();
    if (!('IntersectionObserver' in window)) revealAllNow();
    // Elements below the fold stay hidden until they scroll in, so the reveal is visible.
  }

  window.addEventListener('load', revealVisibleNow, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) revealVisibleNow();
  });

  // Count-up for the hero stats: numbers grow from 0 once, when they scroll into view.
  // Reduced motion shows the final numbers at once. Digits stay Latin.
  function animateStatNumbers() {
    const els = Array.from(document.querySelectorAll('.stat-num[data-target]'));
    if (!els.length) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || siteData?.settings?.enableAnimations === false || !('IntersectionObserver' in window)) return;
    const parts = (el) => (el.dataset.target || '').match(/^([^\d]*)(\d+)(.*)$/);
    els.forEach((el) => {
      const m = parts(el);
      if (m) el.textContent = `${m[1]}0${m[3]}`;
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const el = en.target;
        const m = parts(el);
        if (!m) return;
        const target = Number(m[2]);
        const duration = 1500;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${m[1]}${Math.round(target * eased)}${m[3]}`;
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = el.dataset.target;
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    els.forEach((el) => io.observe(el));
  }

  // --- Client File Attachments Handler ---
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function setupAttachmentWidget(inputId, listId, getQueue, setQueue) {
    const input = document.getElementById(inputId);
    const listEl = document.getElementById(listId);
    const dropzone = input?.closest('.attach-dropzone');
    if (!input || !listEl) return;

    const renderChips = () => {
      const q = getQueue();
      listEl.innerHTML = q
        .map(
          (f, idx) => `
          <span class="att-chip">
            <i data-lucide="file-check" class="lucide-xs"></i>
            <span>${esc(f.name)} (${Math.max(1, Math.round(f.size / 1024))} KB)</span>
            <button type="button" data-rm-idx="${idx}" aria-label="Remove">&times;</button>
          </span>`
        )
        .join('');
      listEl.querySelectorAll('[data-rm-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const next = getQueue().filter((_, i) => i !== Number(btn.dataset.rmIdx));
          setQueue(next);
          renderChips();
        });
      });
      refreshLucide();
    };

    const handleFiles = async (fileList) => {
      const incoming = Array.from(fileList || []);
      const combined = [...getQueue(), ...incoming].slice(0, 8);
      const totalBytes = combined.reduce((sum, f) => sum + (f.size || 0), 0);
      if (totalBytes > 12 * 1024 * 1024 || getQueue().length + incoming.length > 8) {
        showToast(uiStrings[currentLang].file_limit_err);
        return;
      }

      const encoded = [];
      for (const f of combined) {
        if (f.dataUrl) {
          encoded.push(f);
        } else {
          const dataUrl = await fileToDataUrl(f);
          encoded.push({ name: f.name, size: f.size, dataUrl });
        }
      }
      setQueue(encoded);
      renderChips();
    };

    input.addEventListener('change', () => {
      handleFiles(input.files);
      input.value = '';
    });

    if (dropzone) {
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        handleFiles(e.dataTransfer?.files);
      });
    }

    return renderChips;
  }

  const refreshEstChips = setupAttachmentWidget(
    'estFilesInput',
    'estAttachedList',
    () => estSelectedFiles,
    (v) => { estSelectedFiles = v; }
  );
  const refreshContactChips = setupAttachmentWidget(
    'contactFilesInput',
    'contactAttachedList',
    () => contactSelectedFiles,
    (v) => { contactSelectedFiles = v; }
  );

  // --- Interactive World-to-Site Map Journey ---
  function stopAutoTour() {
    if (autoTourTimer) {
      clearInterval(autoTourTimer);
      autoTourTimer = null;
    }
    const lbl = document.getElementById('mapAutoTourLabel');
    if (lbl) lbl.textContent = uiStrings[currentLang].map_tour_btn;
  }

  function buildMapStops() {
    if (!siteData) return [];
    const projStops = (siteData.projects || [])
      .filter((p) => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng)))
      .map((p) => ({
        uid: `proj_${p.id}`,
        kind: 'project',
        refId: p.id,
        lat: Number(p.lat),
        lng: Number(p.lng),
        zoom: Number(p.zoom) || 14,
        icon: 'building-2',
        tag: tObj(p.badge),
        title: tObj(p.title),
        subtitle: tObj(p.location),
        desc: tObj(p.summary),
        image: p.image
      }));

    const brStops = (siteData.branches || [])
      .filter((b) => Number.isFinite(Number(b.lat)) && Number.isFinite(Number(b.lng)))
      .map((b) => ({
        uid: `br_${b.id}`,
        kind: 'branch',
        refId: b.id,
        lat: Number(b.lat),
        lng: Number(b.lng),
        zoom: 14,
        icon: 'map-pin',
        tag: tObj(b.badge),
        title: tObj(b.city),
        subtitle: tObj(b.address),
        desc: b.phone,
        image: ''
      }));

    return [...projStops, ...brStops];
  }

  function applyMapTileStyle(styleName) {
    currentMapStyle = styleName;
    const mapEl = document.getElementById('interactiveMap');
    if (mapEl) {
      mapEl.classList.toggle('map-mode-soft', styleName === 'soft');
    }
    if (!mapInstance || !window.L) return;
    if (!mapTileGroup) {
      mapTileGroup = window.L.layerGroup().addTo(mapInstance);
    }
    mapTileGroup.clearLayers();

    if (styleName === 'soft') {
      // Soft clean mode: Esri World Topo - calm, low-contrast, real content at every zoom
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri',
        maxZoom: 19
      }).addTo(mapTileGroup);
    } else if (styleName === 'minimal') {
      // Default: Esri World Street Map - clean warm basemap with Arabic labels, never blank at country zoom
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri',
        maxZoom: 19
      }).addTo(mapTileGroup);
    } else if (styleName === 'satellite') {
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri Satellite',
        maxZoom: 18
      }).addTo(mapTileGroup);
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18
      }).addTo(mapTileGroup);
    } else {
      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19
      }).addTo(mapTileGroup);
    }
  }

  // In-Map Compact Layers Popover
  const mapLayersToggleBtn = document.getElementById('mapLayersToggleBtn');
  const mapLayersPopover = document.getElementById('mapLayersPopover');
  mapLayersToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = mapLayersPopover?.classList.contains('hidden');
    mapLayersPopover?.classList.toggle('hidden', !willOpen);
    mapLayersToggleBtn.setAttribute('aria-expanded', String(!!willOpen));
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#mapLayersControl') && mapLayersPopover && !mapLayersPopover.classList.contains('hidden')) {
      mapLayersPopover.classList.add('hidden');
      mapLayersToggleBtn?.setAttribute('aria-expanded', 'false');
    }
  });

  document.querySelectorAll('[data-map-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-map-style]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyMapTileStyle(btn.dataset.mapStyle);
      mapLayersPopover?.classList.add('hidden');
      mapLayersToggleBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  // Unified Contact / Planner Mode Tabs
  document.querySelectorAll('[data-form-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-form-tab]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const isQuick = btn.dataset.formTab === 'quick';
      document.getElementById('contactForm')?.classList.toggle('active', isQuick);
      document.getElementById('estimatorForm')?.classList.toggle('active', !isQuick);
    });
  });

  let mapInitObserver = null;
  function scheduleMapInit() {
    if (mapInstance) return;
    const section = document.getElementById('map-journey');
    if (!section) return;
    if (!('IntersectionObserver' in window)) {
      ensureMapInitialized();
      return;
    }
    if (mapInitObserver) return;
    mapInitObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        mapInitObserver?.disconnect();
        mapInitObserver = null;
        ensureMapInitialized();
      },
      { rootMargin: '500px 0px' }
    );
    mapInitObserver.observe(section);
  }

  function ensureMapInitialized() {
    const mapContainer = document.getElementById('interactiveMap');
    if (!mapContainer || mapInstance) return;
    if (!window.L) { if (window.lbLoad) window.lbLoad('/assets/vendor/leaflet.js', ensureMapInitialized); return; }

    const isSmallScreen = window.matchMedia('(max-width: 768px)').matches;
    mapInstance = window.L.map(mapContainer, {
      center: isSmallScreen ? [30.25, 31.6] : [26.5, 29.5],
      zoom: isSmallScreen ? 8 : 3,
      scrollWheelZoom: false,
      zoomControl: true
    });

    applyMapTileStyle(currentMapStyle);

    mapMarkersLayer = window.L.layerGroup().addTo(mapInstance);

    // Pins re-cluster whenever the zoom level changes
    mapInstance.on('zoomend', renderMapMarkers);

    if ('IntersectionObserver' in window) {
      let greeted = false;
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && !greeted) {
            greeted = true;
            setTimeout(() => {
              try {
                mapInstance.invalidateSize();
              } catch {}
              if (!mapStopFocused) fitAllMapStops(false);
            }, 260);
            obs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      obs.observe(mapContainer);
    }

    renderMapMarkers();

    // Phones: the map section can be measured at 0×0 before it scrolls into view,
    // which leaves Leaflet at a broken centre/zoom (street-level tiles, no pins).
    // Re-measure as soon as the container has a real size, then fit once.
    if ('ResizeObserver' in window) {
      let sized = false;
      const ro = new ResizeObserver(() => {
        const w = mapContainer.clientWidth;
        const h = mapContainer.clientHeight;
        if (!w || !h) return;
        try {
          mapInstance.invalidateSize();
        } catch {}
        if (!sized) {
          sized = true;
          if (!mapStopFocused) fitAllMapStops(false);
        }
      });
      ro.observe(mapContainer);
    }

    mapInstance.on('load', () => {
      try {
        mapInstance.invalidateSize();
      } catch {}
      if (!mapStopFocused) fitAllMapStops(false);
    });

    // Late layout shifts (fonts, images, reveal animations) can change the container
    // size after init; re-measure a few times so tiles always cover the viewport.
    [400, 1200, 2600].forEach((ms) => setTimeout(() => {
      if (!mapInstance) return;
      try { mapInstance.invalidateSize(); } catch {}
    }, ms));
  }

  function fitAllMapStops(animate = true) {
    if (!mapInstance || !mapStops.length) return;
    const bounds = window.L.latLngBounds(mapStops.map((s) => [s.lat, s.lng]));
    if (animate) {
      mapInstance.flyToBounds(bounds.pad(0.28), { duration: 0.9, maxZoom: 12 });
    } else {
      mapInstance.fitBounds(bounds.pad(0.28), { maxZoom: 12 });
    }
  }

  function focusMapStop(uid, scrollIntoSection = false) {
    const stop = mapStops.find((s) => s.uid === uid);
    if (!stop) return;

    if (scrollIntoSection) {
      document.getElementById('map-journey')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    ensureMapInitialized();
    if (!mapInstance) return;

    document.querySelectorAll('.map-stop-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.stopUid === uid);
    });

    mapStopFocused = true;
    try {
      mapInstance.invalidateSize();
    } catch {}
    mapInstance.flyTo([stop.lat, stop.lng], stop.zoom || 14, { animate: true, duration: 1.6 });

    const card = document.getElementById('mapActiveCard');
    const content = document.getElementById('mapCardContent');
    if (card && content) {
      content.innerHTML = `
        ${stop.image ? `<img src="${esc(stop.image)}" alt="${esc(stop.title)}" loading="lazy" decoding="async" />` : ''}
        <div class="map-card-body">
          <span>${esc(stop.tag)}</span>
          <h3>${esc(stop.title)}</h3>
          <p>${esc(stop.subtitle)}</p>
          ${
            stop.kind === 'project'
              ? `<button type="button" class="btn btn-primary btn-sm" id="mapCardOpenProjBtn">${esc(uiStrings[currentLang].view_details)}</button>`
              : `<a href="tel:${esc(stop.desc)}" class="btn btn-primary btn-sm" dir="ltr">${esc(stop.desc)}</a>`
          }
        </div>`;
      card.classList.remove('hidden');

      if (window.matchMedia('(max-width: 768px)').matches) {
        setTimeout(() => {
          try {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } catch {}
        }, 220);
      }

      document.getElementById('mapCardOpenProjBtn')?.addEventListener('click', () => {
        openProjectModal(stop.refId);
      });
    }
  }

  function renderMapJourney() {
    const mapSec = document.getElementById('map-journey');
    const navMapLink = document.getElementById('navMapLink');
    const enabled = siteData?.settings?.enableMapJourney !== false;
    if (mapSec) mapSec.classList.toggle('hidden', !enabled);
    if (navMapLink) navMapLink.classList.toggle('hidden', !enabled);
    if (!enabled) return;

    const titleEl = document.getElementById('mapJourneyTitle');
    const descEl = document.getElementById('mapJourneyDesc');
    if (titleEl) titleEl.textContent = tObj(siteData?.settings?.mapSectionTitle, 'رحلة استكشاف مشروعاتنا وفروعنا', 'Interactive Project & Branch Discovery Map');
    if (descEl) descEl.textContent = tObj(siteData?.settings?.mapSectionDesc, 'تنقّل عبر الخريطة التفاعلية من العالم إلى مواقعنا الهندسية.', 'Fly seamlessly from the world map into our engineering sites.');

    mapStops = buildMapStops();
    // Stops often arrive after the one-time IO/RO/load fits already fired (content fetch
    // lands later), which left the map stuck at the world view. Fit again once stops exist.
    if (mapInstance && mapStops.length && !mapStopFocused) {
      const mc = document.getElementById('interactiveMap');
      if (mc && mc.clientHeight) {
        try {
          mapInstance.invalidateSize();
        } catch {}
        fitAllMapStops(false);
      }
    }
    scheduleMapInit();

    const listEl = document.getElementById('mapStopsList');
    if (listEl) {
      const visibleStops = mapStops.filter((s) => activeMapFilter === 'all' || s.kind === activeMapFilter);
      listEl.innerHTML = visibleStops
        .map(
          (s) => `
          <button type="button" class="map-stop-btn" data-stop-uid="${esc(s.uid)}" data-stop-kind="${esc(s.kind)}">
            <span class="stop-pin-icon"><i data-lucide="${esc(s.icon)}" class="lucide-sm"></i></span>
            <div class="stop-meta">
              <small>${esc(s.tag)}</small>
              <strong>${esc(s.title)}</strong>
            </div>
          </button>`
        )
        .join('');

      listEl.querySelectorAll('.map-stop-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoTour();
          focusMapStop(btn.dataset.stopUid, false);
        });
      });
    }

    renderMapMarkers();
  }

  function renderMapMarkers() {
    if (!mapMarkersLayer || !window.L || !mapInstance) return;
    mapMarkersLayer.clearLayers();
    const visible = mapStops.filter((s) => activeMapFilter === 'all' || s.kind === activeMapFilter);

    // Merge pins that would overlap on screen into one numbered cluster badge.
    // Screen-space test at the current zoom; panning never changes the grouping.
    const MERGE_PX = 46;
    const clusters = [];
    visible.forEach((s) => {
      let pt = null;
      try {
        pt = mapInstance.latLngToLayerPoint([s.lat, s.lng]);
      } catch {
        return;
      }
      let host = null;
      for (const c of clusters) {
        if (Math.abs(c.x - pt.x) <= MERGE_PX && Math.abs(c.y - pt.y) <= MERGE_PX) {
          host = c;
          break;
        }
      }
      if (host) {
        host.x = (host.x * host.stops.length + pt.x) / (host.stops.length + 1);
        host.y = (host.y * host.stops.length + pt.y) / (host.stops.length + 1);
        host.stops.push(s);
      } else {
        clusters.push({ x: pt.x, y: pt.y, stops: [s] });
      }
    });

    clusters.forEach((c) => {
      if (c.stops.length === 1) {
        const s = c.stops[0];
        const icon = window.L.divIcon({
          className: 'lb-marker-wrap',
          html: `<div class="lb-pin ${s.kind === 'branch' ? 'branch' : ''}"><div class="lb-pin-inner"></div></div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 36]
        });
        const marker = window.L.marker([s.lat, s.lng], { icon });
        marker.on('click', () => {
          stopAutoTour();
          focusMapStop(s.uid, false);
        });
        mapMarkersLayer.addLayer(marker);
        return;
      }
      const lat = c.stops.reduce((a, s) => a + s.lat, 0) / c.stops.length;
      const lng = c.stops.reduce((a, s) => a + s.lng, 0) / c.stops.length;
      const kinds = new Set(c.stops.map((s) => s.kind));
      const kindCls = kinds.size > 1 ? 'mixed' : c.stops[0].kind === 'branch' ? 'branch' : 'project';
      const icon = window.L.divIcon({
        className: 'lb-marker-wrap',
        html: `<div class="lb-cluster ${kindCls}"><span>${c.stops.length}</span></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      const marker = window.L.marker([lat, lng], { icon });
      marker.on('click', () => {
        stopAutoTour();
        try {
          const b = window.L.latLngBounds(c.stops.map((s) => [s.lat, s.lng]));
          mapInstance.flyToBounds(b.pad(0.5), { duration: 0.8, maxZoom: 15 });
        } catch {}
      });
      mapMarkersLayer.addLayer(marker);
    });
  }

  document.getElementById('mapCardClose')?.addEventListener('click', () => {
    document.getElementById('mapActiveCard')?.classList.add('hidden');
  });

  document.getElementById('mapWorldViewBtn')?.addEventListener('click', () => {
    stopAutoTour();
    document.getElementById('mapActiveCard')?.classList.add('hidden');
    mapInstance?.flyTo([24, 22], 2.5, { duration: 1.5 });
  });

  document.getElementById('mapRegionViewBtn')?.addEventListener('click', () => {
    stopAutoTour();
    mapStopFocused = false;
    document.getElementById('mapActiveCard')?.classList.add('hidden');
    fitAllMapStops(true);
  });

  document.getElementById('mapAutoTourBtn')?.addEventListener('click', () => {
    if (autoTourTimer) {
      stopAutoTour();
      return;
    }
    if (!mapStops.length) return;
    const lbl = document.getElementById('mapAutoTourLabel');
    if (lbl) lbl.textContent = uiStrings[currentLang].map_tour_stop;

    focusMapStop(mapStops[autoTourIdx % mapStops.length].uid, false);
    autoTourIdx = (autoTourIdx + 1) % mapStops.length;

    autoTourTimer = setInterval(() => {
      if (!mapStops.length) return;
      focusMapStop(mapStops[autoTourIdx % mapStops.length].uid, false);
      autoTourIdx = (autoTourIdx + 1) % mapStops.length;
    }, 4200);
  });

  document.querySelectorAll('[data-map-filter]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-map-filter]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeMapFilter = tab.dataset.mapFilter;
      renderMapJourney();
      renderMapMarkers();
      if (mapInstance) { try { mapInstance.invalidateSize(); } catch {} }
      try { const vs = mapStops.filter((s) => activeMapFilter === 'all' || s.kind === activeMapFilter); if (mapInstance && vs.length && window.L) mapInstance.fitBounds(window.L.latLngBounds(vs.map((s) => [s.lat, s.lng])), { padding: [40, 40], maxZoom: 9 }); } catch {}
      refreshLucide();
    });
  });

  // --- Main Render (100% Pure AR vs 100% Pure EN) ---

  // ---- Offers & packages slider (v25.10.3) ----
  let offersTimer = null;
  let offersIndex = 0;
  let offersPaused = false;
  let offersResumeTimer = null;

  function offerIsActive(o) {
    if (!o || o.visible === false) return false;
    const now = Date.now();
    if (o.startDate) {
      const t0 = new Date(String(o.startDate) + 'T00:00:00').getTime();
      if (Number.isFinite(t0) && now < t0) return false;
    }
    if (o.endDate) {
      const t1 = new Date(String(o.endDate) + 'T23:59:59').getTime();
      if (Number.isFinite(t1) && now > t1) return false;
    }
    return true;
  }

  function offerBadgeHtml(o) {
    const n = parseFloat(String((o && o.discount) ?? '').replace(/[^\d.]/g, ''));
    if (!Number.isFinite(n) || n <= 0) return '';
    return `<span class="offer-badge">${currentLang === 'ar' ? `خصم ${n}%` : `${n}% OFF`}</span>`;
  }
  function offerPriceHtml(o) {
    const p = tObj(o && o.price); const old = tObj(o && o.oldPrice);
    if (!p && !old) return '';
    return `<p class="offer-price">${p ? `<strong>${esc(p)}</strong>` : ''}${old ? `<s>${esc(old)}</s>` : ''}</p>`;
  }
  function offerButtonsHtml(o) {
    const dict = uiStrings[currentLang];
    return (Array.isArray(o.buttons) ? o.buttons : [])
      .filter((b) => b && b.enabled !== false && /^(https?:\/\/|\/|#|mailto:|tel:)/i.test(String(b.link || '').trim()))
      .slice(0, 2)
      .map((b) => {
        const link = String(b.link).trim();
        const isWa = b.type === 'whatsapp' || /wa\.me|api\.whatsapp|whatsapp\.com/i.test(link);
        const label = tObj(b.label) || (isWa ? (dict.est_submit || 'واتساب') : (dict.view_details || 'التفاصيل'));
        const ext = /^https?:/i.test(link) ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a class="btn ${isWa ? 'btn-primary' : 'btn-outline-dark'} btn-md offer-btn" href="${esc(link)}"${ext}><i data-lucide="${isWa ? 'message-circle' : 'arrow-left'}" class="lucide-xs"></i><span>${esc(label)}</span></a>`;
      })
      .join('');
  }

  let offersRO = null;
  function syncOffersHeight() {
    const track = document.getElementById('offersTrack');
    if (!track) return;
    const vp = track.parentElement;
    const slides = [...track.children].filter((c) => !c.hidden);
    const cur = slides[offersIndex];
    if (!cur || !vp) return;
    vp.style.height = ''; return; // v25.10.14: equal-height slides, no per-slide sizing
    vp.style.height = cur.offsetHeight ? `${cur.offsetHeight}px` : '';
    if (!offersRO && typeof ResizeObserver !== 'undefined') {
      offersRO = new ResizeObserver(() => {
        const s2 = [...track.children].filter((c) => !c.hidden)[offersIndex];
        if (s2 && s2.offsetHeight) vp.style.height = `${s2.offsetHeight}px`;
      });
    }
    if (offersRO) { offersRO.disconnect(); slides.forEach((s) => offersRO.observe(s)); }
  }

  function goOffer(i, animate = true) {
    const track = document.getElementById('offersTrack');
    const bars = document.getElementById('offersBars');
    const count = track ? [...track.children].filter((c) => !c.hidden).length : 0;
    if (!track || !count) return;
    offersIndex = ((i % count) + count) % count;
    track.style.transition = animate ? '' : 'none';
    track.style.transform = `translateX(${-offersIndex * 100}%)`;
    if (!animate) requestAnimationFrame(() => { track.style.transition = ''; });
    syncOffersHeight();
    if (bars) {
      [...bars.children].forEach((b, idx) => {
        b.classList.toggle('active', idx === offersIndex);
        b.setAttribute('aria-current', idx === offersIndex ? 'true' : 'false');
      });
    }
  }

  function stopOffersAuto() { if (offersTimer) { clearInterval(offersTimer); offersTimer = null; } }

  let offersTouching = false;
  function pauseOffersTemporarily() {
    offersPaused = true;
    clearTimeout(offersResumeTimer);
    offersResumeTimer = setTimeout(() => { offersPaused = false; }, 6000);
  }

  function renderOffers() {
    const sec = document.getElementById('offers');
    const track = document.getElementById('offersTrack');
    const bars = document.getElementById('offersBars');
    if (!sec || !track || !bars) return;
    const list = (Array.isArray(siteData && siteData.offers) ? siteData.offers : []).filter(offerIsActive);
    stopOffersAuto();
    clearTimeout(offersResumeTimer);
    offersPaused = false;
    // Slide 1 is the static "why us" slide in the HTML; latest projects follow, then admin offers.
    const dict = uiStrings[currentLang];
    const sliderCfg = (siteData && siteData.sliderConfig) || {};
    const cfgShowWhy = sliderCfg.showWhy !== false;
    const cfgProjCount = sliderCfg.autoProjects === false ? 0 : Math.max(0, Math.min(6, Number.isFinite(Number(sliderCfg.projectCount)) ? Number(sliderCfg.projectCount) : 3));
    const hubArt = track.querySelector('.offer-hub-art');
    if (hubArt) {
      const shown = list.slice(0, 4);
      if (shown.length) {
        const cells = shown.map((o) => {
          const im = String(o.image || '');
          const src = im ? (/^(https?:)?\/\//.test(im) || im.startsWith('/') ? im : '/' + im) : '';
          return `<span class="hub-cell">${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" />` : ''}${offerBadgeHtml(o)}<span class="hub-cell-t">${esc(tObj(o.title))}</span></span>`;
        }).join('');
        hubArt.innerHTML = `<span class="hub-grid hub-n${shown.length}">${cells}</span>`;
        hubArt.classList.add('has-offers');
      } else {
        hubArt.classList.remove('has-offers');
      }
    }
    const hubWa = track.querySelector('[data-hub-wa]');
    if (hubWa) hubWa.href = `https://wa.me/${(((siteData && siteData.contact) || {}).whatsappNumber || '201065188153').replace(/\D/g, '')}`;
    const whySlide = track.querySelector('.offer-slide-why');
    if (whySlide) whySlide.hidden = !cfgShowWhy;
    const waNumOffers = (((siteData && siteData.contact) || {}).whatsappNumber || '201065188153').replace(/\D/g, '');
    const projSlidesHtml = (Array.isArray(siteData && siteData.projects) ? siteData.projects : [])
      .filter((p) => p && p.visible !== false)
      .slice()
      .sort((a, b) => (Number(b.year) || 0) - (Number(a.year) || 0))
      .slice(0, cfgProjCount)
      .map((p) => {
        const title = esc(tObj(p.title));
        const loc = esc(tObj(p.location));
        const pImg = esc((Array.isArray(p.slides) && p.slides.length && p.slides[0].image) || p.image || '');
        const waLink = `https://wa.me/${waNumOffers}?text=${encodeURIComponent(tObj(p.title))}`;
        return `
        <article class="offer-slide offer-dyn offer-slide-proj" role="group" aria-roledescription="slide">
          <div class="offer-media"><img src="${pImg}" alt="${title}" loading="lazy" decoding="async" /></div>
          <div class="offer-body">
            <span class="offer-kicker"><i data-lucide="building-2" class="lucide-xs"></i>${esc(dict.latest_projects)}</span>
            <h3>${title}</h3>
            ${loc ? `<p class="offer-loc"><i data-lucide="map-pin" class="lucide-xs"></i> ${loc}</p>` : ''}
            <div class="offer-actions">
              <a class="btn btn-primary btn-md offer-btn" href="/project/${encodeURIComponent(p.id)}"><i data-lucide="${currentLang === 'ar' ? 'arrow-left' : 'arrow-right'}" class="lucide-xs"></i><span>${esc(dict.view_project)}</span></a>
              <a class="btn btn-outline-dark btn-md offer-btn" href="${waLink}" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle" class="lucide-xs"></i><span>${esc(dict.est_submit || 'واتساب')}</span></a>
            </div>
          </div>
        </article>`;
      })
      ;
    track.querySelectorAll('.offer-dyn').forEach((n) => n.remove());
    const offerSlidesArr = list
      .map((o) => {
        const title = esc(tObj(o.title));
        const text = esc(tObj(o.text));
        const btns = offerButtonsHtml(o);
        return `
        <article class="offer-slide offer-dyn" role="group" aria-roledescription="slide">
          <a class="offer-media" href="/offer/${encodeURIComponent(o.id)}" aria-label="${title}"><img src="${esc(o.image)}" alt="${title}" loading="lazy" decoding="async" />${offerBadgeHtml(o)}</a>
          <div class="offer-body">
            <h3><a class="offer-title-link" href="/offer/${encodeURIComponent(o.id)}">${title}</a></h3>
            ${offerPriceHtml(o)}
            <p>${text}</p>
            ${btns ? `<div class="offer-actions">${btns}</div>` : ''}
          </div>
        </article>`;
      });
    const mixed = [];
    for (let k = 0; k < Math.max(offerSlidesArr.length, projSlidesHtml.length); k++) {
      if (k < offerSlidesArr.length) mixed.push(offerSlidesArr[k]);
      if (k < projSlidesHtml.length) mixed.push(projSlidesHtml[k]);
    }
    track.insertAdjacentHTML('beforeend', mixed.join(''));
    const total = [...track.children].filter((c) => !c.hidden).length;
    sec.classList.toggle('hidden', total === 0);
    bars.innerHTML = Array.from({ length: total })
      .map((_, i) => `<button type="button" class="offer-bar${i === 0 ? ' active' : ''}" data-offer-i="${i}" aria-label="${currentLang === 'ar' ? 'شريحة' : 'Slide'} ${i + 1}"></button>`)
      .join('');
    bars.classList.toggle('hidden', total < 2);
    goOffer(0, false);
    refreshLucide();

    bars.querySelectorAll('[data-offer-i]').forEach((b) => {
      b.addEventListener('click', () => {
        goOffer(Number(b.dataset.offerI), true);
        pauseOffersTemporarily();
      });
    });

    const slider = document.getElementById('offersSlider');
    if (slider && !slider.dataset.offersWired) {
      slider.dataset.offersWired = '1';
      slider.addEventListener('mouseenter', (e) => { if (!offersTouching) offersPaused = true; });
      slider.addEventListener('mouseleave', () => { if (!offersTouching && !dragging) pauseOffersTemporarily(); });
      let startX = null, startY = null, dragging = false, moved = false, lockedH = false, dragT0 = 0;
      const trackEl = document.getElementById('offersTrack');
      const endDrag = (e) => {
        offersTouching = false;
        if (!dragging) return;
        const dx = (e && e.clientX !== undefined && startX !== null) ? e.clientX - startX : 0;
        dragging = false;
        const wasH = lockedH;
        startX = null; startY = null; lockedH = false;
        trackEl.style.transition = '';
        const dt = Math.max(1, Date.now() - dragT0);
        const fast = Math.abs(dx) / dt > 0.4;
        if (wasH && (Math.abs(dx) > 45 || (fast && Math.abs(dx) > 18))) goOffer(offersIndex + (dx > 0 ? -1 : 1), true);
        else goOffer(offersIndex, true);
        pauseOffersTemporarily();
      };
      slider.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        startX = e.clientX; startY = e.clientY; dragging = true; moved = false; lockedH = false; dragT0 = Date.now();
        offersTouching = true;
        trackEl.style.transition = 'none'; trackEl.style.transform = `translateX(${-offersIndex * 100}%)`;
        offersPaused = true;
        clearTimeout(offersResumeTimer);
      });
      slider.addEventListener('pointermove', (e) => {
        if (!dragging || startX === null) return;
        const dx = e.clientX - startX, dy = e.clientY - startY;
        if (!lockedH && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          lockedH = true;
          try { slider.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (lockedH) {
          moved = true;
          const w = slider.clientWidth || 1;
          trackEl.style.transition = 'none';
          trackEl.style.transform = `translateX(calc(${-offersIndex * 100}% + ${dx}px))`;
          const maxI = [...trackEl.children].filter((c) => !c.hidden).length - 1;
          void w; void maxI;
        }
      });
      slider.addEventListener('pointerup', endDrag);
      slider.addEventListener('pointercancel', endDrag);
      slider.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      slider.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          goOffer(offersIndex + (e.key === 'ArrowRight' ? 1 : -1), true);
          pauseOffersTemporarily();
        }
      });
    }

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (total > 1 && !reduce) {
      offersTimer = setInterval(() => {
        if (!offersPaused && !offersTouching && document.visibilityState === 'visible') goOffer(offersIndex + 1, true);
      }, 5000);
    }
  }

  function renderAll() {
    const dict = uiStrings[currentLang];
    const html = document.documentElement;
    html.lang = currentLang;
    html.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    const langBtn = document.getElementById('langToggle');
    if (langBtn) {
      const otherLang = currentLang === 'ar' ? 'English' : 'العربية';
      langBtn.setAttribute('aria-label', otherLang);
      langBtn.setAttribute('title', otherLang);
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.dataset.i18nTitle;
      if (dict[key] !== undefined) el.setAttribute('title', dict[key]);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const key = el.dataset.i18nPh;
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });

    if (!siteData) {
      refreshLucide();
      return;
    }

    const {
      settings = {},
      journeySteps = [],
      contact = {},
      hero = {},
      founder = {},
      sectors = [],
      services = [],
      projects = [],
      gallery = [],
      branches = [],
      offers = []
    } = siteData;

    // 1. Branding, Colors, Logo & Favicon
    if (settings.primaryColor) document.documentElement.style.setProperty('--crimson', settings.primaryColor);
    if (settings.secondaryColor) document.documentElement.style.setProperty('--slate', settings.secondaryColor);
    if (settings.accentColor) document.documentElement.style.setProperty('--accent', settings.accentColor);

    if (settings.logoUrl) {
      document.getElementById('headerLogoImg')?.setAttribute('src', settings.logoUrl);
      document.getElementById('footerLogoImg')?.setAttribute('src', settings.logoUrl);
    }
    const favUrl = settings.faviconUrl || settings.logoUrl;
    if (favUrl) document.getElementById('siteFavicon')?.setAttribute('href', favUrl);

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    // Pure AR brand title ("لايف بيلدنج") vs Pure EN brand title ("LIFE BUILDING")
    const brandTitleWrap = document.getElementById('brandTitleWrap');
    if (brandTitleWrap) brandTitleWrap.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');

    const part1 = settings.brandPart1
      ? tObj(settings.brandPart1, 'لايف', 'LIFE')
      : currentLang === 'ar'
      ? 'لايف'
      : settings.brandLifeText || 'LIFE';
    const part2 = settings.brandPart2
      ? tObj(settings.brandPart2, 'بيلدنج', 'BUILDING')
      : currentLang === 'ar'
      ? 'بيلدنج'
      : settings.brandBuildingText || 'BUILDING';
    const fullBrand = settings.brandName
      ? tObj(settings.brandName, 'لايف بيلدنج', 'LIFE BUILDING')
      : `${part1} ${part2}`;

    setTxt('brandLifeSpan', 'LIFE');
    setTxt('brandBuildingSpan', 'BUILDING');
    setTxt('brandSubSpan', tObj({ ar: 'استشارات هندسية', en: 'Engineering Consulting' }));
    setTxt('topbarHqText', tObj(settings.topbarHq, 'المقر الرئيسي: العاشر من رمضان', 'HQ: 10th of Ramadan City'));
    setTxt('sinceBadgeText', tObj(settings.sinceBadge, 'منذ 2012', 'Since 2012'));
    setTxt('footerBrandName', fullBrand);
    setTxt('footerCopyBrand', fullBrand);
    setTxt('footerTaglineText', tObj(settings.footerTagline));

    if (settings.seoTitle) document.title = tObj(settings.seoTitle);
    const metaDesc = document.getElementById('pageMetaDesc');
    if (metaDesc && settings.seoDescription) metaDesc.setAttribute('content', tObj(settings.seoDescription));

    // Toggle file attachment dropzones if controlled by Admin
    const attachOn = settings.enableAttachments !== false;
    document.getElementById('estAttachWrap')?.classList.toggle('hidden', !attachOn);
    document.getElementById('contactAttachWrap')?.classList.toggle('hidden', !attachOn);

    // 2. Journey Steps Bar
    const journeyGrid = document.getElementById('journeyStepsGrid');
    if (journeyGrid) {
      journeyGrid.innerHTML = journeySteps
        .map(
          (js) => `
          <a href="${esc(safeHref(js.target || '#projects'))}" class="journey-step-card">
            <span class="journey-step-icon"><i data-lucide="${esc(js.icon || 'compass')}" class="lucide-md"></i></span>
            <div class="journey-step-text">
              <strong>${esc(tObj(js.title))}</strong>
              <small>${esc(tObj(js.sub))}</small>
            </div>
          </a>`
        )
        .join('');
    }

    // 3. Contact Topbar + Dynamic Channels + Icon-Only Socials
    const p1 = contact.primaryPhone || '01065188153';
    const land = contact.landline || '0554370440';
    const email = contact.email || 'lifebuilding@consultant.com';
    const wa = (contact.whatsappNumber || '201065188153').replace(/[^\d]/g, '');

    document.getElementById('topbarPhoneLink')?.setAttribute('href', `tel:${p1}`);
    setTxt('topbarPhoneText', p1);
    document.getElementById('topbarLandlineLink')?.setAttribute('href', `tel:${land}`);
    setTxt('topbarLandlineText', land);
    document.getElementById('topbarEmailBtn')?.setAttribute('data-copy', email);
    setTxt('topbarEmailText', email);

    setTxt('contactSectionTitle', tObj(contact.sectionTitle, 'هل لديك مشروع أو مخطط هندسي؟', 'Have a Project or Blueprint to Discuss?'));
    setTxt('contactSectionDesc', tObj(contact.sectionDesc, 'أرسل تفاصيلك أو أرفق ملفاتك مباشرة وسيتواصل معك فريقنا الهندسي.', 'Send your inquiry or attach project files directly for immediate engineering review.'));

    const channels = Array.isArray(contact.channels) && contact.channels.length
      ? contact.channels
      : [
          { id: 'c1', icon: 'smartphone', label: { ar: 'الجوال والواتساب', en: 'Mobile & WhatsApp' }, value: p1, href: `tel:${p1}` },
          { id: 'c2', icon: 'phone', label: { ar: 'الهاتف الأرضي', en: 'Landline' }, value: land, href: `tel:${land}` },
          { id: 'c3', icon: 'mail', label: { ar: 'البريد الرسمي', en: 'Official Email' }, value: email, href: '#contactForm', copyValue: email }
        ];

    const channelsEl = document.getElementById('contactChannelsList');
    if (channelsEl) {
      const toWaNumber = (raw) => {
        const digits = String(raw || '').replace(/[^\d]/g, '');
        if (!digits) return '';
        if (digits.startsWith('01') && digits.length === 11) return `2${digits}`;
        if (digits.startsWith('201')) return digits;
        return '';
      };

      const LB_WA_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`;
      const LB_PHONE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.63 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.83.3 1.7.51 2.6.63A2 2 0 0 1 22 16.92z"/></svg>`;
      const phoneRows = [];
      const othersHtml = channels
        .map((ch) => {
          const valStr = String(ch.value || '').trim();
          const isPhoneChannel = (ch.href && ch.href.startsWith('tel:')) || ch.icon === 'smartphone' || ch.icon === 'phone' || ch.icon === 'phone-call';
          const parts = isPhoneChannel ? valStr.split(/\s*[/،,|]\s*/).filter(Boolean) : [];

          if (isPhoneChannel && parts.length > 0) {
            const numberPills = parts
              .map((num) => {
                const cleanTel = num.replace(/[^\d+]/g, '');
                const waNum = toWaNumber(cleanTel);
                return `
                  <div class="contact-num-pill">
                    ${
                      waNum
                        ? `<a href="https://wa.me/${esc(waNum)}" target="_blank" rel="noopener noreferrer" class="lb-ico" title="${currentLang === 'ar' ? 'محادثة واتساب' : 'WhatsApp Chat'}" aria-label="WhatsApp ${esc(num)}">${LB_WA_SVG}</a>`
                        : `<a href="tel:${esc(cleanTel)}" class="lb-ico" title="${currentLang === 'ar' ? 'اتصال مباشر' : 'Direct Call'}" aria-label="${currentLang === 'ar' ? 'اتصال' : 'Call'} ${esc(num)}">${LB_PHONE_SVG}</a>`
                    }
                    <a href="tel:${esc(cleanTel)}" class="lb-num" dir="ltr" title="${currentLang === 'ar' ? 'اتصال مباشر' : 'Direct Call'}">${esc(lbIntl(num))}</a>
                  </div>`;
              })
              .join('');

            phoneRows.push(numberPills);
            return '';
          }

          return `
            <div class="contact-item contact-item-split">
              <a href="${esc(safeHref(ch.href))}" class="contact-email-link">
                <span class="contact-icon-box"><i data-lucide="${esc(ch.icon || 'mail')}" class="lucide-md"></i></span>
                <div>
                  <small>${esc(tObj(ch.label))}</small>
                  <strong dir="ltr">${esc(valStr)}</strong>
                </div>
              </a>
            </div>`;
        })
        .join('');
      const phoneCard = phoneRows.length
        ? `<div class="contact-item contact-item-phones"><div class="contact-item-head"><span class="contact-icon-box"><i data-lucide="phone" class="lucide-md"></i></span><div class="contact-item-meta"><small>${currentLang === 'ar' ? 'أرقام التواصل' : 'Phone numbers'}</small><div class="contact-nums-row">${phoneRows.join('')}</div></div></div></div>`
        : '';
      channelsEl.innerHTML = phoneCard + othersHtml;

    }

    // Dynamic Icon-Only Social Buttons (Clean Lucide icons, zero text clutter!)
    const socials = Array.isArray(contact.socials) && contact.socials.length
      ? contact.socials
      : [
          { id: 's1', icon: 'facebook', label: { ar: 'فيسبوك', en: 'Facebook' }, url: contact.facebookUrl || 'https://www.facebook.com/lifebuilding6/' },
          { id: 's2', icon: 'instagram', label: { ar: 'إنستجرام', en: 'Instagram' }, url: contact.instagramUrl || 'https://www.instagram.com/lifebuilding2012/' }
        ];

    const socialBar = document.getElementById('socialIconsBar');
    const WA_GLYPH = `<svg class="lucide-md wa-glyph" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`;
    if (socialBar) {
      socialBar.innerHTML = socials
        .map((s) => {
          const href = safeHref(s.url);
          const isExternal = href.startsWith('http');
          const lbl = tObj(s.label, 'تواصل', 'Social');
          const isWa = /wa\.me|whatsapp/i.test(href) || s.icon === 'whatsapp';
          const iconHtml = isWa ? WA_GLYPH : `<i data-lucide="${esc(s.icon || 'globe')}" class="lucide-md"></i>`;
          return `
            <a href="${esc(href)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''} class="lb-ico" title="${esc(lbl)}" aria-label="${esc(lbl)}">
              ${iconHtml}
            </a>`;
        })
        .join('');
    }

    // 4. Hero
    if (hero.backgroundImage) {
      const hb = document.getElementById('heroBgImg');
      if (hb) { hb.removeAttribute('srcset'); hb.setAttribute('src', hero.backgroundImage); }
    }
    setTxt('heroEyebrowText', tObj(hero.eyebrow));
    const heroTitleHeading = document.getElementById('heroTitleHeading');
    if (heroTitleHeading) {
      heroTitleHeading.innerHTML = `${esc(tObj(hero.titleLine1))}<br />${esc(tObj(hero.titlePrefix))} <span class="text-accent">${esc(tObj(hero.titleHighlight))}</span>`;
    }
    setTxt('heroDescText', tObj(hero.description));
    setTxt('heroCtaPrimary', tObj(hero.ctaPrimary));
    setTxt('heroCtaSecondary', tObj(hero.ctaSecondary));

    const heroStatsGrid = document.getElementById('heroStatsGrid');
    if (heroStatsGrid && Array.isArray(hero.stats)) {
      const derived = {
        st1: String(new Date().getFullYear() - 2012),
        st2: Array.isArray(siteData?.branches) && siteData.branches.length ? String(siteData.branches.filter((b) => b && b.visible !== false).length) : '',
        st3: Array.isArray(siteData?.services) && siteData.services.length ? String(siteData.services.length) : '',
        st4: Array.isArray(siteData?.sectors) && siteData.sectors.length ? String(siteData.sectors.length) : ''
      };
      hero.stats.forEach((st) => { if (derived[st.id]) st.num = (String(st.num).startsWith('+') ? '+' : '') + derived[st.id]; });
      heroStatsGrid.innerHTML = hero.stats
        .map(
          (st) => `
          <div class="stat-card">
            <strong class="stat-num" dir="ltr" data-target="${esc(st.num)}">${esc(st.num)}</strong>
            <span class="stat-label">${esc(tObj(st.label))}</span>
          </div>`
        )
        .join('');
      animateStatNumbers();
    }

    // 5. Founder (Pure AR vs Pure EN!)
    if (founder.image) document.getElementById('founderImg')?.setAttribute('src', founder.image);
    setTxt('founderBadgeRole', tObj(founder.badgeRole));
    const founderName = founder.cardName
      ? tObj(founder.cardName, 'م. محمد ج. شلبي', 'ENG. MOHAMED G. SHALABY')
      : currentLang === 'ar'
      ? 'م. محمد ج. شلبي'
      : founder.nameEn || 'ENG. MOHAMED G. SHALABY';
    setTxt('founderCardName', founderName);
    document.getElementById('founderImg')?.setAttribute('alt', founderName);
    setTxt('founderBadgeSub', tObj(founder.badgeSub));
    setTxt('founderTagText', tObj(founder.tag));
    setTxt('founderTitleText', tObj(founder.title));
    setTxt('founderQuoteText', tObj(founder.quote));
    setTxt('founderP1Text', tObj(founder.paragraph1));
    setTxt('founderP2Text', tObj(founder.paragraph2));
    setTxt('founderSigName', tObj(founder.signatureName));
    setTxt('founderSigRole', tObj(founder.signatureRole));

    // 6. Sectors (Compact clean cards)
    const sectorsGrid = document.getElementById('sectorsGrid');
    if (sectorsGrid) {
      sectorsGrid.innerHTML = sectors
        .map(
          (sec) => `
          <article class="sector-card reveal-up topic-card" data-topic="sector" data-topic-id="${esc(sec.id)}" role="button" tabindex="0">
            <div class="card-lucide-box"><i data-lucide="${esc(sec.icon || 'building-2')}" class="lucide-sm"></i></div>
            <div>
              <h3>${esc(tObj(sec.title))}</h3>
              <p>${esc(tObj(sec.desc))}</p>
            </div>
          </article>`
        )
        .join('');
    }

    const estSector = document.getElementById('estSector');
    if (estSector) {
      const prev = estSector.value;
      estSector.innerHTML = sectors.map((sec) => `<option value="${esc(sec.id)}">${esc(tObj(sec.title))}</option>`).join('');
      if (prev && [...estSector.options].some((o) => o.value === prev)) estSector.value = prev;
    }

    // 7. Services
    setTxt('srvFilterAllBtn', currentLang === 'ar' ? `الكل (${services.length})` : `All (${services.length})`);
    const servicesGrid = document.getElementById('servicesGrid');
    if (servicesGrid) {
      // 12 services grouped in 3 calm clusters, 2 cards each; the full list lives in the "All services" sheet
      servicesGrid.innerHTML = ['design', 'build', 'manage']
        .map((k) => {
          const items = services.filter((x) => srvCluster(x) === k);
          if (!items.length) return '';
          return `<div class="srv-cluster reveal-up" data-cluster="${k}">
            <h3 class="srv-cluster-title"><span>${esc(dict['srv_cl_' + k] || '')}</span><small>${items.length}</small></h3>
            <div class="srv-cluster-grid">
              ${items.map((srv) => `
              <div class="service-card topic-card" data-category="${esc(srv.category)}" data-topic="service" data-topic-id="${esc(srv.id)}" role="button" tabindex="0">
                <div class="card-head-row">
                  <div class="card-lucide-box"><i data-lucide="${esc(srv.icon || 'compass')}" class="lucide-md"></i></div>
                </div>
                <h4>${esc(tObj(srv.title))}</h4>
                <p>${esc(tObj(srv.desc))}</p>
              </div>`).join('')}
            </div>
          </div>`;
        })
        .join('');
    }

    // FAQPage + LocalBusiness structured data, kept in sync with the visible content and language
    try {
      document.querySelectorAll('script[data-lb-seo]').forEach((x) => x.remove());
      const mkLd = (o) => { const sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.setAttribute('data-lb-seo', '1'); sc.textContent = JSON.stringify(o); document.head.appendChild(sc); };
      mkLd({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [1, 2, 3, 4].map((n) => ({ '@type': 'Question', name: dict['faq_q' + n], acceptedAnswer: { '@type': 'Answer', text: dict['faq_a' + n] } })) });
      (siteData?.branches || []).forEach((b) => {
        mkLd({
          '@context': 'https://schema.org', '@type': 'LocalBusiness',
          name: 'Life Building | لايف بيلدنج — ' + tObj(b.badge || b.city),
          url: location.origin + '/', image: location.origin + '/assets/images/og-preview.jpg',
          telephone: b.phone || (siteData.contact && siteData.contact.primaryPhone) || '',
          address: { '@type': 'PostalAddress', streetAddress: tObj(b.address), addressLocality: tObj(b.city), addressCountry: 'EG' },
          ...(Number.isFinite(Number(b.lat)) && Number.isFinite(Number(b.lng)) ? { geo: { '@type': 'GeoCoordinates', latitude: Number(b.lat), longitude: Number(b.lng) } } : {})
        });
      });
    } catch {}

    const estService = document.getElementById('estService');
    if (estService) {
      const prev = estService.value;
      estService.innerHTML = services.map((srv) => `<option value="${esc(srv.id)}">${esc(tObj(srv.title))}</option>`).join('');
      if (prev && [...estService.options].some((o) => o.value === prev)) estService.value = prev;
    }

    // Helper: normalize project slides (up to 8 photos with individual AR/EN captions)
    const getProjectSlides = (proj) => {
      if (Array.isArray(proj.slides) && proj.slides.length) {
        return proj.slides
          .filter((sl) => sl && sl.image)
          .slice(0, 8)
          .map((sl) => ({
            image: sl.image,
            caption: sl.caption || proj.summary || { ar: '', en: '' }
          }));
      }
      return [{ image: proj.image || 'assets/images/hero-architecture.jpg', caption: proj.summary || { ar: '', en: '' } }];
    };

    // Clear previous slideshow intervals before re-rendering
    projectSlideTimers.forEach((t) => clearInterval(t));
    projectSlideTimers = [];

    // 8. Projects (Dynamic Multi-Photo Animated Cards — up to 8 images per project)
    const projectsGrid = document.getElementById('projectsGrid');
    if (projectsGrid) {
      projectsGrid.innerHTML = projects
        .map((proj) => {
          const cKey = String((proj.country && (proj.country.en || proj.country.ar)) || 'egypt').trim().toLowerCase();
          const hidden =
            (activeProjectFilter !== 'all' && proj.category !== activeProjectFilter) ||
            (activeCountryFilter !== 'all' && cKey !== activeCountryFilter)
              ? ' hidden'
              : '';
          const hasCoords = Number.isFinite(Number(proj.lat)) && Number.isFinite(Number(proj.lng)) && settings.enableMapJourney !== false;
          const slides = getProjectSlides(proj);
          const firstCaption = tObj(slides[0]?.caption, '');
          return `
            <article class="project-card reveal-up${hidden}" data-proj-cat="${esc(proj.category)}" data-proj-country="${esc(cKey)}" data-proj-id="${esc(proj.id)}">
              <div class="project-img-wrap">
                ${slides
                  .map(
                    (sl, sIdx) =>
                      `<img src="${esc(sl.image)}" alt="${esc(tObj(sl.caption) || tObj(proj.title))}" class="project-slide-img${sIdx === 0 ? ' active' : ''}" data-slide-idx="${sIdx}" data-caption="${esc(tObj(sl.caption, ''))}" loading="lazy" decoding="async" />`
                  )
                  .join('')}
                <span class="project-badge">${esc(tObj(proj.badge))}</span>
                <a class="project-open" href="/project/${encodeURIComponent(proj.id)}" aria-label="${esc(tObj(proj.title))}"></a>
              </div>
              <div class="project-body">
                <span class="project-loc"><i data-lucide="map-pin" class="lucide-xs"></i> ${esc(tObj(proj.location))}</span>
                <h3><a class="project-title-link" href="/project/${encodeURIComponent(proj.id)}">${esc(tObj(proj.title))}</a></h3>
                ${firstCaption ? `<div class="project-slide-caption">${esc(firstCaption)}</div>` : ''}
                ${
                  slides.length > 1
                    ? `<div class="project-slide-dots">
                        ${slides
                          .map(
                            (_, dIdx) =>
                              `<button type="button" class="project-slide-dot${dIdx === 0 ? ' active' : ''}" data-dot-idx="${dIdx}" aria-label="Slide ${dIdx + 1}"></button>`
                          )
                          .join('')}
                      </div>`
                    : ''
                }
                <div class="project-hover-reveal">
                  <p>${esc(tObj(proj.summary))}</p>
                  <div class="project-card-actions">
                    <button type="button" class="btn btn-primary btn-sm project-detail-btn" data-project-id="${esc(proj.id)}">
                      <span>${esc(dict.view_details)}</span>
                      <i data-lucide="${currentLang === 'ar' ? 'arrow-left' : 'arrow-right'}" class="lucide-xs"></i>
                    </button>
                    ${
                      hasCoords
                        ? `<button type="button" class="btn-fly-map" data-fly-uid="proj_${esc(proj.id)}">
                            <i data-lucide="navigation" class="lucide-xs"></i>
                            <span>${esc(dict.fly_on_map)}</span>
                          </button>`
                        : ''
                    }
                  </div>
                </div>
              </div>
            </article>`;
        })
        .join('');

      const countryWrap = document.getElementById('projectsCountryFilter');
      if (countryWrap) {
        const seen = new Map();
        projects.forEach((p) => {
          const c = p.country && (p.country.en || p.country.ar) ? p.country : { ar: 'مصر', en: 'Egypt' };
          const key = String(c.en || c.ar).trim().toLowerCase();
          if (key && !seen.has(key)) seen.set(key, c);
        });
        if (seen.size > 1) {
          countryWrap.classList.remove('hidden');
          countryWrap.innerHTML = [
            `<button class="filter-pill${activeCountryFilter === 'all' ? ' active' : ''}" data-country-filter="all">${esc(dict.proj_country_all || 'الكل')}</button>`
          ]
            .concat(
              [...seen.entries()].map(
                ([key, c]) =>
                  `<button class="filter-pill${activeCountryFilter === key ? ' active' : ''}" data-country-filter="${esc(key)}">${esc(tObj(c))}</button>`
              )
            )
            .join('');
          countryWrap.querySelectorAll('[data-country-filter]').forEach((pill) => {
            pill.addEventListener('click', () => {
              activeCountryFilter = pill.dataset.countryFilter;
              countryWrap.querySelectorAll('.filter-pill').forEach((p2) => p2.classList.toggle('active', p2 === pill));
              applyProjectFilters();
            });
          });
        } else {
          countryWrap.classList.add('hidden');
          countryWrap.innerHTML = '';
          activeCountryFilter = 'all';
        }
      }

      projectsGrid.querySelectorAll('.project-card').forEach((card, cardIdx) => {
        const imgs = [...card.querySelectorAll('.project-slide-img')];
        const dots = [...card.querySelectorAll('.project-slide-dot')];
        const capEl = card.querySelector('.project-slide-caption');
        const numEl = card.querySelector('.slide-num-now');
        let idx = 0;
        let paused = false;

        const goToSlide = (nextIdx) => {
          if (imgs.length <= 1) return;
          idx = (nextIdx + imgs.length) % imgs.length;
          imgs.forEach((im, i) => im.classList.toggle('active', i === idx));
          dots.forEach((d, i) => d.classList.toggle('active', i === idx));
          if (numEl) numEl.textContent = String(idx + 1);
          if (capEl) {
            const nextCap = imgs[idx]?.dataset.caption || '';
            capEl.classList.add('fading');
            setTimeout(() => {
              capEl.textContent = nextCap;
              capEl.classList.remove('fading');
            }, 180);
          }
        };

        dots.forEach((dot) => {
          dot.addEventListener('click', (e) => {
            e.stopPropagation();
            goToSlide(Number(dot.dataset.dotIdx));
          });
        });

        card.addEventListener('mouseenter', () => { paused = true; });
        card.addEventListener('mouseleave', () => { clearTimeout(card._rt); card._rt = setTimeout(() => { paused = false; }, 1500); });

        // Smooth Touch Swipe (Left/Right) to switch project photos manually on mobile
        let touchStartX = 0;
        let touchStartY = 0;
        card.addEventListener(
          'touchstart',
          (e) => {
            if (!e.touches?.[0]) return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            paused = true; clearTimeout(card._rt);
          },
          { passive: true }
        );
        card.addEventListener(
          'touchend',
          (e) => {
            clearTimeout(card._rt); card._rt = setTimeout(() => { paused = false; }, 6000);
            if (!e.changedTouches?.[0] || imgs.length <= 1) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
              const dir = currentLang === 'ar' ? (dx > 0 ? 1 : -1) : (dx < 0 ? 1 : -1);
              goToSlide(idx + dir);
            }
          },
          { passive: true }
        );

        card.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          card.classList.toggle('touched');
        });

        if (imgs.length > 1 && settings.enableAnimations !== false) {
          const timer = setInterval(() => {
            if (!paused && document.visibilityState === 'visible') {
              goToSlide(idx + 1);
            }
          }, 4200 + (cardIdx % 3) * 700);
          projectSlideTimers.push(timer);
        }
      });

      projectsGrid.querySelectorAll('.project-detail-btn').forEach((btn) => {
        btn.addEventListener('click', () => { window.location.href = '/project/' + encodeURIComponent(btn.dataset.projectId); });
      });
      projectsGrid.querySelectorAll('[data-fly-uid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoTour();
          focusMapStop(btn.dataset.flyUid, true);
        });
      });
    }

    if (!window.__topicHashDone) { window.__topicHashDone = true; setTimeout(openTopicFromHash, 300); }

    // 9. Gallery
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
      galleryGrid.innerHTML = gallery
        .map(
          (item) => `
          <figure class="gallery-item reveal-up" data-lightbox-src="${esc(item.image)}" data-lightbox-cap="${esc(tObj(item.caption))}">
            <img src="${esc(item.image)}" alt="${esc(tObj(item.caption))}" loading="lazy" />
            <figcaption>
              <span class="gal-step">${esc(tObj(item.step))}</span>
              <p>${esc(tObj(item.caption))}</p>
            </figcaption>
          </figure>`
        )
        .join('');

      galleryGrid.querySelectorAll('.gallery-item').forEach((fig) => {
        fig.addEventListener('click', () => openLightbox(fig.dataset.lightboxSrc, fig.dataset.lightboxCap));
      });
    }

    // 10. Branches
    const branchesGrid = document.getElementById('branchesGrid');
    if (branchesGrid) {
      branchesGrid.innerHTML = branches
        .map((br) => {
          const hasCoords = Number.isFinite(Number(br.lat)) && Number.isFinite(Number(br.lng)) && settings.enableMapJourney !== false;
          return `
          <div class="branch-card reveal-up${''}">
            <span class="branch-badge">${esc(tObj(br.badge))}</span>
            <h4>${esc(tObj(br.city))}</h4>
            <p class="branch-addr">${esc(tObj(br.address))}</p>
            <div class="branch-foot">
              <div class="branch-icons">
                ${branchPhoneParts(br.phone).ico}
              ${
                hasCoords
                  ? `<a class="branch-dir icon-only-btn" href="https://www.google.com/maps/dir/?api=1&destination=${Number(br.lat)},${Number(br.lng)}" target="_blank" rel="noopener noreferrer" aria-label="${(currentLang === 'ar' ? 'اتجاهات' : 'Directions')}" title="${(currentLang === 'ar' ? 'اتجاهات' : 'Directions')}"><i data-lucide="navigation" class="lucide-sm"></i></a><button type="button" class="branch-map-jump icon-only-btn" data-fly-uid="br_${esc(br.id)}" aria-label="${esc(dict.fly_on_map)}" title="${esc(dict.fly_on_map)}">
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

      branchesGrid.querySelectorAll('[data-fly-uid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          stopAutoTour();
          focusMapStop(btn.dataset.flyUid, true);
        });
      });
    }

    const estBranch = document.getElementById('estBranch');
    if (estBranch) {
      const prev = estBranch.value;
      estBranch.innerHTML = branches.map((br) => `<option value="${esc(br.id)}">${esc(tObj(br.city))}</option>`).join('');
      if (prev && [...estBranch.options].some((o) => o.value === prev)) estBranch.value = prev;
    }

    renderMapJourney();
    renderOffers();
    updateEstimatorSummary();
    refreshLucide();
    initScrollAnimations();
  }

  document.getElementById('langToggle')?.addEventListener('click', () => {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    try {
      localStorage.setItem('lb_lang', currentLang);
    } catch {}
    renderAll();
  });

  document.getElementById('servicesAllBtn')?.addEventListener('click', () => openServicesSheet());

  function applyProjectFilters() {
    document.querySelectorAll('.project-card').forEach((card) => {
      const okCat = activeProjectFilter === 'all' || card.dataset.projCat === activeProjectFilter;
      const okCountry = activeCountryFilter === 'all' || card.dataset.projCountry === activeCountryFilter;
      card.classList.toggle('hidden', !(okCat && okCountry));
    });
  }

  const projectPills = document.querySelectorAll('[data-project-filter]');
  projectPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      projectPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      activeProjectFilter = pill.dataset.projectFilter;
      applyProjectFilters();
    });
  });

  // Modals
  const modal = document.getElementById('projectModal');
  const modalClose = document.getElementById('modalClose');
  const modalImg = document.getElementById('modalImg');
  let modalLastFocus = null;
  let lightboxLastFocus = null;
  const modalTag = document.getElementById('modalTag');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalSpecs = document.getElementById('modalSpecs');
  const modalWhatsapp = document.getElementById('modalWhatsapp');
  const modalEmail = document.getElementById('modalEmail');

  const modalPrevBtn = document.getElementById('modalPrevBtn');
  const modalNextBtn = document.getElementById('modalNextBtn');
  const modalSlideCounter = document.getElementById('modalSlideCounter');
  const modalSlideCaption = document.getElementById('modalSlideCaption');
  const modalThumbs = document.getElementById('modalThumbs');

  function renderModalSlide(idx) {
    if (!modalSlides.length) return;
    modalSlideIdx = (idx + modalSlides.length) % modalSlides.length;
    const cur = modalSlides[modalSlideIdx];
    modalImg.src = cur.image;
    modalImg.alt = cur.captionText || modalTitle.textContent || '';
    if (modalSlideCounter) modalSlideCounter.textContent = `${modalSlideIdx + 1} / ${modalSlides.length}`;
    if (modalSlideCaption) {
      modalSlideCaption.textContent = cur.captionText || '';
      modalSlideCaption.classList.toggle('hidden', !cur.captionText);
    }
    if (modalThumbs) {
      modalThumbs.querySelectorAll('.modal-thumb').forEach((th, i) => {
        th.classList.toggle('active', i === modalSlideIdx);
      });
    }
  }

  modalPrevBtn?.addEventListener('click', () => renderModalSlide(modalSlideIdx - 1));
  modalNextBtn?.addEventListener('click', () => renderModalSlide(modalSlideIdx + 1));

  // ---- Sector / service sheet: what it is -> related projects -> project page -> contact ----
  const topicCatMap = { residential: 'sec1', commercial: 'sec4' };
  function projectsForTopic(kind, id) {
    const key = kind === 'sector' ? 'sectorIds' : 'serviceIds';
    return (siteData?.projects || []).filter((p) => (Array.isArray(p[key]) ? p[key].includes(id) : kind === 'sector' && topicCatMap[p.category] === id));
  }
  function closeTopicSheet(keepHash) {
    const el = document.getElementById('topicSheet');
    if (!el) return;
    el.classList.remove('open');
    document.body.classList.remove('topic-open');
    const back = el._back; el.remove();
    if (!keepHash && /^#(sector|service)=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (back && document.contains(back)) back.focus();
  }
  function srvCluster(srv) {
    const t = String(((srv.title && srv.title.ar) || '') + ' ' + ((srv.title && srv.title.en) || '')).toLowerCase();
    if (/تصميم|استشارات|استشارة|مساحة|لاندسكيب|design|consult|survey|landscape/.test(t)) return 'design';
    if (/إدارة|ادارة|حصر|تراخيص|مصالحات|manage|quantit|licens|reconcil/.test(t)) return 'manage';
    return 'build';
  }

  function openServicesSheet() {
    const ar = currentLang === 'ar';
    const dict = uiStrings[currentLang];
    closeTopicSheet(true);
    const el = document.createElement('div');
    el.id = 'topicSheet'; el.className = 'topic-sheet';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', dict.services_all);
    el.innerHTML = `<div class="topic-backdrop" data-topic-close></div>
      <div class="topic-panel" dir="${ar ? 'rtl' : 'ltr'}">
        <button type="button" class="topic-x" data-topic-close aria-label="${ar ? 'إغلاق' : 'Close'}"><i data-lucide="x" class="lucide-sm"></i></button>
        <div class="topic-head"><div class="card-lucide-box"><i data-lucide="layout-grid" class="lucide-md"></i></div>
          <div><small>${esc(dict.services_title || '')}</small><h3>${esc(dict.services_all)}</h3></div></div>
        ${['design', 'build', 'manage'].map((k) => {
          const items = (siteData?.services || []).filter((x) => srvCluster(x) === k);
          if (!items.length) return '';
          return `<h4 class="topic-sub">${esc(dict['srv_cl_' + k])}</h4>
          <div class="topic-chips">${items.map((x) => `<button type="button" class="topic-chip" data-topic="service" data-topic-id="${esc(x.id)}">${esc(tObj(x.title))}</button>`).join('')}</div>`;
        }).join('')}
      </div>`;
    document.body.appendChild(el);
    document.body.classList.add('topic-open');
    refreshLucide();
    requestAnimationFrame(() => el.classList.add('open'));
    el.querySelector('.topic-x').focus();
  }

  function openTopicSheet(kind, id, opener) {
    const list = kind === 'sector' ? siteData?.sectors : siteData?.services;
    const item = (list || []).find((x) => x.id === id);
    if (!item) return;
    const ar = currentLang === 'ar';
    const L = ar
      ? { projects: 'مشروعاتنا في هذا المجال', none: 'لا توجد مشروعات منشورة هنا بعد. تواصل معنا لنفهم طلبك.', more: 'تفاصيل أكثر', ask: 'اسأل عن ده', wa: 'واتساب', close: 'إغلاق', other: kind === 'sector' ? 'قطاعات أخرى' : 'خدمات أخرى', sector: 'قطاع', service: 'خدمة', ask_msg: 'السلام عليكم لايف بيلدنج، أود الاستفسار عن: ' }
      : { projects: 'Our projects in this area', none: 'No published projects here yet. Contact us and we will understand your request.', more: 'Learn more', ask: 'Ask about this', wa: 'WhatsApp', close: 'Close', other: kind === 'sector' ? 'Other sectors' : 'Other services', sector: 'Sector', service: 'Service', ask_msg: 'Hello Life Building, I would like to ask about: ' };
    closeTopicSheet(true);
    const projs = projectsForTopic(kind, id);
    const facts = (p) => [[p.location, 'map-pin'], [p.year, 'calendar'], [p.area, 'ruler'], [p.status, 'check-circle-2'], [p.client, 'user']]
      .map(([v, ic]) => [typeof v === 'object' ? tObj(v) : v, ic]).filter(([v]) => v).slice(0, 4);
    const wa = ((siteData?.contact?.whatsappNumber) || '201065188153').replace(/[^\d]/g, '');
    const title = tObj(item.title);
    const el = document.createElement('div');
    el.id = 'topicSheet'; el.className = 'topic-sheet'; el._back = opener || null;
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="topic-backdrop" data-topic-close></div>
      <div class="topic-panel" dir="${ar ? 'rtl' : 'ltr'}">
        <button type="button" class="topic-x" data-topic-close aria-label="${L.close}"><i data-lucide="x" class="lucide-sm"></i></button>
        <div class="topic-head"><div class="card-lucide-box"><i data-lucide="${esc(item.icon || 'building-2')}" class="lucide-md"></i></div>
          <div><small>${kind === 'sector' ? L.sector : L.service}</small><h3>${esc(title)}</h3></div></div>
        <p class="topic-desc">${esc(tObj(item.desc))}</p>
        <h4 class="topic-sub">${L.projects}</h4>
        ${projs.length ? `<div class="topic-projects">${projs.map((p) => `
          <a class="topic-proj" href="/project/${encodeURIComponent(p.id)}">
            <img src="${esc(p.image || (p.slides && p.slides[0] && p.slides[0].image) || '')}" alt="${esc(tObj(p.title))}" loading="lazy" width="96" height="96">
            <div><b>${esc(tObj(p.title))}</b>
              <div class="topic-facts">${facts(p).map(([v, ic]) => `<span><i data-lucide="${ic}" class="lucide-xs"></i>${esc(v)}</span>`).join('')}</div>
              <span class="topic-more">${L.more} <i data-lucide="${ar ? 'arrow-left' : 'arrow-right'}" class="lucide-xs"></i></span></div></a>`).join('')}</div>` : `<p class="topic-none">${L.none}</p>`}
        <div class="topic-cta">
          <button type="button" class="btn btn-primary" data-topic-ask="${kind}:${esc(id)}"><span>${L.ask}</span></button>
          <a class="btn btn-secondary" target="_blank" rel="noopener" href="https://wa.me/${esc(wa)}?text=${encodeURIComponent(L.ask_msg + title)}"><span>${L.wa}</span></a>
        </div>
        <h4 class="topic-sub">${L.other}</h4>
        <div class="topic-chips">${(list || []).filter((x) => x.id !== id).map((x) => `<button type="button" class="topic-chip" data-topic="${kind}" data-topic-id="${esc(x.id)}">${esc(tObj(x.title))}</button>`).join('')}</div>
      </div>`;
    document.body.appendChild(el);
    document.body.classList.add('topic-open');
    refreshLucide();
    requestAnimationFrame(() => el.classList.add('open'));
    el.querySelector('.topic-x').focus();
    history.replaceState(null, '', '#' + kind + '=' + encodeURIComponent(id));
  }
  document.addEventListener('click', (e) => {
    const close = e.target.closest('[data-topic-close]');
    if (close) { closeTopicSheet(); return; }
    const ask = e.target.closest('[data-topic-ask]');
    if (ask) {
      const [kind, id] = ask.dataset.topicAsk.split(':');
      closeTopicSheet();
      const sel = document.getElementById(kind === 'sector' ? 'estSector' : 'estService');
      if (sel && [...sel.options].some((o) => o.value === id)) { sel.value = id; sel.dispatchEvent(new Event('change', { bubbles: true })); }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const t = e.target.closest('[data-topic]');
    if (t && t.dataset.topicId) { if (e.target.closest('a')) return; openTopicSheet(t.dataset.topic, t.dataset.topicId, t.closest('.topic-sheet') ? null : t); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('topicSheet')) closeTopicSheet();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('topic-card')) { e.preventDefault(); e.target.click(); }
  });
  function openTopicFromHash() {
    const m = location.hash.match(/^#(sector|service)=(.+)$/);
    if (m && siteData) openTopicSheet(m[1], decodeURIComponent(m[2]), null);
  }
  window.addEventListener('hashchange', openTopicFromHash);

  function openProjectModal(id) {
    const proj = (siteData?.projects || []).find((p) => p.id === id);
    if (!proj) return;

    const title = tObj(proj.title);
    const badge = tObj(proj.badge);
    const loc = tObj(proj.location);
    const desc = tObj(proj.fullDesc || proj.summary);
    const specsList = proj.specs?.[currentLang] || proj.specs?.ar || [];
    const wa = (siteData?.contact?.whatsappNumber || '201065188153').replace(/[^\d]/g, '');

    const rawSlides = Array.isArray(proj.slides) && proj.slides.length
      ? proj.slides.filter((s) => s && s.image).slice(0, 8)
      : [{ image: proj.image, caption: proj.summary }];

    modalSlides = rawSlides.map((s) => ({
      image: s.image,
      captionText: tObj(s.caption, '')
    }));
    modalSlideIdx = 0;

    const multi = modalSlides.length > 1;
    modalPrevBtn?.classList.toggle('hidden', !multi);
    modalNextBtn?.classList.toggle('hidden', !multi);
    modalSlideCounter?.classList.toggle('hidden', !multi);

    if (modalThumbs) {
      modalThumbs.classList.toggle('hidden', !multi);
      modalThumbs.innerHTML = multi
        ? modalSlides
            .map(
              (s, i) =>
                `<button type="button" class="modal-thumb${i === 0 ? ' active' : ''}" data-mthumb="${i}"><img src="${esc(s.image)}" alt="${esc(tObj(s.caption || s.title) || '')}" /></button>`
            )
            .join('')
        : '';
      modalThumbs.querySelectorAll('[data-mthumb]').forEach((b) => {
        b.addEventListener('click', () => renderModalSlide(Number(b.dataset.mthumb)));
      });
    }

    modalTag.textContent = `${badge} • ${loc}`;
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalSpecs.innerHTML = specsList.map((s) => `<li>${esc(s)}</li>`).join('');
    renderModalSlide(0);

    const msg = currentLang === 'ar'
      ? `مرحباً لايف بيلدنج، أرغب في الاستفسار عن مشروع مشابه لـ: ${title}`
      : `Hello Life Building, I would like to inquire about a project similar to: ${title}`;
    modalWhatsapp.href = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;

    modalEmail.onclick = (e) => {
      e.preventDefault();
      closeProjectModal();
      const cMessage = document.getElementById('cMessage');
      if (cMessage) cMessage.value = msg;
      document.getElementById('contactForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => document.getElementById('cName')?.focus(), 350);
    };

    modalLastFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    modalClose?.focus();
  }

  function closeProjectModal() {
    if (!modal?.classList.contains('open')) return;
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    if (modalLastFocus && document.contains(modalLastFocus)) modalLastFocus.focus();
    modalLastFocus = null;
  }

  modalClose?.addEventListener('click', closeProjectModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeProjectModal();
  });

  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || '';
    lightboxCaption.textContent = caption || '';
    lightboxLastFocus = document.activeElement;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox?.classList.contains('open')) return;
    lightbox?.classList.remove('open');
    lightbox?.setAttribute('aria-hidden', 'true');
    if (lightboxLastFocus && document.contains(lightboxLastFocus)) lightboxLastFocus.focus();
    lightboxLastFocus = null;
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
      closeLightbox();
    }
  });

  // Direct API Submission (Supports Attachments!)
  async function sendInquiryToServer(payload) {
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Submission failed');
    return data;
  }

  // Estimator
  const estSector = document.getElementById('estSector');
  const estService = document.getElementById('estService');
  const estArea = document.getElementById('estArea');
  const estBranch = document.getElementById('estBranch');
  const estClientName = document.getElementById('estClientName');
  const estClientPhone = document.getElementById('estClientPhone');
  const areaValue = document.getElementById('areaValue');
  const estSummaryText = document.getElementById('estSummaryText');
  const estimatorForm = document.getElementById('estimatorForm');
  const estEmailBtn = document.getElementById('estEmailBtn');
  const estEmailBtnLabel = document.getElementById('estEmailBtnLabel');

  function getSelectedText(selectEl) {
    return selectEl?.options[selectEl.selectedIndex]?.textContent || '';
  }

  function buildEstimatorPayload(channel = 'direct') {
    const sector = getSelectedText(estSector);
    const service = getSelectedText(estService);
    const branch = getSelectedText(estBranch);
    const area = estArea?.value || '200';
    const name = estClientName?.value.trim() || '';
    const phoneOrEmail = estClientPhone?.value.trim() || '';
    const isEmail = phoneOrEmail.includes('@');

    const text = currentLang === 'ar'
      ? `السلام عليكم لايف بيلدنج،\nطلب معاينة هندسية:\n${name ? `- الاسم: ${name}\n` : ''}${phoneOrEmail ? `- التواصل: ${phoneOrEmail}\n` : ''}- القطاع: ${sector}\n- الخدمة: ${service}\n- المساحة: ${area} م²\n- الفرع: ${branch}`
      : `Hello Life Building,\nConsultation Request:\n${name ? `- Name: ${name}\n` : ''}${phoneOrEmail ? `- Contact: ${phoneOrEmail}\n` : ''}- Sector: ${sector}\n- Service: ${service}\n- Area: ${area} m²\n- Branch: ${branch}`;

    return {
      type: 'estimator',
      channel,
      name,
      phone: isEmail ? '' : phoneOrEmail,
      email: isEmail ? phoneOrEmail : '',
      sector,
      service,
      area,
      branch,
      files: estSelectedFiles,
      message: text,
      text
    };
  }

  function updateEstimatorSummary() {
    if (!estSector || !estSummaryText || !estArea) return;
    areaValue.textContent = estArea.value;
    const { sector, service, branch, area } = buildEstimatorPayload();
    estSummaryText.textContent = currentLang === 'ar'
      ? `${service} • قطاع (${sector}) • ${area} م² • ${branch}`
      : `${service} • ${sector} • ${area} m² • ${branch}`;
  }

  [estSector, estService, estArea, estBranch].forEach((el) => {
    el?.addEventListener('input', updateEstimatorSummary);
    el?.addEventListener('change', updateEstimatorSummary);
  });

  estimatorForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = buildEstimatorPayload('whatsapp');
    const wa = (siteData?.contact?.whatsappNumber || '201065188153').replace(/[^\d]/g, '');
    sendInquiryToServer(payload).catch(() => {});
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(payload.text)}`, '_blank', 'noopener');
  });

  estEmailBtn?.addEventListener('click', async () => {
    const dict = uiStrings[currentLang];
    const payload = buildEstimatorPayload('email');
    if (!payload.name || (!payload.phone && !payload.email)) {
      showToast(dict.est_need_contact);
      (payload.name ? estClientPhone : estClientName)?.focus();
      return;
    }

    const origLabel = estEmailBtnLabel ? estEmailBtnLabel.textContent : estEmailBtn.textContent;
    estEmailBtn.disabled = true;
    if (estEmailBtnLabel) estEmailBtnLabel.textContent = dict.sending;
    const banner = ensureBanner(estimatorForm, 'estSuccessBanner');
    document.getElementById('contactSuccessBanner')?.classList.remove('visible');
    banner?.classList.remove('visible');

    try {
      const result = await sendInquiryToServer(payload);
      const estMsg = result && result.emailDispatched ? dict.est_sent_ok : dict.est_sent_ok_stored;
      estSelectedFiles = [];
      refreshEstChips?.();
      if (banner) {
        banner.textContent = estMsg;
        banner.classList.add('visible');
      }
      showToast(estMsg);
    } catch (err) {
      showToast(err.message);
    } finally {
      estEmailBtn.disabled = false;
      if (estEmailBtnLabel) estEmailBtnLabel.textContent = origLabel;
    }
  });

  // Contact Form
  const contactForm = document.getElementById('contactForm');
  const contactWaBtn = document.getElementById('contactWaBtn');
  const contactEmailBtn = document.getElementById('contactEmailBtn');
  const contactDirectBtnLabel = document.getElementById('contactDirectBtnLabel');

  function getContactPayload(channel = 'email') {
    const name = document.getElementById('cName').value.trim();
    const phone = document.getElementById('cPhone').value.trim();
    const email = document.getElementById('cEmail').value.trim();
    const message = document.getElementById('cMessage').value.trim();

    const waText = currentLang === 'ar'
      ? `استفسار جديد:\nالاسم: ${name}\nالهاتف: ${phone}${email ? `\nالبريد: ${email}` : ''}\nالتفاصيل: ${message}`
      : `New Inquiry:\nName: ${name}\nPhone: ${phone}${email ? `\nEmail: ${email}` : ''}\nDetails: ${message}`;

    return {
      type: 'contact',
      channel,
      name,
      phone,
      email,
      files: contactSelectedFiles,
      message,
      waText
    };
  }

  async function handleDirectContactSend() {
    if (!contactForm.reportValidity()) return;
    const dict = uiStrings[currentLang];
    const payload = getContactPayload('email');
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const origText = contactDirectBtnLabel ? contactDirectBtnLabel.textContent : submitBtn.textContent;
    submitBtn.disabled = true;
    if (contactEmailBtn) contactEmailBtn.disabled = true;
    if (contactDirectBtnLabel) contactDirectBtnLabel.textContent = dict.sending;

    const banner = ensureBanner(contactForm, 'contactSuccessBanner');
    document.getElementById('estSuccessBanner')?.classList.remove('visible');
    banner?.classList.remove('visible');

    try {
      const result = await sendInquiryToServer(payload);
      const contactMsg = result && result.emailDispatched ? dict.sent_ok : dict.sent_ok_stored;
      contactForm.reset();
      contactSelectedFiles = [];
      refreshContactChips?.();
      if (banner) {
        banner.textContent = contactMsg;
        banner.classList.add('visible');
      }
      showToast(contactMsg);
    } catch (err) {
      showToast(err.message);
    } finally {
      submitBtn.disabled = false;
      if (contactEmailBtn) contactEmailBtn.disabled = false;
      if (contactDirectBtnLabel) contactDirectBtnLabel.textContent = origText;
    }
  }

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleDirectContactSend();
  });

  contactEmailBtn?.addEventListener('click', handleDirectContactSend);

  contactWaBtn?.addEventListener('click', () => {
    if (!contactForm.reportValidity()) return;
    const payload = getContactPayload('whatsapp');
    const wa = (siteData?.contact?.whatsappNumber || '201065188153').replace(/[^\d]/g, '');
    sendInquiryToServer(payload).catch(() => {});
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(payload.waText)}`, '_blank', 'noopener');
  });

  const yearNow = document.getElementById('yearNow');
  if (yearNow) yearNow.textContent = String(new Date().getFullYear());

  const FALLBACK_SITE_DATA = {
  "settings": {
    "brandName": {
      "ar": "لايف بيلدنج",
      "en": "LIFE BUILDING"
    },
    "brandPart1": {
      "ar": "لايف",
      "en": "LIFE"
    },
    "brandPart2": {
      "ar": "بيلدنج",
      "en": "BUILDING"
    },
    "brandSub": {
      "ar": "للاستشارات الهندسية والتطوير",
      "en": "Engineering Consultations & Development"
    },
    "logoUrl": "assets/images/logo-mark.svg",
    "faviconUrl": "assets/images/logo-mark.svg",
    "coverUrl": "assets/images/real/cover-official.jpg",
    "primaryColor": "#A61C20",
    "secondaryColor": "#1B282E",
    "accentColor": "#FF575C",
    "enableAnimations": true,
    "enableMapJourney": true,
    "enableAttachments": true,
    "mapSectionTitle": {
      "ar": "رحلة استكشاف مشروعاتنا وفروعنا",
      "en": "Interactive Project & Branch Discovery Map"
    },
    "mapSectionDesc": {
      "ar": "تنقّل عبر الخريطة التفاعلية من العالم إلى قلب مواقعنا الهندسية بنقرة واحدة.",
      "en": "Fly seamlessly from the world map straight into our active engineering sites and offices."
    },
    "sinceBadge": {
      "ar": "منذ 2012",
      "en": "Since 2012"
    },
    "topbarHq": {
      "ar": "المقر الرئيسي: العاشر من رمضان — الأردنية",
      "en": "HQ: 10th of Ramadan City — Al-Ordoneya"
    },
    "seoTitle": {
      "ar": "لايف بيلدنج للاستشارات الهندسية والتطوير | نبني مستقبلك",
      "en": "Life Building | Engineering Consultations & Development"
    },
    "seoDescription": {
      "ar": "لايف بيلدنج للاستشارات الهندسية والتطوير منذ 2012 بقيادة م. محمد ج. شلبي — المباني الذكية، التصميمات المعمارية والإنشائية، التنفيذ والتشطيبات.",
      "en": "Life Building Engineering Consultations & Development since 2012 — Smart buildings, architectural & structural design, execution, and luxury finishing."
    },
    "footerTagline": {
      "ar": "لايف بيلدنج للاستشارات الهندسية والتطوير — نبني مستقبلك منذ 2012",
      "en": "Life Building Engineering Consultations & Development — We build your future since 2012"
    }
  },
  "journeySteps": [
    {
      "id": "js1",
      "icon": "compass",
      "target": "#founder",
      "title": { "ar": "1. اكتشف رؤيتنا", "en": "1. Our Vision" },
      "sub": { "ar": "خبرة وضمان منذ 2012", "en": "Trusted Since 2012" }
    },
    {
      "id": "js2",
      "icon": "layers",
      "target": "#services",
      "title": { "ar": "2. استكشف خدماتنا", "en": "2. Our Services" },
      "sub": { "ar": "12 خدمة هندسية متكاملة", "en": "12 Integrated Services" }
    },
    {
      "id": "js3",
      "icon": "globe-2",
      "target": "#map-journey",
      "title": { "ar": "3. جولة الخريطة والموقع", "en": "3. Live Map Tour" },
      "sub": { "ar": "شاهد مشاريعنا على الطبيعة", "en": "Explore Real Sites" }
    },
    {
      "id": "js4",
      "icon": "paperclip",
      "target": "#estimator",
      "title": { "ar": "4. أرفق مخططك وابدأ", "en": "4. Attach & Start" },
      "sub": { "ar": "إرسال مباشر للمكتب الهندسي", "en": "Direct Engineering Review" }
    }
  ],
  "contact": {
    "primaryPhone": "01065188153",
    "secondaryPhone": "01022815819",
    "landline": "0554370440",
    "whatsappNumber": "201065188153",
    "email": "lifebuilding@consultant.com",
    "sectionTitle": {
      "ar": "هل لديك مشروع أو مخطط هندسي؟",
      "en": "Have a Project or Blueprint to Discuss?"
    },
    "sectionDesc": {
      "ar": "أرسل تفاصيلك أو أرفق ملفات مشروعك مباشرة وسيتواصل معك فريقنا الهندسي فوراً.",
      "en": "Send your inquiry or attach your project files directly for an immediate engineering review."
    },
    "channels": [
      {
        "id": "ch1",
        "icon": "smartphone",
        "label": { "ar": "الجوال والواتساب", "en": "Mobile & WhatsApp" },
        "value": "01065188153 / 01022815819",
        "href": "tel:01065188153",
        "copyValue": ""
      },
      {
        "id": "ch2",
        "icon": "phone",
        "label": { "ar": "الهاتف الأرضي", "en": "Landline Office" },
        "value": "0554370440",
        "href": "tel:0554370440",
        "copyValue": ""
      },
      {
        "id": "ch3",
        "icon": "mail",
        "label": { "ar": "البريد الرسمي", "en": "Official Email" },
        "value": "lifebuilding@consultant.com",
        "href": "#contactForm",
        "copyValue": "lifebuilding@consultant.com"
      }
    ],
    "socials": [
      {
        "id": "soc1",
        "icon": "facebook",
        "label": { "ar": "فيسبوك", "en": "Facebook" },
        "url": "https://www.facebook.com/lifebuilding6/"
      },
      {
        "id": "soc2",
        "icon": "instagram",
        "label": { "ar": "إنستجرام", "en": "Instagram" },
        "url": "https://www.instagram.com/lifebuilding2012/"
      },
      {
        "id": "soc3",
        "icon": "message-circle",
        "label": { "ar": "واتساب مباشر", "en": "WhatsApp" },
        "url": "https://wa.me/201065188153"
      },
      {
        "id": "soc4",
        "icon": "map-pin",
        "label": { "ar": "موقع المقر على الخريطة", "en": "Headquarters Location" },
        "url": "#map-journey"
      }
    ]
  },
  "hero": {
    "backgroundImage": "assets/images/hero-architecture.jpg",
    "eyebrow": {
      "ar": "منذ 2012 • المباني الذكية والأنظمة البيئية",
      "en": "Since 2012 • Smart Buildings & Environmental Systems"
    },
    "titleLine1": {
      "ar": "نحن لا نبني مباني فقط…",
      "en": "We Don’t Just Build Structures…"
    },
    "titlePrefix": {
      "ar": "نحن",
      "en": "We"
    },
    "titleHighlight": {
      "ar": "نبني مستقبلك",
      "en": "Build Your Future"
    },
    "description": {
      "ar": "شريكك الهندسي المتكامل في التصميم المعماري والإنشائي، التنفيذ والإشراف، والتشطيبات الفاخرة للمشروعات السكنية والإدارية والصناعية والتجارية والطبية.",
      "en": "Your integrated engineering partner for architectural & structural design, site supervision, and luxury finishing across residential, commercial, industrial, and medical developments."
    },
    "ctaPrimary": {
      "ar": "ابدأ مشروعك الآن",
      "en": "Start Your Project"
    },
    "ctaSecondary": {
      "ar": "استكشف الخريطة التفاعلية",
      "en": "Explore Live Map"
    },
    "stats": [
      {
        "id": "st1",
        "icon": "award",
        "num": "+14",
        "label": {
          "ar": "عاماً من الخبرة",
          "en": "Years of Excellence"
        }
      },
      {
        "id": "st2",
        "icon": "map-pinned",
        "num": "4",
        "label": {
          "ar": "فروع رئيسية",
          "en": "Regional Branches"
        }
      },
      {
        "id": "st3",
        "icon": "briefcase",
        "num": "11",
        "label": {
          "ar": "خدمة هندسية",
          "en": "Engineering Services"
        }
      },
      {
        "id": "st4",
        "icon": "building-2",
        "num": "6",
        "label": {
          "ar": "قطاعات متخصصة",
          "en": "Core Sectors"
        }
      }
    ]
  },
  "founder": {
    "image": "assets/images/real/model-276-1.jpg",
    "badgeRole": {
      "ar": "المؤسس والمدير التنفيذي",
      "en": "Founder & Managing Director"
    },
    "cardName": {
      "ar": "م. محمد ج. شلبي",
      "en": "ENG. MOHAMED G. SHALABY"
    },
    "badgeSub": {
      "ar": "رؤية هندسية مستدامة منذ ٢٠١٢",
      "en": "Sustainable Engineering Vision Since 2012"
    },
    "tag": {
      "ar": "كلمة المؤسس",
      "en": "Founder's Word"
    },
    "title": {
      "ar": "المبنى عندنا مش طوب وأسمنت… ده حُلم عُمر وأمان عيلة",
      "en": "A Building Isn’t Just Bricks & Mortar… It’s a Lifetime Dream and Family Security"
    },
    "quote": {
      "ar": "«لما بدأنا رحلة لايف بيلدنج سنة ٢٠١٢ في العاشر من رمضان، كان عهدنا مع كل عميل بسيط وصادق: إننا نشتغل في مشروعك كأنه بيتنا الشخصي. كل عمود خرسانة، وكل حجر في الواجهة، وكل تفصيلة تشطيب وراها تعب سنين وأحلام ناس وثقت فينا.»",
      "en": "“When we started Life Building in 2012 in 10th of Ramadan City, our promise to every client was simple and sincere: we build your project as if it were our own home. Behind every concrete column, every facade stone, and every detail lies the dreams of families who trusted us.”"
    },
    "paragraph1": {
      "ar": "العميل اللي بيسلّمنا أرضه أو وحدته بيسلّمنا أمانة غالية. عشان كده نهتم بالأساس المتين، والخامة اللي تعيش العمر كله، والأنظمة الذكية والبيئية اللي توفّر راحة وأمان ليك ولأولادك النهاردة وبكره.",
      "en": "Entrusting us with your land or property is a responsibility we honor deeply. We focus on solid structural foundations, enduring materials, and smart eco-systems engineered for generational comfort."
    },
    "paragraph2": {
      "ar": "شعارنا «نبني مستقبلك» هو التزام يومي مني ومن كل مهندس وفني في الموقع إنك تستلم فخامة حقيقية تشرّفك وبأعلى معايير الضمير الهندسي.",
      "en": "Our motto “We Build Your Future” is a daily commitment from me and every engineer on site to deliver timeless quality with uncompromising engineering integrity."
    },
    "signatureName": {
      "ar": "م. محمد ج. شلبي",
      "en": "Eng. Mohamed G. Shalaby"
    },
    "signatureRole": {
      "ar": "مؤسس شركة لايف بيلدنج للاستشارات الهندسية والتطوير",
      "en": "Founder, Life Building Engineering Consultations & Development"
    }
  },
  "sectors": [
    {
      "id": "sec1",
      "icon": "building-2",
      "title": { "ar": "المشروعات السكنية", "en": "Residential" },
      "desc": {
        "ar": "فيلات وعمارات سكنية متكاملة من الأساسات حتى تسليم المفتاح.",
        "en": "Villas and residential buildings delivered from foundations to turnkey handover."
      }
    },
    {
      "id": "sec2",
      "icon": "briefcase",
      "title": { "ar": "المشروعات الإدارية", "en": "Administrative" },
      "desc": {
        "ar": "مقار شركات ومبانٍ إدارية ذكية ببنية تقنية وبيئية متطورة.",
        "en": "Corporate headquarters and smart office buildings with modern infrastructure."
      }
    },
    {
      "id": "sec3",
      "icon": "factory",
      "title": { "ar": "المشروعات الصناعية", "en": "Industrial" },
      "desc": {
        "ar": "مصانع وهياكل معدنية ومستودعات بالمدن الصناعية الكبرى.",
        "en": "Factories, steel structures, and warehouses across major industrial zones."
      }
    },
    {
      "id": "sec4",
      "icon": "store",
      "title": { "ar": "المشروعات التجارية", "en": "Commercial" },
      "desc": {
        "ar": "مولات ومعارض ومراكز تجارية بواجهات عصرية جاذبة للاستثمار.",
        "en": "Malls, showrooms, and retail hubs featuring contemporary architectural facades."
      }
    },
    {
      "id": "sec5",
      "icon": "heart-pulse",
      "title": { "ar": "المشروعات الطبية", "en": "Medical" },
      "desc": {
        "ar": "مراكز طبية وعيادات ومستشفيات وفق أدق الاشتراطات القياسية.",
        "en": "Clinics, medical centers, and healthcare facilities built to strict standards."
      }
    },
    {
      "id": "sec6",
      "icon": "landmark",
      "title": { "ar": "المشروعات الخدمية", "en": "Public & Service" },
      "desc": {
        "ar": "منشآت تعليمية وخدمية وأعمال طرق وبنية تحتية ولاندسكيب.",
        "en": "Educational facilities, road networks, utilities infrastructure, and landscaping."
      }
    }
  ],
  "services": [
    {
      "id": "srv1",
      "category": "design",
      "icon": "compass",
      "title": { "ar": "الاستشارات الهندسية", "en": "Engineering Consultations" },
      "desc": {
        "ar": "دراسات جدوى فنية ومراجعة مخططات واستشارات للمباني الذكية والبيئية.",
        "en": "Technical feasibility studies, blueprint reviews, and smart building consulting."
      }
    },
    {
      "id": "srv2",
      "category": "design",
      "icon": "pencil-ruler",
      "title": { "ar": "التصميمات المعمارية والإنشائية", "en": "Architectural & Structural Design" },
      "desc": {
        "ar": "مخططات معمارية ثلاثية الأبعاد وحسابات إنشائية دقيقة تحقق الأمان والجمال.",
        "en": "3D architectural concepts and precise structural engineering calculations."
      }
    },
    {
      "id": "srv3",
      "category": "execution",
      "icon": "hard-hat",
      "title": { "ar": "التنفيذ والإشراف", "en": "Execution & Supervision" },
      "desc": {
        "ar": "تنفيذ كافة بنود الخرسانات والمباني تحت إشراف هندسي مباشر في الموقع.",
        "en": "Full concrete and construction execution under dedicated on-site supervision."
      }
    },
    {
      "id": "srv4",
      "category": "execution",
      "icon": "paint-roller",
      "title": { "ar": "التشطيبات والديكورات", "en": "Interior & Exterior Finishing" },
      "desc": {
        "ar": "تشطيبات داخلية فاخرة وواجهات حجر هاشمي وعصرية بأعلى جودة.",
        "en": "Luxury interior fit-outs, Hashmi stone cladding, and modern facades."
      }
    },
    {
      "id": "srv5",
      "category": "infra",
      "icon": "file-check-2",
      "title": { "ar": "التراخيص والمصالحات", "en": "Permits & Reconciliation" },
      "desc": {
        "ar": "إعداد الملفات الهندسية وتقارير السلامة وإنهاء إجراءات التراخيص والتصالح.",
        "en": "Engineering dossiers, structural safety reports, and permit processing."
      }
    },
    {
      "id": "srv6",
      "category": "infra",
      "icon": "map-pinned",
      "title": { "ar": "أعمال المساحة", "en": "Land Surveying" },
      "desc": {
        "ar": "الرفع المساحي الدقيق وتوقيع المحاور الهندسية بأحدث الأجهزة.",
        "en": "High-precision land surveying and axis layout using modern instruments."
      }
    },
    {
      "id": "srv7",
      "category": "execution",
      "icon": "shield-check",
      "title": { "ar": "تدعيم وترميم المنشآت", "en": "Structural Strengthening" },
      "desc": {
        "ar": "فحص العناصر الإنشائية ومعالجة الشروخ وتدعيم الأساسات والأعمدة.",
        "en": "Structural diagnostics, crack remediation, and foundation strengthening."
      }
    },
    {
      "id": "srv8",
      "category": "execution",
      "icon": "layers",
      "title": { "ar": "المنشآت المعدنية", "en": "Steel Structures" },
      "desc": {
        "ar": "تصميم وتصنيع وتركيب الهناجر والمصانع والمنشآت المعدنية.",
        "en": "Design, fabrication, and erection of industrial hangars and steel structures."
      }
    },
    {
      "id": "srv9",
      "category": "infra",
      "icon": "wrench",
      "title": { "ar": "البنية التحتية والمرافق", "en": "Utilities Infrastructure" },
      "desc": {
        "ar": "تنفيذ وصيانة شبكات المياه والصرف والكهرباء للمجمعات والمصانع.",
        "en": "Water, sewage, and electrical network execution and maintenance."
      }
    },
    {
      "id": "srv10",
      "category": "infra",
      "icon": "route",
      "title": { "ar": "رصف وصيانة الطرق", "en": "Road Paving & Works" },
      "desc": {
        "ar": "أعمال التسوية والأسفلت والإنترلوك والبردورات وصيانة الطرق.",
        "en": "Grading, asphalt paving, interlock walkways, and road maintenance."
      }
    },
    {
      "id": "srv11",
      "category": "design",
      "icon": "trees",
      "title": { "ar": "تصميم وتنفيذ اللاندسكيب", "en": "Landscape Architecture" },
      "desc": {
        "ar": "تنسيق الحدائق والمسطحات الخضراء والممرات والإضاءة الخارجية.",
        "en": "Outdoor gardens, green courtyards, walkways, and architectural lighting."
      }
    }
  ],
  "projects": [
    {
      "id": "p1",
      "category": "residential",
      "lat": 30.2985,
      "lng": 31.7442,
      "zoom": 14,
      "image": "assets/images/real/model-276-1.jpg",
      "badge": { "ar": "سكني", "en": "Residential" },
      "location": { "ar": "العاشر من رمضان — مناطق المجاورة", "en": "10th of Ramadan City" },
      "title": { "ar": "مشروع نموذج 276 إسكان اجتماعي", "en": "Social Housing Model 276" },
      "summary": {
        "ar": "تنفيذ متكامل من الهيكل الخرساني والمباني وحتى الواجهات الكلاسيكية الفاخرة.",
        "en": "Complete execution from reinforced concrete structure to classical stone facades."
      },
      "fullDesc": {
        "ar": "تنفيذ متكامل لمشروع سكني بأراضي مناطق المجاورة في العاشر من رمضان، من مرحلة الحفر والأساسات والهيكل الخرساني وحتى التشطيبات الخارجية الكلاسيكية وتسليم الواجهات.",
        "en": "End-to-end execution of a residential building in 10th of Ramadan City from excavation and concrete structure through classic-modern exterior facade finishing."
      },
      "specs": {
        "ar": [
          "تنفيذ كامل للهيكل الخرساني والمباني طبقاً للكود المصري",
          "واجهات كلاسيكية فاخرة وأسوار مصممة بعناية مع إضاءة معمارية",
          "إشراف هندسي مباشر في الموقع والتزام كامل بجدول التسليم"
        ],
        "en": [
          "Full reinforced concrete structure & masonry per Egyptian Code",
          "Classic architectural facades and perimeter walls with exterior lighting",
          "Direct on-site engineering supervision and strict schedule compliance"
        ]
      }
    },
    {
      "id": "p3",
      "category": "finishing",
      "lat": 30.311,
      "lng": 31.758,
      "zoom": 14,
      "image": "assets/images/real/site-hashmi-2.jpg",
      "badge": { "ar": "تشطيبات فاخرة", "en": "Luxury Finishing" },
      "location": { "ar": "العاشر من رمضان — من قلب الموقع", "en": "10th of Ramadan — Live Site" },
      "title": { "ar": "المحارة وواجهات الحجر الهاشمي", "en": "Plastering & Hashmi Stone Facades" },
      "summary": {
        "ar": "محارة هندسية دقيقة وتكسيات حجر هاشمي للواجهات والأسوار بتسليم هندسي معتمد.",
        "en": "Precision plastering and natural Hashmi stone cladding for facades and boundary walls."
      },
      "fullDesc": {
        "ar": "الانتهاء من أعمال المحارة الهندسية الدقيقة وتركيب الحجر الهاشمي للواجهات والأسوار، بتسليم هندسي عالي الجودة يتحمل الظروف الجوية لسنوات طويلة.",
        "en": "Precision engineering plastering and Hashmi stone facade cladding delivered on site with strict quality control."
      },
      "specs": {
        "ar": [
          "محارة هندسية على بؤج وأوتار لضمان استقامة الزوايا والأسطح",
          "تكسيات حجر هاشمي وعقود معمارية للأسوار والمداخل",
          "مراجعة فنية واستلام هندسي لكل بند قبل الانتقال للمرحلة التالية"
        ],
        "en": [
          "Precision leveled plastering ensuring true architectural lines",
          "Hashmi stone cladding and classical archways for boundary walls",
          "Technical inspection and engineering sign-off at every stage"
        ]
      }
    },
    {
      "id": "p2",
      "category": "commercial",
      "lat": 29.9385,
      "lng": 30.9135,
      "zoom": 13,
      "image": "assets/images/project-smart-commercial.jpg",
      "badge": { "ar": "إداري / طبي", "en": "Admin & Medical" },
      "location": { "ar": "السادس من أكتوبر — المدن الجديدة", "en": "6th of October City" },
      "title": { "ar": "مجمع ذكي متعدد الاستخدامات", "en": "Smart Mixed-Use Complex" },
      "summary": {
        "ar": "مبنى ذكي يدمج الأنظمة البيئية والطاقة النظيفة مع واجهات الزجاج والمنشآت المعدنية.",
        "en": "Smart complex integrating eco-systems, solar energy, and insulated glass curtain walls."
      },
      "fullDesc": {
        "ar": "تصميم وتنفيذ مبنى إداري وطبي ذكي يدمج الأنظمة البيئية والطاقة الشمسية مع واجهات زجاجية مزدوجة العزل الحراري وهياكل معدنية حديثة.",
        "en": "Design and build of a smart administrative & medical complex integrating environmental systems, rooftop solar power, and insulated glass/steel facades."
      },
      "specs": {
        "ar": [
          "أنظمة تحكم ذكية في الإضاءة والتكييف وإدارة الطاقة",
          "تجهيز وحدات طبية وإدارية وفق اشتراطات السلامة والتهوية القياسية",
          "استخدام ألواح طاقة شمسية وحلول مستدامة لتقليل تكاليف التشغيل"
        ],
        "en": [
          "Building Management System (BMS) for smart lighting, HVAC, and energy control",
          "Medical and office units engineered to strict ventilation and safety standards",
          "Solar integration and sustainable materials reducing operational costs"
        ]
      }
    },
    {
      "id": "p4",
      "category": "commercial",
      "lat": 29.9737,
      "lng": 32.5263,
      "zoom": 13,
      "image": "assets/images/hero-architecture.jpg",
      "badge": { "ar": "تطوير عمراني", "en": "Urban Development" },
      "location": { "ar": "السويس والشرقية", "en": "Suez & Al-Sharqia" },
      "title": { "ar": "تطوير عمراني ولاندسكيب مستدام", "en": "Sustainable Urban & Landscape Works" },
      "summary": {
        "ar": "تنسيق المسطحات الخضراء وشبكات البنية التحتية والطرق للمشروعات السكنية والتجارية.",
        "en": "Green courtyards, utilities infrastructure, and internal road networks."
      },
      "fullDesc": {
        "ar": "تخطيط وتنفيذ أعمال البنية التحتية، رصف الطرق الداخلية، وتصميم اللاندسكيب والمسطحات الخضراء للمجمعات السكنية والتجارية.",
        "en": "Planning and execution of utilities infrastructure, internal road paving, and sustainable landscaping for residential and commercial developments."
      },
      "specs": {
        "ar": [
          "تصميم وتنفيذ شبكات المياه والصرف والكهرباء الخارجية",
          "أعمال رصف الأسفلت والإنترلوك والبردورات وفق المواصفات القياسية",
          "تنسيق حدائق ومناطق جلوس وإضاءة معمارية خارجية موفرة للطاقة"
        ],
        "en": [
          "External water, sewage, and power infrastructure networks",
          "Asphalt paving, interlock walkways, and curbs built to standard specs",
          "Landscaped courtyards with energy-efficient architectural lighting"
        ]
      }
    }
  ],
  "gallery": [
    {
      "id": "g1",
      "image": "assets/images/real/model-276-2.jpg",
      "step": { "ar": "المرحلة 1: الهيكل والمباني", "en": "Phase 1: Structure & Masonry" },
      "caption": {
        "ar": "تنفيذ الخرسانات وأعمال الطوب الأحمر في مشروع نموذج 276",
        "en": "Reinforced concrete and red-brick masonry works at Model 276"
      }
    },
    {
      "id": "g2",
      "image": "assets/images/real/site-hashmi-1.jpg",
      "step": { "ar": "المرحلة 2: المحارة والواجهات", "en": "Phase 2: Plastering & Facades" },
      "caption": {
        "ar": "تشطيب المحارة وتأسيس الحليات المعمارية للواجهات",
        "en": "Precision plastering and architectural moldings preparation"
      }
    },
    {
      "id": "g3",
      "image": "assets/images/real/site-hashmi-2.jpg",
      "step": { "ar": "المرحلة 3: الحجر الهاشمي", "en": "Phase 3: Hashmi Stone Cladding" },
      "caption": {
        "ar": "تكسيات الحجر الهاشمي والعقود المعمارية للأسوار والمداخل",
        "en": "Hashmi stone facades and classical archways for boundary walls"
      }
    },
    {
      "id": "g4",
      "image": "assets/images/real/site-hashmi-3.jpg",
      "step": { "ar": "المرحلة 4: دقة التسليم", "en": "Phase 4: Handover Precision" },
      "caption": {
        "ar": "إشراف هندسي مباشر في الموقع على أدق التفاصيل",
        "en": "Direct on-site engineering supervision down to the finest detail"
      }
    }
  ],
  "branches": [
    {
      "id": "br1",
      "isHq": true,
      "lat": 30.2912,
      "lng": 31.7419,
      "badge": { "ar": "المقر الرئيسي", "en": "Headquarters" },
      "city": { "ar": "العاشر من رمضان — الشرقية", "en": "10th of Ramadan City" },
      "address": { "ar": "الأردنية — بجوار عتريس للسيراميك (44629)", "en": "Al-Ordoneya — Next to Etris Ceramics (44629)" },
      "phone": "01065188153"
    },
    {
      "id": "br2",
      "isHq": false,
      "lat": 30.5119,
      "lng": 31.3536,
      "badge": { "ar": "فرع الشرقية", "en": "Al-Sharqia Branch" },
      "city": { "ar": "منيا القمح — الشرقية", "en": "Minya Al-Qamh" },
      "address": { "ar": "شارع العمدة — منيا القمح", "en": "El-Omda Street — Minya Al-Qamh" },
      "phone": "0554370440"
    },
    {
      "id": "br3",
      "isHq": false,
      "lat": 29.9092,
      "lng": 30.8924,
      "badge": { "ar": "فرع الجيزة", "en": "Giza Branch" },
      "city": { "ar": "السادس من أكتوبر", "en": "6th of October City" },
      "address": { "ar": "40 جابر بن حيان – زهراء أكتوبر الجديدة", "en": "40 Gaber Ibn Hayyan — Zahraa October El-Gadida" },
      "phone": "01022815819"
    },
    {
      "id": "br4",
      "isHq": false,
      "lat": 29.9982,
      "lng": 32.5621,
      "badge": { "ar": "فرع القناة", "en": "Suez Canal Branch" },
      "city": { "ar": "السويس", "en": "Suez" },
      "address": { "ar": "الجناين – الحسني — شارع صلاح شيبوب", "en": "El-Ganayen – El-Hasany — Salah Sheiboub St." },
      "phone": "01065188153"
    }
  ]
}
;
  async function loadContent() {
    siteData = FALLBACK_SITE_DATA;
    renderAll();
    try {
      const fresh = await window.lbGetContent();
      // Skip the whole second render (DOM rebuild, slide timers, visible swap) when nothing changed.
      let same = false;
      try { same = JSON.stringify(fresh) === JSON.stringify(FALLBACK_SITE_DATA); } catch {}
      siteData = fresh;
      if (!same) renderAll();
    } catch {}
  }

  async function loadVisitorCount() {
    try {
      const res = await fetch('/api/visit', { method: 'POST' });
      if (!res.ok) return;
      const data = await res.json();
      void data; // counted for the admin dashboard only, never shown to visitors
    } catch {}
  }

  loadContent();
  loadVisitorCount();
})();


// Arabic-Indic / Persian digits typed into phone fields become Latin digits (v25.10.24)
(function () {
  const map = (s) => s.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !['cPhone', 'estClientPhone', 'crPhone'].includes(t.id)) return;
    const v = t.value, n = map(v);
    if (n !== v) t.value = n;
  });
})();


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
