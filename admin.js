(() => {
  let admLang = 'ar';
  let csrfToken = '';
  let currentUser = 'admin';
  let contentData = null;
  let inquiriesData = [];
  let contentVersion = ''; // server-side content version, for optimistic save conflict detection
  let storagePersistent = null; // null = unknown; false = wiped on every redeploy
  let envManagedAuth = false;  // true = ADMIN_PASSWORD_HASH/SALT env vars own the password
  let mailEnabled = null;   // null = not fetched yet; drives the inquiries mail-off warning
  let mediaFiles = [];
  let isDirty = false;
  let activeMediaPickCallback = null;

  let pickerMap = null;
  let pickerMarker = null;
  let pickedLat = 30.2985;
  let pickedLng = 31.7442;
  let activeCoordCallback = null;

  const ADM_STRINGS = {
    ar: {
      auth_portal: 'بوابة الإدارة والتحكم الآمنة',
      auth_title: 'تسجيل دخول المسؤول',
      auth_sub: 'تحكم كامل في محتوى الموقع، الهوية، المشروعات، الخريطة، والمرفقات.',
      lbl_username: 'اسم المستخدم',
      lbl_password: 'كلمة المرور',
      btn_login: 'تسجيل الدخول الآمن',
      back_home: 'فتح الموقع الرئيسي',
      cms_sub: 'نظام الإدارة الشامل',
      grp_content: 'المحتوى',
      grp_system: 'الإعدادات',
      tab_inbox: 'الرسائل والمرفقات',
      tab_projects: 'إدارة المشروعات',
      tab_gallery: 'معرض قلب الموقع',
      tab_offers: 'العروض والباقات',
      tab_hero: 'الواجهة والرحلة والمؤسس',
      tab_services: 'القطاعات والخدمات',
      tab_contact: 'التواصل، السوشيال والفروع',
      tab_mail: 'البريد المباشر و Google Drive',
      tab_brand: 'الهوية، الأيقونة و SEO',
      tab_security: 'مكتبة الصور والأمان',
      preview_site: 'معاينة الموقع الحي',
      btn_logout: 'تسجيل الخروج',
      btn_save_all: 'حفظ ونشر التعديلات',
      kpi_new: 'رسائل جديدة',
      kpi_total: 'إجمالي الطلبات',
      kpi_projects: 'المشروعات النشطة',
      kpi_srv_br: 'الخدمات والفروع',
      inbox_heading: 'صندوق رسائل العملاء والملفات المرفقة',
      flt_all: 'الكل',
      flt_new: 'جديد',
      flt_contacted: 'تم التواصل',
      flt_archived: 'مؤرشف',
      btn_refresh: 'تحديث',
      proj_heading: 'معرض المشروعات وإحداثيات الخريطة التفاعلية',
      proj_sub: 'أضف وعدّل المشروعات بالعربية والإنجليزية وحدد موقعها على الخريطة بضغطة واحدة.',
      btn_add_proj: 'إضافة مشروع جديد',
      btn_quick_add: 'إضافة سريعة',
      qa_heading: 'إضافة سريعة للمشاريع',
      qa_sub: 'أضف كذا مشروع مرة واحدة بالصورة والاسم والمكان، وكمّل التفاصيل بعدها من زر التعديل. لازم تضغط حفظ الكل بعدها عشان التعديل يتنشر.',
      qa_add_row: 'صف جديد',
      qa_save: 'إضافة المشاريع',
      qa_cancel: 'إلغاء',
      qa_title_ar_ph: 'اسم المشروع بالعربي *',
      qa_title_en_ph: 'اسم المشروع بالإنجليزي',
      qa_loc_ar_ph: 'المكان بالعربي',
      qa_loc_en_ph: 'المكان بالإنجليزي',
      qa_photo: 'صورة',
      qa_err_title: 'اكتب اسم المشروع بالعربي في كل صف فيه صورة أو بيانات',
      qa_added: '✓ اتضافت المشاريع — اضغط حفظ الكل عشان تتنشر',
      gal_heading: 'معرض صور «من قلب الموقع»',
      btn_add_photo: 'إضافة صورة موقع',
      journey_heading: 'خطوات رحلة استكشاف الزائر (تظهر أسفل الواجهة الرئيسية)',
      btn_add_step: 'إضافة خطوة',
      hero_heading: 'القسم الافتتاحي الرئيسي (Hero — عربي / English)',
      founder_heading: 'قسم المؤسس (عربي صافي / English صافي)',
      sec_heading: 'القطاعات الهندسية وأيقونات Lucide',
      btn_add_sector: 'إضافة قطاع',
      srv_heading: 'الخدمات الهندسية وأيقونات Lucide',
      btn_add_service: 'إضافة خدمة',
      cnt_base_heading: 'الأرقام الأساسية للشريط العلوي وواتساب العائم',
      channels_heading: 'وسائل التواصل المعروضة (يمكنك إضافة تليجرام، خط ساخن، بريد إضافي...)',
      btn_add_channel: 'إضافة وسيلة تواصل',
      socials_heading: 'أيقونات منصات التواصل الاجتماعي (تظهر كأيقونات Lucide أنيقة فقط)',
      btn_add_social: 'إضافة أيقونة منصة',
      branches_heading: 'الفروع وإحداثياتها على الخريطة',
      btn_add_branch: 'إضافة فرع جديد',
      gdrive_heading: 'ربط المرفقات تلقائياً مع Google Drive',
      mail_heading: 'إعدادات البريد الإلكتروني المباشر (بدون فتح تطبيق البريد لدى العميل)',
      brand_toggles_heading: 'التحكم في الخواص التفاعلية والأنيميشن والمرفقات',
      brand_id_heading: 'الهوية البصرية الكاملة، الشعار، أيقونة المتصفح (Favicon)، والألوان',
      media_heading: 'مكتبة الصور والملفات المرفوعة',
      btn_upload_media: 'رفع صورة جديدة',
      sec_pass_heading: 'تغيير بيانات دخول المسؤول (الأمان)',
      lbl_new_user: 'اسم المستخدم',
      lbl_cur_pass: 'كلمة المرور الحالية',
      lbl_new_pass: 'كلمة المرور الجديدة (8+ أحرف)',
      btn_update_auth: 'تحديث بيانات الدخول',
      backup_heading: 'النسخ الاحتياطي والاستعادة',
      btn_export: 'تنزيل نسخة احتياطية كاملة (JSON)',
      btn_import: 'استيراد نسخة احتياطية (JSON)',
      btn_restore: 'استعادة آخر نسخة تلقائية على الخادم'
    },
    en: {
      auth_portal: 'Secure Management Portal',
      auth_title: 'Admin Sign In',
      auth_sub: 'Full control over site content, branding, projects, map, and client attachments.',
      lbl_username: 'Username',
      lbl_password: 'Password',
      btn_login: 'Secure Sign In',
      back_home: 'Open Main Website',
      cms_sub: 'Full Control CMS',
      grp_content: 'Content',
      grp_system: 'Settings',
      tab_inbox: 'Inbox & Attachments',
      tab_projects: 'Projects & Map',
      tab_gallery: 'Live Site Gallery',
      tab_offers: 'Offers & Packages',
      tab_hero: 'Hero, Journey & Founder',
      tab_services: 'Sectors & Services',
      tab_contact: 'Contact, Socials & Branches',
      tab_mail: 'Direct Email & Google Drive',
      tab_brand: 'Brand, Favicon & SEO',
      tab_security: 'Media Library & Security',
      preview_site: 'View Live Website',
      btn_logout: 'Sign Out',
      btn_save_all: 'Save & Publish Changes',
      kpi_new: 'New Inquiries',
      kpi_total: 'Total Inquiries',
      kpi_projects: 'Active Projects',
      kpi_srv_br: 'Services & Branches',
      inbox_heading: 'Client Inquiries & Uploaded Blueprints',
      flt_all: 'All',
      flt_new: 'New',
      flt_contacted: 'Contacted',
      flt_archived: 'Archived',
      btn_refresh: 'Refresh',
      proj_heading: 'Projects Portfolio & Map Coordinates',
      proj_sub: 'Add or edit bilingual projects and pin their exact locations on the world map.',
      btn_add_proj: 'Add New Project',
      btn_quick_add: 'Quick Add',
      qa_heading: 'Quick Add Projects',
      qa_sub: 'Add several projects at once with photo, name and location, then refine details from the edit button. Press Save All afterwards to publish.',
      qa_add_row: 'Add row',
      qa_save: 'Add projects',
      qa_cancel: 'Cancel',
      qa_title_ar_ph: 'Project name (Arabic) *',
      qa_title_en_ph: 'Project name (English)',
      qa_loc_ar_ph: 'Location (Arabic)',
      qa_loc_en_ph: 'Location (English)',
      qa_photo: 'Photo',
      qa_err_title: 'Enter the Arabic project name in every row that has a photo or data',
      qa_added: '✓ Projects added — press Save All to publish',
      gal_heading: 'From the Site Gallery',
      btn_add_photo: 'Add Site Photo',
      journey_heading: 'Visitor Discovery Journey Steps',
      btn_add_step: 'Add Step',
      hero_heading: 'Hero Section (Arabic / English)',
      founder_heading: 'Founder Section (Pure Arabic / Pure English)',
      sec_heading: 'Engineering Sectors & Lucide Icons',
      btn_add_sector: 'Add Sector',
      srv_heading: 'Engineering Services & Lucide Icons',
      btn_add_service: 'Add Service',
      cnt_base_heading: 'Primary Topbar Numbers & Floating WhatsApp',
      channels_heading: 'Displayed Contact Channels (Add Telegram, Hotline, Email...)',
      btn_add_channel: 'Add Contact Channel',
      socials_heading: 'Social Media Icon Links (Clean Lucide Icons Only)',
      btn_add_social: 'Add Social Icon',
      branches_heading: 'Branches & Map Coordinates',
      btn_add_branch: 'Add New Branch',
      gdrive_heading: 'Automatic Google Drive Sync for Client Attachments',
      mail_heading: 'Direct Server-Side Email Dispatch Settings',
      brand_toggles_heading: 'Interactive Features, Animations & Attachments Controls',
      brand_id_heading: 'Full Brand Identity, Logo, Browser Favicon & Colors',
      media_heading: 'Media Library & Uploaded Assets',
      btn_upload_media: 'Upload New Image',
      sec_pass_heading: 'Change Admin Credentials (Security)',
      lbl_new_user: 'Username',
      lbl_cur_pass: 'Current Password',
      lbl_new_pass: 'New Password (8+ chars)',
      btn_update_auth: 'Update Credentials',
      backup_heading: 'Backups & Restore',
      btn_export: 'Download Full Backup (JSON)',
      btn_import: 'Import Backup File (JSON)',
      btn_restore: 'Restore Last Server Auto-Backup'
    }
  };

  const LUCIDE_ICON_CHOICES = [
    { v: 'building-2', l: 'مبنى حديث (building-2)' },
    { v: 'briefcase', l: 'إداري / حقيبة (briefcase)' },
    { v: 'factory', l: 'مصنع / صناعي (factory)' },
    { v: 'store', l: 'تجاري / مول (store)' },
    { v: 'heart-pulse', l: 'طبي / صحي (heart-pulse)' },
    { v: 'landmark', l: 'خدمي / صرح (landmark)' },
    { v: 'compass', l: 'استشارات / بوصلة (compass)' },
    { v: 'pencil-ruler', l: 'تصميم هندسي (pencil-ruler)' },
    { v: 'hard-hat', l: 'تنفيذ وإشراف (hard-hat)' },
    { v: 'paint-roller', l: 'تشطيبات وديكور (paint-roller)' },
    { v: 'file-check-2', l: 'تراخيص ومصالحات (file-check-2)' },
    { v: 'map-pinned', l: 'مساحة ومواقع (map-pinned)' },
    { v: 'shield-check', l: 'تدعيم وأمان (shield-check)' },
    { v: 'layers', l: 'منشآت معدنية / طبقات (layers)' },
    { v: 'wrench', l: 'مرافق وصيانة (wrench)' },
    { v: 'route', l: 'طرق ورصف (route)' },
    { v: 'trees', l: 'لاندسكيب وحدائق (trees)' },
    { v: 'cpu', l: 'أنظمة ذكية (cpu)' },
    { v: 'globe-2', l: 'خريطة العالم (globe-2)' },
    { v: 'paperclip', l: 'مرفقات (paperclip)' },
    { v: 'smartphone', l: 'جوال (smartphone)' },
    { v: 'phone', l: 'هاتف (phone)' },
    { v: 'mail', l: 'بريد (mail)' },
    { v: 'message-circle', l: 'واتساب / محادثة (message-circle)' },
    { v: 'send', l: 'تليجرام / إرسال (send)' },
    { v: 'facebook', l: 'فيسبوك (facebook)' },
    { v: 'instagram', l: 'إنستجرام (instagram)' },
    { v: 'linkedin', l: 'لينكدإن (linkedin)' },
    { v: 'youtube', l: 'يوتيوب (youtube)' },
    { v: 'map-pin', l: 'موقع (map-pin)' }
  ];

  const APPS_SCRIPT_CODE = `// Life Building — Google Drive Sync (secure: checks a shared secret)
// 1) انسخ الكود ده في script.google.com
// 2) حط كود سري من عندك مكان YOUR-SECRET-HERE (ولازم نفس الكود يتحط في لوحة الإدارة)
// 3) Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone
var LB_SECRET = "YOUR-SECRET-HERE";
var LB_FOLDER_ID = ""; // اختياري: ID فولدر أساسي في درايف

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (String(data.secret || "") !== LB_SECRET) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "forbidden" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var parent = data.folderId || LB_FOLDER_ID ? DriveApp.getFolderById(data.folderId || LB_FOLDER_ID) : DriveApp.getRootFolder();
    var subName = ((data.clientName || "Client") + " - " + (data.inquiryId || Date.now())).replace(/[\\\\/:*?"<>|]/g, "-").slice(0, 120);
    var folder = parent.createFolder(subName);
    var outFiles = [];
    (data.files || []).forEach(function(f) {
      var bytes = Utilities.base64Decode(f.base64);
      var blob = Utilities.newBlob(bytes, f.mimeType || "application/octet-stream", f.name);
      var file = folder.createFile(blob);
      outFiles.push({ name: f.name, url: file.getUrl() });
    });
    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      folderUrl: folder.getUrl(),
      files: outFiles
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

  const authScreen = document.getElementById('authScreen');
  const adminShell = document.getElementById('adminShell');
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const unsavedIndicator = document.getElementById('unsavedIndicator');
  const admToast = document.getElementById('admToast');
  let toastTimer;

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function toast(msg) {
    if (!admToast) return;
    admToast.textContent = msg;
    admToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => admToast.classList.remove('show'), 3500);
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function iconSelectOptions(currentVal) {
    return LUCIDE_ICON_CHOICES.map(
      (opt) => `<option value="${esc(opt.v)}" ${opt.v === currentVal ? 'selected' : ''}>${esc(opt.l)}</option>`
    ).join('');
  }

  function applyAdminLanguage(lang) {
    admLang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const dict = ADM_STRINGS[lang];

    document.querySelectorAll('[data-adm-i18n]').forEach((el) => {
      const k = el.dataset.admI18n;
      if (dict[k]) el.textContent = dict[k];
    });
    const otherLang = lang === 'ar' ? 'English' : 'العربية';
    ['authLangBtn', 'admLangToggle'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.setAttribute('aria-label', otherLang);
        el.setAttribute('title', otherLang);
      }
    });

    const activeSide = document.querySelector('.side-link.active');
    if (activeSide && activeSide.dataset.i18nTab && dict[activeSide.dataset.i18nTab]) {
      document.getElementById('activeTabTitle').textContent = dict[activeSide.dataset.i18nTab];
    }

    const authBrand = document.getElementById('authBrandName');
    const sideBrand = document.getElementById('sideBrandText');
    if (lang === 'en') {
      if (authBrand) authBrand.innerHTML = 'LIFE <span>BUILDING</span>';
      if (sideBrand) sideBrand.innerHTML = 'LIFE <span>BUILDING</span>';
    } else {
      if (authBrand) authBrand.innerHTML = 'لايف <span>بيلدنج</span>';
      if (sideBrand) sideBrand.innerHTML = 'لايف <span>بيلدنج</span>';
    }

    markDirty(isDirty);
    refreshIcons();
  }

  document.getElementById('authLangBtn')?.addEventListener('click', () => {
    applyAdminLanguage(admLang === 'ar' ? 'en' : 'ar');
  });
  document.getElementById('admLangToggle')?.addEventListener('click', () => {
    applyAdminLanguage(admLang === 'ar' ? 'en' : 'ar');
  });

  /* ---- content language visibility: AR+EN together, or one language at a time ---- */
  const LANGMODE_KEY = 'lb_adm_langmode';
  let admLangMode = ['both', 'ar', 'en'].includes(localStorage.getItem(LANGMODE_KEY))
    ? localStorage.getItem(LANGMODE_KEY)
    : 'both';

  function langOfField(el) {
    if (!el || !el.dataset) return '';
    for (const k in el.dataset) {
      const v = el.dataset[k];
      if (typeof v === 'string' && /\.(ar|en)$/.test(v)) return v.slice(-2);
    }
    return '';
  }

  function applyLangMode() {
    if (langModeObserver) langModeObserver.disconnect();
    const mode = admLangMode;
    document.querySelectorAll('#admLangSeg [data-langmode]').forEach((b) => {
      const on = b.dataset.langmode === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    document.querySelectorAll('.content-panes .field, .adm-modal .field').forEach((field) => {
      const inputs = [...field.querySelectorAll('input, textarea, select')].filter((i) => langOfField(i));
      if (!inputs.length) return;
      const hasAr = inputs.some((i) => langOfField(i) === 'ar');
      const hasEn = inputs.some((i) => langOfField(i) === 'en');
      inputs.forEach((i) => {
        const l = langOfField(i);
        const hide = (mode === 'ar' && l === 'en') || (mode === 'en' && l === 'ar');
        i.classList.toggle('lang-hide', hide);
      });
      const hideWholeField = (mode === 'ar' && hasEn && !hasAr) || (mode === 'en' && hasAr && !hasEn);
      field.classList.toggle('lang-hide', hideWholeField);
      const label = field.querySelector(':scope > label');
      if (label) {
        if (!label.dataset.orig) label.dataset.orig = label.textContent;
        const orig = label.dataset.orig;
        const next =
          mode === 'ar'
            ? orig.replace(/\s*\(\s*عربي\s*\/\s*(EN|English)\s*\)/i, ' (عربي)')
            : mode === 'en'
              ? orig.replace(/\s*\(\s*عربي\s*\/\s*(EN|English)\s*\)/i, ' (English)')
              : orig;
        if (label.textContent !== next) label.textContent = next;
      }
    });
    if (langModeObserver) observeLangMode();
  }

  document.querySelectorAll('#admLangSeg [data-langmode]').forEach((b) => {
    b.addEventListener('click', () => {
      admLangMode = b.dataset.langmode;
      try { localStorage.setItem(LANGMODE_KEY, admLangMode); } catch (e) {}
      applyLangMode();
    });
  });

  let langModeTimer = null;
  let langModeObserver = null;
  function observeLangMode() {
    document.querySelectorAll('.content-panes, .adm-modal').forEach((el) => {
      langModeObserver.observe(el, { childList: true, subtree: true });
    });
  }
  langModeObserver = new MutationObserver(() => {
    clearTimeout(langModeTimer);
    langModeTimer = setTimeout(applyLangMode, 60);
  });
  observeLangMode();
  applyLangMode();

  function markDirty(dirty = true) {
    isDirty = dirty;
    if (!unsavedIndicator) return;
    if (dirty) {
      unsavedIndicator.textContent =
        admLang === 'ar' ? '● لديك تعديلات غير محفوظة — اضغط «حفظ ونشر»' : '● Unsaved changes — Click Save & Publish';
      unsavedIndicator.classList.add('dirty');
    } else {
      unsavedIndicator.textContent =
        admLang === 'ar' ? '✓ جميع التعديلات محفوظة ومنشورة' : '✓ All changes saved & live';
      unsavedIndicator.classList.remove('dirty');
    }
  }

  async function apiFetch(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    if (csrfToken && ['POST', 'PUT', 'PATCH', 'DELETE'].includes((options.method || 'GET').toUpperCase())) {
      headers['X-CSRF-Token'] = csrfToken;
    }
    const res = await fetch(url, { ...options, headers, credentials: 'same-origin' });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && url !== '/api/auth/login') {
      showLogin();
      throw new Error(data.error || 'Session expired');
    }
    if (!res.ok) {
      throw new Error(data.error || 'Request failed');
    }
    return data;
  }

  function getByPath(obj, pathStr) {
    return pathStr.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : ''), obj);
  }

  function setByPath(obj, pathStr, value) {
    const keys = pathStr.split('.');
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i];
      if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
      cur = cur[k];
    }
    cur[keys[keys.length - 1]] = value;
  }

  // --- Interactive Map Coordinate Picker ---
  const coordPickerModal = document.getElementById('coordPickerModal');
  const coordLiveReadout = document.getElementById('coordLiveReadout');

  function updatePickerPin(lat, lng, fly = false) {
    pickedLat = Number(Number(lat).toFixed(6));
    pickedLng = Number(Number(lng).toFixed(6));
    if (coordLiveReadout) {
      coordLiveReadout.textContent = `Lat: ${pickedLat}, Lng: ${pickedLng}`;
    }
    if (pickerMarker) pickerMarker.setLatLng([pickedLat, pickedLng]);
    if (fly && pickerMap) pickerMap.flyTo([pickedLat, pickedLng], 14, { duration: 1.1 });
  }

  function openCoordPicker(initialLat, initialLng, onConfirm) {
    activeCoordCallback = onConfirm;
    pickedLat = Number.isFinite(Number(initialLat)) && Number(initialLat) !== 0 ? Number(initialLat) : 30.2985;
    pickedLng = Number.isFinite(Number(initialLng)) && Number(initialLng) !== 0 ? Number(initialLng) : 31.7442;
    coordPickerModal.classList.add('open');

    setTimeout(() => {
      const mapEl = document.getElementById('adminPickerMap');
      if (!pickerMap && window.L && mapEl) {
        pickerMap = window.L.map(mapEl).setView([pickedLat, pickedLng], 12);
        window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(pickerMap);

        const pinIcon = window.L.divIcon({
          className: 'adm-map-pin-wrap',
          html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#A61C20;transform:rotate(-45deg);border:2.5px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.35)"></div>',
          iconSize: [28, 28],
          iconAnchor: [14, 28]
        });
        pickerMarker = window.L.marker([pickedLat, pickedLng], { icon: pinIcon, draggable: true }).addTo(pickerMap);
        pickerMarker.on('dragend', () => {
          const pos = pickerMarker.getLatLng();
          updatePickerPin(pos.lat, pos.lng, false);
        });
        pickerMap.on('click', (e) => updatePickerPin(e.latlng.lat, e.latlng.lng, false));
      } else if (pickerMap) {
        pickerMap.invalidateSize();
        pickerMap.setView([pickedLat, pickedLng], 13);
        updatePickerPin(pickedLat, pickedLng, false);
      }
      updatePickerPin(pickedLat, pickedLng, false);
    }, 80);
  }

  document.getElementById('coordSearchBtn')?.addEventListener('click', async () => {
    const raw = document.getElementById('coordSearchInput').value.trim();
    if (!raw) return;
    const coordMatch = raw.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    if (coordMatch) {
      updatePickerPin(Number(coordMatch[1]), Number(coordMatch[2]), true);
      toast('تم استخراج الإحداثيات بنجاح!');
      return;
    }
    try {
      const resp = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(raw)}`);
      const results = await resp.json();
      if (Array.isArray(results) && results[0]) {
        updatePickerPin(Number(results[0].lat), Number(results[0].lon), true);
      } else {
        toast('لم يتم العثور على الاسم — اضغط مباشرة على الخريطة.');
      }
    } catch {
      toast('اضغط مباشرة على الخريطة لتحديد الموقع.');
    }
  });

  document.getElementById('confirmCoordBtn')?.addEventListener('click', () => {
    if (activeCoordCallback) activeCoordCallback(pickedLat, pickedLng);
    coordPickerModal.classList.remove('open');
  });
  document.getElementById('closeCoordPicker')?.addEventListener('click', () => coordPickerModal.classList.remove('open'));
  document.getElementById('cancelCoordBtn')?.addEventListener('click', () => coordPickerModal.classList.remove('open'));

  // --- Auth Flow ---
  function showLogin() {
    authScreen.classList.remove('hidden');
    adminShell.classList.add('hidden');
    if (window.location.protocol === 'file:') {
      loginError.textContent =
        'تنبيه: أنت تفتح الملف مباشرة (file://). لتسجيل الدخول وإدارة الموقع، افتح الخادم عبر http://127.0.0.1:4173/admin أو شغّل start-global.bat';
      loginError.classList.add('show');
    }
    refreshIcons();
  }

  async function showDashboard(username) {
    currentUser = username || 'admin';
    document.getElementById('adminUserLabel').textContent = currentUser;
    document.getElementById('secNewUsername').value = currentUser;
    authScreen.classList.add('hidden');
    adminShell.classList.remove('hidden');
    refreshIcons();
    let me = {};
    try { me = await apiFetch('/api/auth/me'); } catch {}
    applyPerms(me);
    const P = me.perms || {};
    const ok = (k) => me.owner || P[k] === 'view' || P[k] === 'edit';
    const safe = (f) => Promise.resolve().then(f).catch(() => {});
    await Promise.all([
      ok('content') ? safe(loadSiteContent) : 0, ok('inquiries') ? safe(loadInquiries) : 0,
      ok('careers') ? safe(loadApplications) : 0, ok('careers') ? safe(loadJobs) : 0,
      ok('settings') ? safe(loadMailConfig) : 0, ok('settings') ? safe(loadAiConfig) : 0, ok('content') ? safe(loadMediaLibrary) : 0
    ]);
    if (me.owner) loadUsersAdmin();
  }

  const TAB_SECTION = { inbox: 'inquiries', careers: 'careers', projects: 'content', gallery: 'content', offers: 'content', 'hero-founder': 'content', 'services-sectors': 'content', 'contact-branches': 'content', 'brand-seo': 'content', 'direct-mail': 'settings', 'media-security': 'content' };
  function applyPerms(me) {
    const P = me.perms || {};
    let first = null;
    document.querySelectorAll('.side-link').forEach((l) => {
      const t = l.dataset.tab;
      if (t === 'users') { l.style.display = me.owner ? '' : 'none'; return; }
      const lvl = P[TAB_SECTION[t]];
      const show = me.owner || lvl === 'view' || lvl === 'edit';
      l.style.display = show ? '' : 'none';
      if (show && !first) first = l;
    });
    document.querySelectorAll('.tab-pane button.adm-btn-primary, #saveAllBtn').forEach((b) => { b.dataset.readonly = ''; });
    if (!me.owner) {
      const anyView = Object.values(P).includes('view') && !Object.values(P).includes('edit');
      document.body.classList.toggle('adm-viewonly', anyView);
      const sec = document.getElementById('tab-media-security');
      sec?.querySelectorAll('#secNewUsername, #secNewPassword, #secCurrentPassword').forEach((el) => el.closest('.panel-section, form, .field')?.classList.add('hidden'));
      const act = document.querySelector('.side-link.active');
      if (act && act.style.display === 'none' && first) first.click();
    }
  }

  const PERM_LBL = { none: 'مفيش وصول', view: 'عرض بس', edit: 'تعديل' };
  const SEC_LBL = { inquiries: 'الرسائل', careers: 'الوظائف', content: 'المحتوى والصور', settings: 'الإعدادات والبريد والـ AI' };
  let usersState = { users: [], roles: [], sections: [] };
  function esc2(s) { return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  async function loadUsersAdmin() {
    try { usersState = await apiFetch('/api/admin/users'); } catch { return; }
    const roleName = (id) => (usersState.roles.find((r) => r.id === id) || {}).name || id;
    document.getElementById('usersNote').textContent = 'تنبيه: على الخطة المجانية بيتم مسح البيانات مع كل تحديث للموقع، فممكن المستخدمين الجداد يتمسحوا. هنحل ده بتخزين دائم.';
    document.getElementById('usersList').innerHTML = usersState.users.length ? usersState.users.map((u) => `<div class="mini-row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid var(--line,#eee)"><b dir="ltr">${esc2(u.username)}</b><span>${esc2(roleName(u.roleId))}${u.disabled ? ' (موقوف)' : ''}</span><span style="flex:1"></span><button class="adm-btn" data-u="${u.id}" data-act="toggle">${u.disabled ? 'تفعيل' : 'إيقاف'}</button><button class="adm-btn" data-u="${u.id}" data-act="reset">كلمة سر جديدة</button><button class="adm-btn" data-u="${u.id}" data-act="del">حذف</button></div>`).join('') : '<p class="hint">لسه مفيش مستخدمين.</p>';
    document.getElementById('nuRole').innerHTML = usersState.roles.map((r) => `<option value="${esc2(r.id)}">${esc2(r.name)}</option>`).join('');
    renderRoles();
  }
  function renderRoles() {
    document.getElementById('rolesEditor').innerHTML = usersState.roles.map((r, i) => `<div class="role-card" data-i="${i}" style="border:1px solid var(--line,#ddd);border-radius:12px;padding:10px;margin-bottom:8px"><input class="rn" value="${esc2(r.name)}" style="width:100%;margin-bottom:8px">${usersState.sections.map((s) => `<label style="display:flex;justify-content:space-between;gap:8px;margin:4px 0"><span>${SEC_LBL[s] || s}</span><select data-s="${s}">${['none', 'view', 'edit'].map((p) => `<option value="${p}"${(r.perms || {})[s] === p ? ' selected' : ''}>${PERM_LBL[p]}</option>`).join('')}</select></label>`).join('')}<button class="adm-btn" data-del-role="${i}" style="margin-top:6px">حذف الدور</button></div>`).join('');
  }
  function readRoles() {
    return [...document.querySelectorAll('#rolesEditor .role-card')].map((c) => {
      const i = +c.dataset.i; const perms = {};
      c.querySelectorAll('select').forEach((s) => { perms[s.dataset.s] = s.value; });
      return { id: usersState.roles[i].id, name: c.querySelector('.rn').value.trim(), perms };
    });
  }
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    try {
      if (t.id === 'nuAdd') {
        const username = document.getElementById('nuName').value.trim();
        const r = await apiFetch('/api/admin/users', { method: 'POST', body: JSON.stringify({ username, roleId: document.getElementById('nuRole').value }) });
        document.getElementById('nuResult').innerHTML = `تم. كلمة السر المؤقتة (بتظهر مرة واحدة، ابعتها للشخص بنفسك): <b dir="ltr" style="user-select:all">${esc2(r.tempPassword)}</b>`;
        document.getElementById('nuName').value = ''; loadUsersAdmin();
      } else if (t.dataset.act) {
        const id = t.dataset.u; const u = usersState.users.find((x) => x.id === id);
        if (t.dataset.act === 'del') { if (!confirm('حذف المستخدم؟')) return; await apiFetch('/api/admin/users/' + id, { method: 'DELETE' }); }
        else if (t.dataset.act === 'toggle') await apiFetch('/api/admin/users/' + id, { method: 'PATCH', body: JSON.stringify({ disabled: !u.disabled }) });
        else { const r = await apiFetch('/api/admin/users/' + id, { method: 'PATCH', body: JSON.stringify({ resetPassword: true }) }); document.getElementById('nuResult').innerHTML = `كلمة السر الجديدة لـ ${esc2(u.username)}: <b dir="ltr" style="user-select:all">${esc2(r.tempPassword)}</b>`; }
        loadUsersAdmin();
      } else if (t.id === 'rolesAdd') { usersState.roles = readRoles(); usersState.roles.push({ id: 'r' + Date.now().toString(36), name: 'دور جديد', perms: {} }); renderRoles(); }
      else if (t.dataset.delRole !== undefined) { usersState.roles = readRoles(); usersState.roles.splice(+t.dataset.delRole, 1); renderRoles(); }
      else if (t.id === 'rolesSave') { await apiFetch('/api/admin/roles', { method: 'PUT', body: JSON.stringify({ roles: readRoles() }) }); toast('تم حفظ الأدوار'); loadUsersAdmin(); }
    } catch (err) { toast(err.message || 'حصل خطأ'); }
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (window.location.protocol === 'file:') {
      showLogin();
      return;
    }
    loginError.classList.remove('show');
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value;
    const btn = document.getElementById('loginBtn');
    btn.disabled = true;

    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      csrfToken = res.csrfToken;
      document.getElementById('loginPass').value = '';
      await showDashboard(res.username);
      toast(admLang === 'ar' ? 'مرحباً بك في لوحة تحكم لايف بيلدنج!' : 'Welcome to Life Building Admin!');
    } catch (err) {
      loginError.textContent = err.message;
      loginError.classList.add('show');
    } finally {
      btn.disabled = false;
    }
  });

  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    csrfToken = '';
    showLogin();
  });

  // --- Navigation Tabs ---
  const sideLinks = document.querySelectorAll('.side-link');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const activeTabTitle = document.getElementById('activeTabTitle');
  const adminSidebar = document.getElementById('adminSidebar');

  sideLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
      sideLinks.forEach((b) => b.classList.remove('active'));
      tabPanes.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`)?.classList.add('active');
      const k = btn.dataset.i18nTab;
      if (k && ADM_STRINGS[admLang][k]) {
        activeTabTitle.textContent = ADM_STRINGS[admLang][k];
      }
      adminSidebar.classList.remove('open');
    });
  });

  const admDrawerBackdrop = document.getElementById('admDrawerBackdrop');
  const setDrawerOpen = (open) => {
    adminSidebar?.classList.toggle('open', open);
    admDrawerBackdrop?.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  document.getElementById('mobileSideToggle')?.addEventListener('click', () => {
    setDrawerOpen(!adminSidebar.classList.contains('open'));
  });
  document.getElementById('closeMobileSide')?.addEventListener('click', () => setDrawerOpen(false));
  admDrawerBackdrop?.addEventListener('click', () => setDrawerOpen(false));

  // Sync bottom quick-nav bar on mobile
  document.querySelectorAll('[data-mob-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.mobTab;
      const sideBtn = document.querySelector(`.side-link[data-tab="${targetTab}"]`);
      if (sideBtn) sideBtn.click();
      document.querySelectorAll('.mob-nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  document.getElementById('mobNavMoreBtn')?.addEventListener('click', () => setDrawerOpen(true));

  // Close drawer backdrop whenever a sidebar link is clicked
  document.querySelectorAll('.side-link').forEach((link) => {
    link.addEventListener('click', () => {
      setDrawerOpen(false);
      const tab = link.dataset.tab;
      document.querySelectorAll('.mob-nav-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.mobTab === tab);
      });
    });
  });

  // --- Load & Save Content ---
  async function loadSiteContent() {
    contentData = await apiFetch('/api/content');
    try {
      const v = await apiFetch('/api/admin/content');
      contentVersion = v.version || '';
      storagePersistent = Boolean(v.persistent);
      envManagedAuth = Boolean(v.envManagedAuth);
    } catch { contentVersion = ''; }
    updateStorageNote();
    if (!Array.isArray(contentData.journeySteps)) contentData.journeySteps = [];
    if (!contentData.contact) contentData.contact = {};
    if (!Array.isArray(contentData.contact.channels)) contentData.contact.channels = [];
    if (!Array.isArray(contentData.contact.socials)) contentData.contact.socials = [];

    populateBoundInputs();
    renderJourneyStepsAdmin();
    renderStatsAdmin();
    renderProjectsAdmin();
    renderGalleryAdmin();
    renderOffersAdmin();
    renderSectorsAdmin();
    renderServicesAdmin();
    renderChannelsAdmin();
    renderSocialsAdmin();
    renderBranchesAdmin();
    updateKpis();
    refreshIcons();
    markDirty(false);
  }

  function populateBoundInputs() {
    document.querySelectorAll('[data-bind]').forEach((el) => {
      const val = getByPath(contentData, el.dataset.bind);
      el.value = val ?? '';
    });

    document.getElementById('previewHeroImg').src = contentData?.hero?.backgroundImage || '';
    document.getElementById('previewFounderImg').src = contentData?.founder?.image || '';
    document.getElementById('previewLogoImg').src = contentData?.settings?.logoUrl || '';
    document.getElementById('previewFaviconImg').src = contentData?.settings?.faviconUrl || contentData?.settings?.logoUrl || '';
    document.getElementById('sideLogoPreview').src = contentData?.settings?.logoUrl || 'assets/images/logo-mark.svg';

    document.getElementById('colorPrimaryPicker').value = contentData?.settings?.primaryColor || '#A61C20';
    document.getElementById('colorSecondaryPicker').value = contentData?.settings?.secondaryColor || '#1B282E';
    document.getElementById('colorAccentPicker').value = contentData?.settings?.accentColor || '#FF575C';

    const chkAnim = document.getElementById('chkEnableAnimations');
    const chkMap = document.getElementById('chkEnableMapJourney');
    const chkAtt = document.getElementById('chkEnableAttachments');
    if (chkAnim) chkAnim.checked = contentData?.settings?.enableAnimations !== false;
    if (chkMap) chkMap.checked = contentData?.settings?.enableMapJourney !== false;
    if (chkAtt) chkAtt.checked = contentData?.settings?.enableAttachments !== false;
  }

  document.getElementById('chkEnableAnimations')?.addEventListener('change', (e) => {
    setByPath(contentData, 'settings.enableAnimations', e.target.checked);
    markDirty(true);
  });
  document.getElementById('chkEnableMapJourney')?.addEventListener('change', (e) => {
    setByPath(contentData, 'settings.enableMapJourney', e.target.checked);
    markDirty(true);
  });
  document.getElementById('chkEnableAttachments')?.addEventListener('change', (e) => {
    setByPath(contentData, 'settings.enableAttachments', e.target.checked);
    markDirty(true);
  });

  document.querySelectorAll('[data-bind]').forEach((el) => {
    el.addEventListener('input', () => {
      if (!contentData) return;
      setByPath(contentData, el.dataset.bind, el.value);
      if (el.dataset.bind === 'hero.backgroundImage') document.getElementById('previewHeroImg').src = el.value;
      if (el.dataset.bind === 'founder.image') document.getElementById('previewFounderImg').src = el.value;
      if (el.dataset.bind === 'settings.logoUrl') {
        document.getElementById('previewLogoImg').src = el.value;
        document.getElementById('sideLogoPreview').src = el.value;
      }
      if (el.dataset.bind === 'settings.faviconUrl') document.getElementById('previewFaviconImg').src = el.value;
      markDirty(true);
    });
  });

  document.getElementById('colorPrimaryPicker')?.addEventListener('input', (e) => {
    document.getElementById('colorPrimaryText').value = e.target.value;
    setByPath(contentData, 'settings.primaryColor', e.target.value);
    markDirty(true);
  });
  document.getElementById('colorSecondaryPicker')?.addEventListener('input', (e) => {
    document.getElementById('colorSecondaryText').value = e.target.value;
    setByPath(contentData, 'settings.secondaryColor', e.target.value);
    markDirty(true);
  });
  document.getElementById('colorAccentPicker')?.addEventListener('input', (e) => {
    document.getElementById('colorAccentText').value = e.target.value;
    setByPath(contentData, 'settings.accentColor', e.target.value);
    markDirty(true);
  });

  function updateStorageNote() {
    const el = document.getElementById('storageNote');
    if (!el) return;
    const notes = [];
    if (storagePersistent === false) {
      notes.push(admLang === 'ar'
        ? '⚠️ التخزين الحالي مؤقت: بيانات الدخول والمحتوى والرسائل بتتمسح مع كل إعادة نشر. لما يتضاف قرص دائم (DATA_DIR) هتتحفظ تلقائياً.'
        : '⚠️ Storage is temporary: credentials, content and messages are wiped on every redeploy. They persist automatically once a permanent disk (DATA_DIR) is added.');
    }
    if (envManagedAuth) {
      notes.push(admLang === 'ar'
        ? 'ℹ️ بيانات الدخول مُدارة من متغيرات الاستضافة (ADMIN_PASSWORD_HASH) — التغيير من هنا مش هيتفعّل طالما المتغيرات مضبوطة.'
        : 'ℹ️ Sign-in credentials are managed by hosting env vars (ADMIN_PASSWORD_HASH); changes made here will not take effect while those are set.');
    }
    el.textContent = notes.join('\n');
  }

  async function saveAllContent() {
    const btn = document.getElementById('saveAllBtn');
    btn.disabled = true;
    try {
      const res = await apiFetch('/api/admin/content', {
        method: 'PUT',
        body: JSON.stringify({ ...contentData, __baseVersion: contentVersion })
      });
      if (res && res.version) contentVersion = res.version;
      markDirty(false);
      updateKpis();
      toast(admLang === 'ar' ? '✓ تم حفظ ونشر جميع التعديلات بنجاح!' : '✓ All changes saved & published live!');
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
    }
  }

  document.getElementById('saveAllBtn')?.addEventListener('click', saveAllContent);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      if (!adminShell.classList.contains('hidden')) {
        e.preventDefault();
        saveAllContent();
      }
    }
  });

  function updateKpis() {
    const newCount = inquiriesData.filter((i) => i.status === 'new').length;
    document.getElementById('kpiNewInq').textContent = String(newCount);
    document.getElementById('kpiTotalInq').textContent = String(inquiriesData.length);
    document.getElementById('kpiProjects').textContent = String(contentData?.projects?.length || 0);
    document.getElementById('kpiServicesBranches').textContent = `${contentData?.services?.length || 0} / ${contentData?.branches?.length || 0}`;

    const badge = document.getElementById('unreadBadge');
    if (newCount > 0) {
      badge.textContent = String(newCount);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // --- Image Upload ---
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function uploadImageFile(file) {
    if (!file) return null;
    const dataUrl = await fileToDataUrl(file);
    const res = await apiFetch('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ filename: file.name, dataUrl })
    });
    await loadMediaLibrary();
    toast('✓ تم رفع الصورة بأمان!');
    return res.url;
  }

  document.querySelectorAll('[data-upload-target]').forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const url = await uploadImageFile(file);
        setByPath(contentData, input.dataset.uploadTarget, url);
        populateBoundInputs();
        markDirty(true);
      } catch (err) {
        toast(err.message);
      }
      input.value = '';
    });
  });

  const mediaPickerModal = document.getElementById('mediaPickerModal');
  function openMediaPicker(onSelect) {
    activeMediaPickCallback = onSelect;
    const grid = document.getElementById('pickerMediaGrid');
    grid.innerHTML = mediaFiles
      .map(
        (f) => `
        <div class="media-card">
          <img src="${esc(f.url)}" alt="${esc(f.name)}" />
          <div class="media-card-foot">
            <code dir="ltr">${esc(f.name)}</code>
            <button type="button" class="adm-btn adm-btn-primary adm-btn-sm adm-btn-block" data-select-url="${esc(f.url)}">اختيار</button>
          </div>
        </div>`
      )
      .join('');
    grid.querySelectorAll('[data-select-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (activeMediaPickCallback) activeMediaPickCallback(btn.dataset.selectUrl);
        mediaPickerModal.classList.remove('open');
      });
    });
    mediaPickerModal.classList.add('open');
  }

  document.getElementById('closeMediaPicker')?.addEventListener('click', () => mediaPickerModal.classList.remove('open'));
  document.querySelectorAll('[data-pick-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pathKey = btn.dataset.pickTarget;
      openMediaPicker((url) => {
        setByPath(contentData, pathKey, url);
        populateBoundInputs();
        markDirty(true);
      });
    });
  });

  // --- 1. Inquiries Inbox (with Client Attachment Downloads & Drive Links) ---
  // --- Careers / applications ---
  // ---- Jobs management (careers portal content) ----
  let jobsData = [];

  async function loadJobs() {
    try {
      const res = await apiFetch('/api/admin/jobs');
      jobsData = res.jobs || [];
    } catch {
      jobsData = [];
    }
    renderJobs();
  }

  function jobPairText(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return (admLang === 'ar' ? obj.ar || obj.en : obj.en || obj.ar) || '';
  }

  function renderJobs() {
    const container = document.getElementById('jobsAdminList');
    if (!container) return;
    if (!jobsData.length) {
      container.innerHTML = `<p class="muted">${admLang === 'ar' ? 'لا توجد وظايف بعد.' : 'No jobs yet.'}</p>`;
      return;
    }
    container.innerHTML = jobsData
      .map((job) => {
        const closed = job.status === 'closed';
        return `
        <div class="inq-card" data-job-id="${esc(job.id)}">
          <div class="inq-top">
            <div>
              <strong>${esc(jobPairText(job.title))}</strong>
              <div class="muted">${esc(jobPairText(job.dept))} · ${esc(jobPairText(job.location))}</div>
            </div>
            <div class="inq-badges">
              <span class="tag-chip ${closed ? '' : 'new'}">${closed ? (admLang === 'ar' ? 'مغلقة' : 'Closed') : (admLang === 'ar' ? 'متاحة' : 'Open')}</span>
              <span class="tag-chip">${esc(jobPairText(job.type))}</span>
              ${job.code ? `<span class="tag-chip" dir="ltr">${esc(job.code)}</span>` : ''}
            </div>
          </div>
          <div class="inq-actions">
            <button type="button" class="adm-btn adm-btn-outline" data-job-edit="${esc(job.id)}">
              <i data-lucide="pencil" class="adm-ic"></i> ${admLang === 'ar' ? 'تعديل' : 'Edit'}
            </button>
            <button type="button" class="adm-icon-btn" data-job-del="${esc(job.id)}" aria-label="حذف" title="حذف">
              <i data-lucide="trash-2" class="adm-ic"></i>
            </button>
          </div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-job-edit]').forEach((btn) => {
      btn.addEventListener('click', () => openJobEditor(jobsData.find((j) => j.id === btn.dataset.jobEdit)));
    });
    container.querySelectorAll('[data-job-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm(admLang === 'ar' ? 'حذف الوظيفة نهائيًا من البوابة؟' : 'Delete this job from the portal?')) return;
        try {
          await apiFetch(`/api/admin/jobs/${encodeURIComponent(btn.dataset.jobDel)}`, { method: 'DELETE' });
          toast('✓ تم حذف الوظيفة');
          await loadJobs();
        } catch (err) { toast(err.message); }
      });
    });
    refreshLucide();
  }

  const jobEditorModal = document.getElementById('jobEditorModal');

  function openJobEditor(job) {
    const j = job || {};
    document.getElementById('jeId').value = j.id || '';
    document.getElementById('jeCode').value = j.code || '';
    document.getElementById('jeStatus').value = j.status === 'closed' ? 'closed' : 'open';
    document.getElementById('jeTypeAr').value = j.type?.ar || '';
    document.getElementById('jeTypeEn').value = j.type?.en || '';
    document.getElementById('jeTitleAr').value = j.title?.ar || '';
    document.getElementById('jeTitleEn').value = j.title?.en || '';
    document.getElementById('jeDeptAr').value = j.dept?.ar || '';
    document.getElementById('jeDeptEn').value = j.dept?.en || '';
    document.getElementById('jeLocAr').value = j.location?.ar || '';
    document.getElementById('jeLocEn').value = j.location?.en || '';
    document.getElementById('jeExpAr').value = j.exp?.ar || '';
    document.getElementById('jeExpEn').value = j.exp?.en || '';
    document.getElementById('jeSumAr').value = j.summary?.ar || '';
    document.getElementById('jeSumEn').value = j.summary?.en || '';
    document.getElementById('jeReqAr').value = (j.requirements?.ar || []).join('\n');
    document.getElementById('jeReqEn').value = (j.requirements?.en || []).join('\n');
    document.getElementById('jobModalHeading').textContent = j.id ? 'تحرير الوظيفة' : 'إضافة وظيفة جديدة';
    jobEditorModal.classList.add('open');
  }

  document.getElementById('addJobBtn')?.addEventListener('click', () => openJobEditor(null));
  document.getElementById('closeJobModal')?.addEventListener('click', () => jobEditorModal.classList.remove('open'));

  document.getElementById('jobEditorForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('jeId').value;
    const payload = {
      code: document.getElementById('jeCode').value.trim(),
      status: document.getElementById('jeStatus').value,
      type: { ar: document.getElementById('jeTypeAr').value.trim(), en: document.getElementById('jeTypeEn').value.trim() },
      title: { ar: document.getElementById('jeTitleAr').value.trim(), en: document.getElementById('jeTitleEn').value.trim() },
      dept: { ar: document.getElementById('jeDeptAr').value.trim(), en: document.getElementById('jeDeptEn').value.trim() },
      location: { ar: document.getElementById('jeLocAr').value.trim(), en: document.getElementById('jeLocEn').value.trim() },
      exp: { ar: document.getElementById('jeExpAr').value.trim(), en: document.getElementById('jeExpEn').value.trim() },
      summary: { ar: document.getElementById('jeSumAr').value.trim(), en: document.getElementById('jeSumEn').value.trim() },
      requirements: {
        ar: document.getElementById('jeReqAr').value.split('\n').map((x) => x.trim()).filter(Boolean),
        en: document.getElementById('jeReqEn').value.split('\n').map((x) => x.trim()).filter(Boolean)
      }
    };
    try {
      await apiFetch(id ? `/api/admin/jobs/${encodeURIComponent(id)}` : '/api/admin/jobs', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      jobEditorModal.classList.remove('open');
      toast('✓ تم حفظ الوظيفة');
      await loadJobs();
    } catch (err) { toast(err.message); }
  });

  let applicationsData = [];

  async function loadApplications() {
    try {
      const res = await apiFetch('/api/admin/applications');
      applicationsData = res.applications || [];
    } catch {
      applicationsData = [];
    }
    renderApplications();
    const badge = document.getElementById('unreadAppBadge');
    const fresh = applicationsData.filter((a) => a.status === 'new').length;
    if (badge) {
      badge.textContent = String(fresh);
      badge.classList.toggle('hidden', fresh === 0);
    }
  }

  const APP_STATUSES = [
    ['new', 'جديد', 'New'],
    ['reviewed', 'تمت المراجعة', 'Reviewed'],
    ['shortlisted', 'قائمة مختصرة', 'Shortlisted'],
    ['rejected', 'مرفوض', 'Rejected'],
    ['hired', 'تم التعيين', 'Hired']
  ];

  function renderApplications() {
    const container = document.getElementById('applicationsList');
    if (!container) return;
    const filter = document.getElementById('appFilterStatus')?.value || 'all';
    const list = applicationsData.filter((a) => filter === 'all' || a.status === filter);

    if (!list.length) {
      container.innerHTML = `<p class="muted">${admLang === 'ar' ? 'لا توجد طلبات توظيف مطابقة حالياً.' : 'No applications yet.'}</p>`;
      return;
    }

    container.innerHTML = list
      .map((item) => {
        const jobTitle = typeof item.jobTitle === 'object' ? item.jobTitle.ar || item.jobTitle.en : item.jobTitle || '';
        const cvHref = `/api/admin/applications/${encodeURIComponent(item.id)}/cv`;
        return `
        <div class="inq-card status-${esc(item.status)}" data-app-id="${esc(item.id)}">
          <div class="inq-top">
            <div>
              <strong>${esc(item.name)}</strong>
              <div class="muted" dir="ltr">${esc(item.phone || '—')} ${item.email ? `• ${esc(item.email)}` : ''}</div>
              <div class="muted">${esc(jobTitle)} ${item.jobCode ? `(${esc(item.jobCode)})` : ''}</div>
            </div>
            <div class="inq-badges">
              <span class="tag-chip ${item.status === 'new' ? 'new' : ''}">${esc(item.status)}</span>
              <span class="tag-chip">${new Date(item.createdAt).toLocaleString()}</span>
              ${item.emailDispatched ? '<span class="tag-chip">✓ إيميل</span>' : `<span class="tag-chip" style="background:#FBEFF0;color:#A61C20;border-color:#A61C20" title="${esc(item.emailError || 'لم يتم إرسال الإيميل')}">✗ الإيميل لم يصل${item.emailError ? ': ' + esc(String(item.emailError).slice(0, 90)) : ''}</span>`}
              ${Array.isArray(item.driveLinks) && item.driveLinks.length ? '<span class="tag-chip">✓ Drive</span>' : ''}
            </div>
          </div>
          <div class="muted">
            ${item.yearsExp ? `<strong>خبرة:</strong> ${esc(item.yearsExp)} · ` : ''}
            ${item.city ? `<strong>مدينة:</strong> ${esc(item.city)} · ` : ''}
            ${item.expectedSalary ? `<strong>راتب متوقع:</strong> ${esc(item.expectedSalary)} · ` : ''}
            ${item.noticePeriod ? `<strong>إخطار:</strong> ${esc(item.noticePeriod)}` : ''}
          </div>
          ${item.message ? `<p class="muted">${esc(item.message)}</p>` : ''}
          <div class="inq-actions">
            <a class="adm-btn adm-btn-outline" href="${cvHref}" target="_blank" rel="noopener">
              <i data-lucide="file-down" class="adm-ic"></i> CV
            </a>
            ${item.linkedin ? `<a class="adm-btn adm-btn-outline" href="${esc(item.linkedin)}" target="_blank" rel="noopener"><i data-lucide="link" class="adm-ic"></i> LinkedIn</a>` : ''}
            <select class="app-status" data-app-status="${esc(item.id)}">
              ${APP_STATUSES.map(([v, ar, en]) => `<option value="${v}" ${item.status === v ? 'selected' : ''}>${admLang === 'ar' ? ar : en}</option>`).join('')}
            </select>
            <button type="button" class="adm-icon-btn" data-app-del="${esc(item.id)}" aria-label="حذف" title="حذف">
              <i data-lucide="trash-2" class="adm-ic"></i>
            </button>
          </div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('[data-app-status]').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await apiFetch(`/api/admin/applications/${encodeURIComponent(sel.dataset.appStatus)}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value })
          });
          toast('✓ تم تحديث حالة الطلب');
          await loadApplications();
        } catch (err) { toast(err.message); }
      });
    });

    container.querySelectorAll('[data-app-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm(admLang === 'ar' ? 'حذف الطلب نهائيًا؟' : 'Delete this application?')) return;
        try {
          await apiFetch(`/api/admin/applications/${encodeURIComponent(btn.dataset.appDel)}`, { method: 'DELETE' });
          toast('✓ تم حذف الطلب');
          await loadApplications();
        } catch (err) { toast(err.message); }
      });
    });

    refreshLucide();
  }

  document.getElementById('refreshAppBtn')?.addEventListener('click', loadApplications);
  document.getElementById('appFilterStatus')?.addEventListener('change', renderApplications);
  document.getElementById('exportAppBtn')?.addEventListener('click', async () => {
    try {
      const data = await apiFetch('/api/admin/applications/export');
      const blob = new Blob([JSON.stringify(data.applications || [], null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `applications-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (err) { toast(err.message); }
  });

  async function loadInquiries() {
    const res = await apiFetch('/api/admin/inquiries');
    inquiriesData = res.inquiries || [];
    renderInquiries();
    updateKpis();
  }

  function renderInquiries() {
    const filter = document.getElementById('inqFilterStatus').value;
    const container = document.getElementById('inquiriesList');
    const list = inquiriesData.filter((i) => filter === 'all' || i.status === filter);

    if (mailEnabled === null) {
      apiFetch('/api/admin/mail-config').then((c) => { mailEnabled = Boolean(c.enabled); renderInquiries(); }).catch(() => { mailEnabled = true; });
    }
    const mailWarn = mailEnabled === false
      ? `<div style="background:#FFF7E6;border:1px solid #EAB308;color:#713F12;padding:10px 14px;border-radius:10px;margin-bottom:10px;font-size:.85rem">⚠️ ${admLang === 'ar' ? 'البريد المباشر غير مفعّل — الطلبات بتتحفظ هنا بس ومش بتوصل إيميل. فعّله من تبويب الإعدادات.' : 'Direct mail is off: inquiries are stored here only and no email is sent. Enable it in the Settings tab.'}</div>`
      : '';

    if (!list.length) {
      container.innerHTML = mailWarn + `<p class="muted">${admLang === 'ar' ? 'لا توجد رسائل مطابقة حالياً.' : 'No matching inquiries yet.'}</p>`;
      return;
    }

    container.innerHTML = mailWarn + list
      .map((item) => {
        const cleanWa = (item.phone || '').replace(/[^\d]/g, '');
        const waHref = cleanWa ? `https://wa.me/${cleanWa.startsWith('0') ? '2' + cleanWa : cleanWa}` : '';
        const atts = Array.isArray(item.attachments) ? item.attachments : [];
        return `
        <div class="inq-card status-${esc(item.status)}" data-id="${esc(item.id)}">
          <div class="inq-top">
            <div>
              <strong>${esc(item.name)}</strong>
              <div class="muted" dir="ltr">${esc(item.phone || '—')} ${item.email ? `• ${esc(item.email)}` : ''}</div>
            </div>
            <div class="inq-badges">
              <span class="tag-chip ${item.status === 'new' ? 'new' : ''}">${esc(item.status)}</span>
              <span class="tag-chip">${item.type === 'estimator' ? 'حاسبة المشروعات' : 'تواصل مباشر'}</span>
              ${item.driveSynced ? '<span class="tag-chip">✓ Google Drive</span>' : ''}
              <span class="tag-chip">${new Date(item.createdAt).toLocaleString()}</span>
            </div>
          </div>
          ${
            item.sector || item.service
              ? `<div class="muted"><strong>القطاع:</strong> ${esc(item.sector)} | <strong>الخدمة:</strong> ${esc(item.service)} | <strong>المساحة:</strong> ${esc(item.area)} م²</div>`
              : ''
          }
          ${item.message && item.message.trim() ? `<div class="inq-msg">${esc(item.message.trim())}</div>` : ''}
          ${item.chatTranscript ? `<div class="inq-msg" style="background:#FBEFF0"><strong>محادثة المساعد:</strong><br>${esc(item.chatTranscript).replace(/\n/g, '<br>')}</div>` : ''}
          ${
            atts.length || item.driveLink || item.driveFolderUrl
              ? `<div class="inq-attachments-box">
                  ${atts
                    .map((a) => {
                      const dlUrl = `/api/admin/attachments/${encodeURIComponent(a.storedName)}`;
                      const isPreviewable = /\.(jpe?g|png|webp|gif|pdf)$/i.test(a.storedName || a.originalName || '');
                      return `
                        <div class="att-pill-group">
                          <a href="${dlUrl}" class="att-download-pill">
                            <i data-lucide="download" class="adm-ic-xs"></i>
                            <span>${esc(a.originalName)} (${Math.max(1, Math.round((a.size || 0) / 1024))} KB)</span>
                          </a>
                          ${
                            isPreviewable
                              ? `<button type="button" class="att-preview-btn" data-att-preview="${dlUrl}?inline=1" data-att-dl="${dlUrl}" data-att-name="${esc(a.originalName)}">
                                  <i data-lucide="eye" class="adm-ic-xs"></i>
                                  <span>${admLang === 'ar' ? 'معاينة' : 'Preview'}</span>
                                </button>`
                              : ''
                          }
                        </div>`;
                    })
                    .join('')}
                  ${item.driveFolderUrl ? `<a href="${esc(item.driveFolderUrl)}" target="_blank" rel="noopener" class="att-download-pill">📁 Google Drive</a>` : ''}
                  ${item.driveLink ? `<a href="${esc(item.driveLink)}" target="_blank" rel="noopener" class="att-download-pill">🔗 رابط العميل</a>` : ''}
                </div>`
              : ''
          }
          <div class="inline-controls">
            <select class="inq-status-sel" data-inq-id="${esc(item.id)}">
              <option value="new" ${item.status === 'new' ? 'selected' : ''}>جديد / New</option>
              <option value="contacted" ${item.status === 'contacted' ? 'selected' : ''}>تم التواصل / Contacted</option>
              <option value="archived" ${item.status === 'archived' ? 'selected' : ''}>مؤرشف / Archived</option>
            </select>
            ${waHref ? `<a href="${esc(waHref)}" target="_blank" class="adm-btn adm-btn-outline adm-btn-sm">WhatsApp</a>` : ''}
            ${item.phone ? `<a href="tel:${esc(item.phone)}" class="adm-btn adm-btn-outline adm-btn-sm">Call</a>` : ''}
            <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-del-inq="${esc(item.id)}">حذف</button>
          </div>
        </div>`;
      })
      .join('');

    container.querySelectorAll('.inq-status-sel').forEach((sel) => {
      sel.addEventListener('change', async () => {
        await apiFetch(`/api/admin/inquiries/${encodeURIComponent(sel.dataset.inqId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: sel.value })
        });
        await loadInquiries();
        toast('تم تحديث الحالة.');
      });
    });

    container.querySelectorAll('[data-att-preview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openAttachmentPreview(btn.dataset.attPreview, btn.dataset.attDl, btn.dataset.attName);
      });
    });

    container.querySelectorAll('[data-del-inq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('هل أنت متأكد من حذف هذه الرسالة نهائياً؟')) return;
        await apiFetch(`/api/admin/inquiries/${encodeURIComponent(btn.dataset.delInq)}`, { method: 'DELETE' });
        await loadInquiries();
        toast('تم حذف الرسالة.');
      });
    });
    refreshIcons();
  }

  const attPreviewModal = document.getElementById('attachmentPreviewModal');
  const attPreviewStage = document.getElementById('attPreviewStage');
  const attPreviewTitle = document.getElementById('attPreviewTitle');
  const attPreviewDownloadBtn = document.getElementById('attPreviewDownloadBtn');

  function openAttachmentPreview(inlineUrl, downloadUrl, fileName) {
    if (!attPreviewModal || !attPreviewStage) return;
    if (attPreviewTitle) attPreviewTitle.textContent = fileName || 'معاينة المرفق';
    if (attPreviewDownloadBtn) attPreviewDownloadBtn.href = downloadUrl || inlineUrl;
    const isPdf = /\.pdf(\?|$)/i.test(inlineUrl) || /\.pdf$/i.test(fileName || '');
    if (isPdf) {
      attPreviewStage.innerHTML = `<iframe src="${esc(inlineUrl)}" class="att-preview-iframe" title="${esc(fileName)}"></iframe>`;
    } else {
      attPreviewStage.innerHTML = `<img src="${esc(inlineUrl)}" alt="${esc(fileName)}" class="att-preview-img" />`;
    }
    attPreviewModal.classList.add('open');
    refreshIcons();
  }

  document.getElementById('closeAttPreview')?.addEventListener('click', () => {
    attPreviewModal?.classList.remove('open');
    if (attPreviewStage) attPreviewStage.innerHTML = '';
  });
  attPreviewModal?.addEventListener('click', (e) => {
    if (e.target === attPreviewModal) {
      attPreviewModal.classList.remove('open');
      if (attPreviewStage) attPreviewStage.innerHTML = '';
    }
  });

  document.getElementById('inqFilterStatus')?.addEventListener('change', renderInquiries);
  document.getElementById('refreshInqBtn')?.addEventListener('click', loadInquiries);

  document.getElementById('exportInqBtn')?.addEventListener('click', async () => {
    try {
      const data = await apiFetch('/api/admin/inquiries/export');
      const blob = new Blob([JSON.stringify(data.inquiries || [], null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `inquiries-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (err) { toast(err.message); }
  });

  document.getElementById('importInqBtn')?.addEventListener('click', () => document.getElementById('importInqFile')?.click());

  document.getElementById('importInqFile')?.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const result = await apiFetch('/api/admin/inquiries/import', { method: 'POST', body: JSON.stringify(parsed) });
      toast(`✓ تم استيراد ${result.added || 0} رسالة — الإجمالي ${result.total || 0}`);
      await loadInquiries();
    } catch (err) { toast(err.message); }
    e.target.value = '';
  });

  // --- 2. Journey Steps ---
  function renderJourneyStepsAdmin() {
    const list = contentData?.journeySteps || [];
    const el = document.getElementById('journeyAdminList');
    if (!el) return;
    el.innerHTML = list
      .map(
        (js, i) => `
        <div class="stack-row">
          <div class="stack-row-head">
            <strong>خطوة #${i + 1}</strong>
            <div class="inline-controls">
              <select data-js-i="${i}" data-js-k="icon">${iconSelectOptions(js.icon || 'compass')}</select>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-js-del="${i}">حذف</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>العنوان (عربي / English)</label>
              <div class="split-2">
                <input type="text" value="${esc(js.title?.ar)}" data-js-i="${i}" data-js-k="title.ar" />
                <input type="text" dir="ltr" value="${esc(js.title?.en)}" data-js-i="${i}" data-js-k="title.en" />
              </div>
            </div>
            <div class="field">
              <label>الوصف + القسم المستهدف</label>
              <div class="split-2">
                <input type="text" value="${esc(js.sub?.ar)}" data-js-i="${i}" data-js-k="sub.ar" placeholder="عربي" />
                <input type="text" dir="ltr" value="${esc(js.sub?.en)}" data-js-i="${i}" data-js-k="sub.en" placeholder="English" />
              </div>
            </div>
            <div class="field">
              <label>الرابط المستهدف (#founder, #services, #map-journey, #estimator)</label>
              <input type="text" dir="ltr" value="${esc(js.target)}" data-js-i="${i}" data-js-k="target" />
            </div>
          </div>
        </div>`
      )
      .join('');

    el.querySelectorAll('[data-js-i]').forEach((inp) => {
      const evt = inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(evt, () => {
        setByPath(contentData.journeySteps[Number(inp.dataset.jsI)], inp.dataset.jsK, inp.value);
        markDirty(true);
      });
    });
    el.querySelectorAll('[data-js-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        contentData.journeySteps.splice(Number(btn.dataset.jsDel), 1);
        renderJourneyStepsAdmin();
        markDirty(true);
      });
    });
  }

  document.getElementById('addJourneyStepBtn')?.addEventListener('click', () => {
    contentData.journeySteps.push({
      id: `js_${Date.now()}`,
      icon: 'compass',
      target: '#projects',
      title: { ar: 'خطوة جديدة', en: 'New Step' },
      sub: { ar: 'وصف قصير', en: 'Short subtitle' }
    });
    renderJourneyStepsAdmin();
    markDirty(true);
  });

  // --- 3. Projects Manager (Unlimited Projects + Up to 8 Animated Slides per Project) ---
  const projectEditorModal = document.getElementById('projectEditorModal');
  const projectEditorForm = document.getElementById('projectEditorForm');
  let peSlidesDraft = [];

  function renderPeSlidesDraft() {
    const listEl = document.getElementById('peSlidesList');
    const addBtn = document.getElementById('peAddSlideBtn');
    const addLbl = document.getElementById('peAddSlideLabel');
    if (!listEl) return;

    if (addLbl) addLbl.textContent = `إضافة صورة (${peSlidesDraft.length}/8)`;
    if (addBtn) addBtn.disabled = peSlidesDraft.length >= 8;

    if (!peSlidesDraft.length) {
      listEl.innerHTML = `<p class="muted" style="font-size:0.84rem;">لا توجد صور إضافية بعد. اضغط «إضافة صورة» لإضافة حتى 8 صور متحركة بتعليقاتها.</p>`;
      return;
    }

    listEl.innerHTML = peSlidesDraft
      .map(
        (sl, sIdx) => `
        <div class="pe-slide-row">
          <div class="pe-slide-head">
            <strong>صورة #${sIdx + 1}</strong>
            <div class="inline-controls">
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-pesl-del="${sIdx}" title="حذف">
                <i data-lucide="trash-2" class="adm-ic-xs"></i>
              </button>
            </div>
          </div>
          <div class="img-picker-row">
            <img src="${esc(sl.image)}" alt="" class="thumb-preview" data-pesl-prev="${sIdx}" />
            <input type="text" dir="ltr" value="${esc(sl.image)}" data-pesl-url="${sIdx}" placeholder="assets/images/..." />
            <label class="adm-btn adm-btn-outline adm-btn-sm upload-trigger">
              <i data-lucide="upload" class="adm-ic-xs"></i>
              <span>رفع</span>
              <input type="file" data-pesl-file="${sIdx}" accept="image/jpeg,image/png,image/webp" hidden />
            </label>
            <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" data-pesl-pick="${sIdx}">المكتبة</button>
          </div>
          <div class="split-2">
            <input type="text" value="${esc(sl.caption?.ar || '')}" data-pesl-cap-ar="${sIdx}" placeholder="تعليق الصورة بالعربية..." />
            <input type="text" dir="ltr" value="${esc(sl.caption?.en || '')}" data-pesl-cap-en="${sIdx}" placeholder="Photo caption in English..." />
          </div>
        </div>`
      )
      .join('');

    listEl.querySelectorAll('[data-pesl-url]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.peslUrl);
        peSlidesDraft[i].image = inp.value;
        const prev = listEl.querySelector(`[data-pesl-prev="${i}"]`);
        if (prev) prev.src = inp.value;
      });
    });
    listEl.querySelectorAll('[data-pesl-cap-ar]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.peslCapAr);
        peSlidesDraft[i].caption = peSlidesDraft[i].caption || { ar: '', en: '' };
        peSlidesDraft[i].caption.ar = inp.value;
      });
    });
    listEl.querySelectorAll('[data-pesl-cap-en]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const i = Number(inp.dataset.peslCapEn);
        peSlidesDraft[i].caption = peSlidesDraft[i].caption || { ar: '', en: '' };
        peSlidesDraft[i].caption.en = inp.value;
      });
    });
    listEl.querySelectorAll('[data-pesl-file]').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        if (!file) return;
        const i = Number(inp.dataset.peslFile);
        try {
          const url = await uploadImageFile(file);
          peSlidesDraft[i].image = url;
          renderPeSlidesDraft();
        } catch (err) { toast(err.message); }
        inp.value = '';
      });
    });
    listEl.querySelectorAll('[data-pesl-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const i = Number(btn.dataset.peslPick);
        openMediaPicker((url) => {
          peSlidesDraft[i].image = url;
          renderPeSlidesDraft();
        });
      });
    });
    listEl.querySelectorAll('[data-pesl-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        peSlidesDraft.splice(Number(btn.dataset.peslDel), 1);
        renderPeSlidesDraft();
      });
    });
    refreshIcons();
  }

  document.getElementById('peAddSlideBtn')?.addEventListener('click', () => {
    if (peSlidesDraft.length >= 8) {
      toast('الحد الأقصى 8 صور لكل مشروع.');
      return;
    }
    peSlidesDraft.push({
      image: document.getElementById('peImage')?.value.trim() || 'assets/images/real/model-276-1.jpg',
      caption: { ar: '', en: '' }
    });
    renderPeSlidesDraft();
  });

  function renderProjectsAdmin() {
    const list = contentData?.projects || [];
    const el = document.getElementById('projectsAdminList');
    el.innerHTML = list
      .map(
        (p, idx) => {
          const slidesCount = Array.isArray(p.slides) && p.slides.length ? p.slides.length : 1;
          return `
        <div class="admin-item-card">
          <img src="${esc(p.image)}" alt="${esc(p.title?.ar)}" />
          <div class="admin-item-body">
            <span class="tag-chip">${esc(p.country?.ar || 'مصر')} • ${esc(p.badge?.ar)} • ${esc(p.location?.ar)} • ${slidesCount} صور</span>
            <h4>${esc(p.title?.ar)}</h4>
            <p class="muted">${esc(p.summary?.ar)}</p>
            <small class="muted" dir="ltr">${p.lat ? `${p.lat}, ${p.lng}` : '—'}</small>
            <div class="admin-item-actions">
              <button type="button" class="adm-btn adm-btn-primary adm-btn-sm" data-edit-proj="${idx}">تعديل والصور</button>
              <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" data-move-proj="${idx}" data-dir="-1">↑</button>
              <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" data-move-proj="${idx}" data-dir="1">↓</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-del-proj="${idx}">حذف</button>
            </div>
          </div>
        </div>`;
        }
      )
      .join('');

    el.querySelectorAll('[data-edit-proj]').forEach((b) => b.addEventListener('click', () => openProjectEditor(Number(b.dataset.editProj))));
    el.querySelectorAll('[data-move-proj]').forEach((b) =>
      b.addEventListener('click', () => {
        const i = Number(b.dataset.moveProj);
        const j = i + Number(b.dataset.dir);
        if (j < 0 || j >= contentData.projects.length) return;
        [contentData.projects[i], contentData.projects[j]] = [contentData.projects[j], contentData.projects[i]];
        renderProjectsAdmin();
        markDirty(true);
      })
    );
    el.querySelectorAll('[data-del-proj]').forEach((b) =>
      b.addEventListener('click', () => {
        if (!confirm('حذف هذا المشروع؟')) return;
        contentData.projects.splice(Number(b.dataset.delProj), 1);
        renderProjectsAdmin();
        markDirty(true);
      })
    );
  }

  function openProjectEditor(idx) {
    const isNew = idx === -1;
    const p = isNew
      ? {
          id: `p_${Date.now()}`,
          category: 'residential',
          lat: 30.2985,
          lng: 31.7442,
          zoom: 14,
          image: 'assets/images/real/model-276-1.jpg',
          badge: { ar: 'سكني', en: 'Residential' },
          location: { ar: 'العاشر من رمضان', en: '10th of Ramadan City' },
          country: { ar: 'مصر', en: 'Egypt' },
          title: { ar: '', en: '' },
          summary: { ar: '', en: '' },
          fullDesc: { ar: '', en: '' },
          specs: { ar: [], en: [] }
        }
      : contentData.projects[idx];

    document.getElementById('projModalHeading').textContent = isNew ? 'إضافة مشروع جديد' : 'تعديل المشروع والموقع';
    document.getElementById('peIndex').value = String(idx);
    document.getElementById('peCategory').value = p.category || 'residential';
    document.getElementById('peBadgeAr').value = p.badge?.ar || '';
    document.getElementById('peBadgeEn').value = p.badge?.en || '';
    document.getElementById('peLocAr').value = p.location?.ar || '';
    document.getElementById('peCountryAr').value = p.country?.ar || 'مصر';
    document.getElementById('peCountryEn').value = p.country?.en || 'Egypt';
    document.getElementById('peYear').value = p.year || '';
    document.getElementById('peAreaAr').value = p.area?.ar || '';
    document.getElementById('peAreaEn').value = p.area?.en || '';
    document.getElementById('peStatusAr').value = p.status?.ar || '';
    document.getElementById('peStatusEn').value = p.status?.en || '';
    document.getElementById('peClientAr').value = p.client?.ar || '';
    document.getElementById('peClientEn').value = p.client?.en || '';
    document.getElementById('peLocEn').value = p.location?.en || '';
    document.getElementById('peTitleAr').value = p.title?.ar || '';
    document.getElementById('peTitleEn').value = p.title?.en || '';
    document.getElementById('peSumAr').value = p.summary?.ar || '';
    document.getElementById('peSumEn').value = p.summary?.en || '';
    document.getElementById('peFullAr').value = p.fullDesc?.ar || '';
    document.getElementById('peFullEn').value = p.fullDesc?.en || '';
    const fillChecks = (elId, list, sel) => {
      document.getElementById(elId).innerHTML = (list || []).map((x) => `<label style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" value="${esc2(x.id)}"${sel.includes(x.id) ? ' checked' : ''}> ${esc2((x.title && (x.title.ar || x.title.en)) || x.id)}</label>`).join('');
    };
    fillChecks('peSectorIds', contentData.sectors, p.sectorIds || []);
    fillChecks('peServiceIds', contentData.services, p.serviceIds || []);
    document.getElementById('peSpecsAr').value = (p.specs?.ar || []).join('\n');
    document.getElementById('peSpecsEn').value = (p.specs?.en || []).join('\n');
    document.getElementById('peLat').value = p.lat ?? 30.2985;
    document.getElementById('peLng').value = p.lng ?? 31.7442;
    document.getElementById('peImage').value = p.image || '';
    document.getElementById('pePreviewImg').src = p.image || '';

    peSlidesDraft = Array.isArray(p.slides) && p.slides.length
      ? p.slides.slice(0, 8).map((s) => ({
          image: s.image || '',
          caption: { ar: s.caption?.ar || '', en: s.caption?.en || '' }
        }))
      : p.image
      ? [{ image: p.image, caption: { ar: p.summary?.ar || '', en: p.summary?.en || '' } }]
      : [];
    renderPeSlidesDraft();

    projectEditorModal.classList.add('open');
    refreshIcons();
  }

  document.getElementById('peOpenMapPickerBtn')?.addEventListener('click', () => {
    const lat = Number(document.getElementById('peLat').value) || 30.2985;
    const lng = Number(document.getElementById('peLng').value) || 31.7442;
    openCoordPicker(lat, lng, (newLat, newLng) => {
      document.getElementById('peLat').value = String(newLat);
      document.getElementById('peLng').value = String(newLng);
    });
  });

  document.getElementById('addProjectBtn')?.addEventListener('click', () => openProjectEditor(-1));

  // Quick Add Projects (bulk intake)
  const quickAddModal = document.getElementById('quickAddModal');
  const qaRows = document.getElementById('qaRows');
  const qaT = (k) => ADM_STRINGS[admLang]?.[k] || ADM_STRINGS.ar[k] || k;
  const QA_CATS = [
    { v: 'residential', ar: 'سكني', en: 'Residential' },
    { v: 'commercial', ar: 'تجاري وإداري', en: 'Commercial & Admin' },
    { v: 'finishing', ar: 'تشطيبات', en: 'Finishing' }
  ];

  function qaAddRow() {
    const row = document.createElement('div');
    row.className = 'qa-row';
    row.innerHTML = `
      <button type="button" class="qa-photo" title="${esc(qaT('qa_photo'))}">
        <i data-lucide="image-plus"></i>
        <input type="file" accept="image/jpeg,image/png,image/webp" hidden />
      </button>
      <div class="qa-fields">
        <input type="text" class="qa-title-ar" placeholder="${esc(qaT('qa_title_ar_ph'))}" />
        <input type="text" class="qa-title-en" dir="ltr" placeholder="${esc(qaT('qa_title_en_ph'))}" />
        <input type="text" class="qa-loc-ar" placeholder="${esc(qaT('qa_loc_ar_ph'))}" />
        <input type="text" class="qa-loc-en" dir="ltr" placeholder="${esc(qaT('qa_loc_en_ph'))}" />
        <select class="qa-cat">${QA_CATS.map((c) => `<option value="${c.v}">${esc(admLang === 'ar' ? c.ar : c.en)}</option>`).join('')}</select>
      </div>
      <button type="button" class="qa-remove" aria-label="Remove">&times;</button>`;
    const fileInput = row.querySelector('input[type=file]');
    const photoBtn = row.querySelector('.qa-photo');
    photoBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      row._file = f;
      photoBtn.innerHTML = `<img src="${URL.createObjectURL(f)}" alt="" />`;
      photoBtn.appendChild(fileInput);
    });
    row.querySelector('.qa-remove').addEventListener('click', () => row.remove());
    qaRows.appendChild(row);
    refreshIcons();
  }

  function openQuickAdd() {
    qaRows.innerHTML = '';
    qaAddRow();
    qaAddRow();
    qaAddRow();
    quickAddModal.classList.add('open');
  }

  document.getElementById('quickAddProjectsBtn')?.addEventListener('click', openQuickAdd);
  document.getElementById('qaAddRowBtn')?.addEventListener('click', qaAddRow);
  document.getElementById('closeQuickAddModal')?.addEventListener('click', () => quickAddModal.classList.remove('open'));
  document.getElementById('cancelQuickAddModal')?.addEventListener('click', () => quickAddModal.classList.remove('open'));

  document.getElementById('qaSaveBtn')?.addEventListener('click', async () => {
    const rows = [...qaRows.querySelectorAll('.qa-row')];
    const newProjects = [];
    for (const row of rows) {
      const titleAr = row.querySelector('.qa-title-ar').value.trim();
      const hasData = titleAr || row._file || row.querySelector('.qa-title-en').value.trim() || row.querySelector('.qa-loc-ar').value.trim();
      if (!hasData) continue;
      if (!titleAr) {
        toast(qaT('qa_err_title'));
        return;
      }
      let imageUrl = '';
      if (row._file) {
        try {
          imageUrl = await uploadImageFile(row._file);
        } catch (err) {
          toast(err.message);
          return;
        }
      }
      const titleEn = row.querySelector('.qa-title-en').value.trim();
      const locAr = row.querySelector('.qa-loc-ar').value.trim();
      const locEn = row.querySelector('.qa-loc-en').value.trim();
      const cat = QA_CATS.find((c) => c.v === row.querySelector('.qa-cat').value) || QA_CATS[0];
      newProjects.push({
        id: `p_${Date.now()}_${newProjects.length}`,
        category: cat.v,
        lat: 30.2985,
        lng: 31.7442,
        zoom: 14,
        image: imageUrl || 'assets/images/hero-architecture.jpg',
        badge: { ar: cat.ar, en: cat.en },
        location: { ar: locAr, en: locEn },
        country: { ar: 'مصر', en: 'Egypt' },
        title: { ar: titleAr, en: titleEn },
        summary: { ar: '', en: '' },
        fullDesc: { ar: '', en: '' },
        specs: { ar: [], en: [] },
        slides: imageUrl ? [{ image: imageUrl, caption: { ar: titleAr, en: titleEn } }] : []
      });
    }
    if (!newProjects.length) {
      quickAddModal.classList.remove('open');
      return;
    }
    contentData.projects = contentData.projects || [];
    contentData.projects.push(...newProjects);
    renderProjectsAdmin();
    markDirty(true);
    quickAddModal.classList.remove('open');
    toast(qaT('qa_added'));
  });
  document.getElementById('closeProjModal')?.addEventListener('click', () => projectEditorModal.classList.remove('open'));
  document.getElementById('cancelProjModal')?.addEventListener('click', () => projectEditorModal.classList.remove('open'));
  document.getElementById('peImage')?.addEventListener('input', (e) => { document.getElementById('pePreviewImg').src = e.target.value; });
  document.getElementById('peUploadFile')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageFile(file);
      document.getElementById('peImage').value = url;
      document.getElementById('pePreviewImg').src = url;
    } catch (err) { toast(err.message); }
    e.target.value = '';
  });
  document.getElementById('pePickMediaBtn')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      document.getElementById('peImage').value = url;
      document.getElementById('pePreviewImg').src = url;
    });
  });

  projectEditorForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const idx = Number(document.getElementById('peIndex').value);
    const existingId = idx >= 0 ? contentData.projects[idx].id : `proj_${Date.now()}`;
    const latVal = parseFloat(document.getElementById('peLat').value);
    const lngVal = parseFloat(document.getElementById('peLng').value);
    const cleanSlides = peSlidesDraft
      .filter((s) => s && s.image && s.image.trim())
      .slice(0, 8)
      .map((s) => ({
        image: s.image.trim(),
        caption: { ar: (s.caption?.ar || '').trim(), en: (s.caption?.en || '').trim() }
      }));
    const mainImg = document.getElementById('peImage').value.trim() || cleanSlides[0]?.image || 'assets/images/real/model-276-1.jpg';
    const obj = {
      id: existingId,
      category: document.getElementById('peCategory').value,
      lat: Number.isFinite(latVal) ? latVal : 30.2985,
      lng: Number.isFinite(lngVal) ? lngVal : 31.7442,
      zoom: 14,
      image: mainImg,
      slides: cleanSlides.length ? cleanSlides : [{ image: mainImg, caption: { ar: document.getElementById('peSumAr').value.trim(), en: document.getElementById('peSumEn').value.trim() } }],
      badge: { ar: document.getElementById('peBadgeAr').value.trim(), en: document.getElementById('peBadgeEn').value.trim() },
      location: { ar: document.getElementById('peLocAr').value.trim(), en: document.getElementById('peLocEn').value.trim() },
      year: document.getElementById('peYear').value.trim(),
      area: { ar: document.getElementById('peAreaAr').value.trim(), en: document.getElementById('peAreaEn').value.trim() },
      status: { ar: document.getElementById('peStatusAr').value.trim(), en: document.getElementById('peStatusEn').value.trim() },
      client: { ar: document.getElementById('peClientAr').value.trim(), en: document.getElementById('peClientEn').value.trim() },
      country: {
        ar: document.getElementById('peCountryAr').value.trim() || 'مصر',
        en: document.getElementById('peCountryEn').value.trim() || 'Egypt'
      },
      title: { ar: document.getElementById('peTitleAr').value.trim(), en: document.getElementById('peTitleEn').value.trim() },
      summary: { ar: document.getElementById('peSumAr').value.trim(), en: document.getElementById('peSumEn').value.trim() },
      fullDesc: { ar: document.getElementById('peFullAr').value.trim(), en: document.getElementById('peFullEn').value.trim() },
      sectorIds: [...document.querySelectorAll('#peSectorIds input:checked')].map((i) => i.value),
      serviceIds: [...document.querySelectorAll('#peServiceIds input:checked')].map((i) => i.value),
      specs: {
        ar: document.getElementById('peSpecsAr').value.split('\n').map((s) => s.trim()).filter(Boolean),
        en: document.getElementById('peSpecsEn').value.split('\n').map((s) => s.trim()).filter(Boolean)
      }
    };
    if (idx === -1) contentData.projects.unshift(obj);
    else contentData.projects[idx] = obj;

    projectEditorModal.classList.remove('open');
    renderProjectsAdmin();
    markDirty(true);
  });

  // --- 4. Gallery, Stats, Sectors, Services ---

  // ---- Offers & packages (v25.10.3) ----
  function offerBtnSlot(o, i) {
    if (!Array.isArray(o.buttons)) o.buttons = [];
    while (o.buttons.length < 2) o.buttons.push({ enabled: false, type: 'link', label: { ar: '', en: '' }, link: '' });
    return o.buttons[i];
  }

  function renderOffersAdmin() {
    if (!Array.isArray(contentData.offers)) contentData.offers = [];
    const list = contentData.offers;
    const el = document.getElementById('offersAdminList');
    if (!el) return;
    if (!contentData.sliderConfig || typeof contentData.sliderConfig !== 'object') contentData.sliderConfig = { showWhy: true, autoProjects: true, projectCount: 3 };
    const sc = contentData.sliderConfig;
    let cfgEl = document.getElementById('sliderCfgBox');
    if (!cfgEl) {
      cfgEl = document.createElement('div');
      cfgEl.id = 'sliderCfgBox';
      cfgEl.className = 'admin-item-card';
      el.parentNode.insertBefore(cfgEl, el);
    }
    cfgEl.innerHTML = `
      <div class="admin-item-body">
        <b>شرائح السلايدر الثابتة</b>
        <p class="hint">السلايدر = شريحة "لماذا لايف بيلدنج" ← أحدث المشاريع (تلقائي) ← عروضك بالأسفل. تحكّم في كل جزء من هنا، وأضف أي شريحة جديدة بزر "إضافة عرض" (صورة وعنوان ونص وزرّين).</p>
        <label class="adm-check"><input type="checkbox" id="sc-why" ${sc.showWhy !== false ? 'checked' : ''}/> <span>إظهار شريحة "لماذا لايف بيلدنج"</span></label>
        <label class="adm-check"><input type="checkbox" id="sc-proj" ${sc.autoProjects !== false ? 'checked' : ''}/> <span>إظهار أحدث المشاريع تلقائياً</span></label>
        <div class="field"><label>عدد شرائح المشاريع (0 - 6)</label>
          <input type="number" min="0" max="6" id="sc-count" value="${Number.isFinite(Number(sc.projectCount)) ? Number(sc.projectCount) : 3}" /></div>
      </div>`;
    const bindCfg = () => {
      sc.showWhy = document.getElementById('sc-why').checked;
      sc.autoProjects = document.getElementById('sc-proj').checked;
      sc.projectCount = Math.max(0, Math.min(6, Number(document.getElementById('sc-count').value) || 0));
      markDirty(true);
    };
    cfgEl.querySelectorAll('input').forEach((i) => i.addEventListener('input', bindCfg));
    if (!list.length) {
      el.innerHTML = '<p class="hint">لا توجد عروض بعد. القسم مخفي في الموقع لحد ما تضيف عرض وتفعّله.</p>';
      return;
    }
    const btnBlock = (o, bi) => {
      const b = offerBtnSlot(o, bi);
      return `
        <div class="offer-admin-btn">
          <label class="adm-check"><input type="checkbox" data-off-idx="${list.indexOf(o)}" data-off-k="buttons.${bi}.enabled" ${b.enabled !== false ? 'checked' : ''}/> <span>الزر ${bi + 1} مفعّل</span></label>
          <div class="split-2">
            <input type="text" placeholder="التسمية (عربي)" value="${esc(b.label?.ar || '')}" data-off-idx="${list.indexOf(o)}" data-off-k="buttons.${bi}.label.ar" />
            <input type="text" dir="ltr" placeholder="Label (English)" value="${esc(b.label?.en || '')}" data-off-idx="${list.indexOf(o)}" data-off-k="buttons.${bi}.label.en" />
          </div>
          <div class="split-2">
            <input type="text" dir="ltr" placeholder="https://wa.me/20... أو /#projects" value="${esc(b.link || '')}" data-off-idx="${list.indexOf(o)}" data-off-k="buttons.${bi}.link" />
            <select data-off-idx="${list.indexOf(o)}" data-off-k="buttons.${bi}.type">
              <option value="whatsapp"${b.type === 'whatsapp' ? ' selected' : ''}>واتساب</option>
              <option value="link"${b.type !== 'whatsapp' ? ' selected' : ''}>رابط عادي</option>
            </select>
          </div>
        </div>`;
    };
    el.innerHTML = list
      .map((o, idx) => `
        <div class="admin-item-card">
          <img src="${esc(o.image || 'assets/images/logo-mark.svg')}" alt="" />
          <div class="admin-item-body">
            <div class="offer-admin-head">
              <b>${esc(o.title?.ar || o.title?.en || 'عرض جديد')}</b>
              <label class="adm-check"><input type="checkbox" data-off-idx="${idx}" data-off-k="visible" ${o.visible !== false ? 'checked' : ''}/> <span>ظاهر</span></label>
            </div>
            <div class="field">
              <label>العنوان (عربي / English)</label>
              <div class="split-2">
                <input type="text" value="${esc(o.title?.ar || '')}" data-off-idx="${idx}" data-off-k="title.ar" />
                <input type="text" dir="ltr" value="${esc(o.title?.en || '')}" data-off-idx="${idx}" data-off-k="title.en" />
              </div>
            </div>
            <div class="field">
              <label>النص القصير (عربي / English)</label>
              <div class="split-2">
                <input type="text" value="${esc(o.text?.ar || '')}" data-off-idx="${idx}" data-off-k="text.ar" />
                <input type="text" dir="ltr" value="${esc(o.text?.en || '')}" data-off-idx="${idx}" data-off-k="text.en" />
              </div>
            </div>
            <div class="field">
              <label>السعر والخصم (اختياري، اتركه فارغاً لإخفائه) — سطر السعر (عربي / English)، السعر القديم، ونسبة الخصم %</label>
              <div class="split-2">
                <input type="text" placeholder="مثال: التشطيب بسعر ... للمتر" value="${esc(o.price?.ar || '')}" data-off-idx="${idx}" data-off-k="price.ar" />
                <input type="text" dir="ltr" value="${esc(o.price?.en || '')}" data-off-idx="${idx}" data-off-k="price.en" />
              </div>
              <div class="split-2">
                <input type="text" placeholder="السعر القديم (اختياري)" value="${esc(o.oldPrice?.ar || '')}" data-off-idx="${idx}" data-off-k="oldPrice.ar" />
                <input type="text" dir="ltr" placeholder="Old price (optional)" value="${esc(o.oldPrice?.en || '')}" data-off-idx="${idx}" data-off-k="oldPrice.en" />
              </div>
              <input type="text" inputmode="numeric" placeholder="نسبة الخصم % (رقم فقط، مثال 15)" value="${esc(o.discount ?? '')}" data-off-idx="${idx}" data-off-k="discount" />
            </div>
            <div class="field">
              <label>تفاصيل صفحة العرض (عربي / English) — تظهر في صفحة العرض الخاصة بعد الضغط على الكارت. كل سطر = فقرة</label>
              <div class="split-2">
                <textarea rows="5" data-off-idx="${idx}" data-off-k="details.ar">${esc(o.details?.ar || '')}</textarea>
                <textarea rows="5" dir="ltr" data-off-idx="${idx}" data-off-k="details.en">${esc(o.details?.en || '')}</textarea>
              </div>
            </div>
            ${btnBlock(o, 0)}
            ${btnBlock(o, 1)}
            <div class="field">
              <label>مدة العرض (اختياري — يختفي تلقائياً بعد تاريخ النهاية)</label>
              <div class="split-2">
                <input type="date" value="${esc(o.startDate || '')}" data-off-idx="${idx}" data-off-k="startDate" />
                <input type="date" value="${esc(o.endDate || '')}" data-off-idx="${idx}" data-off-k="endDate" />
              </div>
            </div>
            <div class="admin-item-actions">
              <label class="adm-btn adm-btn-outline adm-btn-sm upload-trigger">تغيير الصورة <input type="file" accept="image/jpeg,image/png,image/webp" hidden data-off-upload="${idx}" /></label>
              <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" data-off-pick="${idx}">المكتبة</button>
              <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" data-off-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑ أعلى</button>
              <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" data-off-down="${idx}" ${idx === list.length - 1 ? 'disabled' : ''}>↓ أسفل</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-off-del="${idx}">حذف</button>
            </div>
          </div>
        </div>`)
      .join('');

    el.querySelectorAll('[data-off-idx]').forEach((inp) => {
      const evt = inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(evt, () => {
        const o = contentData.offers[Number(inp.dataset.offIdx)];
        const v = inp.type === 'checkbox' ? inp.checked : inp.value;
        setByPath(o, inp.dataset.offK, v);
        markDirty(true);
        if (inp.dataset.offK === 'visible') renderOffersAdmin();
      });
    });
    el.querySelectorAll('[data-off-upload]').forEach((inp) => inp.addEventListener('change', async () => {
      const file = inp.files?.[0];
      if (!file) return;
      try {
        contentData.offers[Number(inp.dataset.offUpload)].image = await uploadImageFile(file);
        renderOffersAdmin();
        markDirty(true);
      } catch (err) { toast(err.message); }
    }));
    el.querySelectorAll('[data-off-pick]').forEach((btn) => btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.offPick);
      openMediaPicker((url) => {
        contentData.offers[idx].image = url;
        renderOffersAdmin();
        markDirty(true);
      });
    }));
    el.querySelectorAll('[data-off-up]').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.offUp);
      if (i <= 0) return;
      const arr = contentData.offers;
      [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
      renderOffersAdmin();
      markDirty(true);
    }));
    el.querySelectorAll('[data-off-down]').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.offDown);
      const arr = contentData.offers;
      if (i >= arr.length - 1) return;
      [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
      renderOffersAdmin();
      markDirty(true);
    }));
    el.querySelectorAll('[data-off-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.offers.splice(Number(btn.dataset.offDel), 1);
      renderOffersAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addOfferBtn')?.addEventListener('click', () => {
    if (!Array.isArray(contentData.offers)) contentData.offers = [];
    const wa = String((contentData?.contact?.whatsappNumber) || '201065188153').replace(/[^\d]/g, '');
    contentData.offers.push({
      id: `off_${Date.now()}`,
      visible: true,
      image: '',
      title: { ar: '', en: '' },
      text: { ar: '', en: '' },
      details: { ar: '', en: '' },
      price: { ar: '', en: '' },
      oldPrice: { ar: '', en: '' },
      discount: '',
      buttons: [
        { enabled: true, type: 'whatsapp', label: { ar: 'واتساب', en: 'WhatsApp' }, link: `https://wa.me/${wa}` },
        { enabled: false, type: 'link', label: { ar: '', en: '' }, link: '' }
      ],
      startDate: '',
      endDate: ''
    });
    renderOffersAdmin();
    markDirty(true);
  });

  function renderGalleryAdmin() {
    const list = contentData?.gallery || [];
    const el = document.getElementById('galleryAdminList');
    el.innerHTML = list
      .map(
        (g, idx) => `
        <div class="admin-item-card">
          <img src="${esc(g.image)}" alt="" />
          <div class="admin-item-body">
            <div class="field">
              <label>المرحلة (عربي / English)</label>
              <div class="split-2">
                <input type="text" value="${esc(g.step?.ar)}" data-gal-idx="${idx}" data-gal-k="step.ar" />
                <input type="text" dir="ltr" value="${esc(g.step?.en)}" data-gal-idx="${idx}" data-gal-k="step.en" />
              </div>
            </div>
            <div class="field">
              <label>الوصف (عربي / English)</label>
              <div class="split-2">
                <input type="text" value="${esc(g.caption?.ar)}" data-gal-idx="${idx}" data-gal-k="caption.ar" />
                <input type="text" dir="ltr" value="${esc(g.caption?.en)}" data-gal-idx="${idx}" data-gal-k="caption.en" />
              </div>
            </div>
            <div class="admin-item-actions">
              <label class="adm-btn adm-btn-outline adm-btn-sm upload-trigger">تغيير الصورة <input type="file" accept="image/jpeg,image/png,image/webp" hidden data-gal-upload="${idx}" /></label>
              <button type="button" class="adm-btn adm-btn-ghost adm-btn-sm" data-gal-pick="${idx}">المكتبة</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-gal-del="${idx}">حذف</button>
            </div>
          </div>
        </div>`
      )
      .join('');

    el.querySelectorAll('[data-gal-idx]').forEach((inp) => inp.addEventListener('input', () => {
      setByPath(contentData.gallery[Number(inp.dataset.galIdx)], inp.dataset.galK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-gal-upload]').forEach((inp) => inp.addEventListener('change', async () => {
      const file = inp.files?.[0];
      if (!file) return;
      try {
        contentData.gallery[Number(inp.dataset.galUpload)].image = await uploadImageFile(file);
        renderGalleryAdmin();
        markDirty(true);
      } catch (err) { toast(err.message); }
    }));
    el.querySelectorAll('[data-gal-pick]').forEach((btn) => btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.galPick);
      openMediaPicker((url) => {
        contentData.gallery[idx].image = url;
        renderGalleryAdmin();
        markDirty(true);
      });
    }));
    el.querySelectorAll('[data-gal-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.gallery.splice(Number(btn.dataset.galDel), 1);
      renderGalleryAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addGalleryBtn')?.addEventListener('click', () => {
    contentData.gallery.push({
      id: `g_${Date.now()}`,
      image: 'assets/images/real/site-hashmi-1.jpg',
      step: { ar: 'مرحلة جديدة', en: 'New Phase' },
      caption: { ar: 'وصف اللقطة', en: 'Site progress' }
    });
    renderGalleryAdmin();
    markDirty(true);
  });

  function renderStatsAdmin() {
    const list = contentData?.hero?.stats || [];
    const el = document.getElementById('statsAdminList');
    el.innerHTML = list
      .map(
        (st, i) => `
        <div class="stack-row">
          <div class="form-grid-2">
            <div class="field"><label>الرقم</label><input type="text" dir="ltr" value="${esc(st.num)}" data-st-i="${i}" data-st-k="num" /></div>
            <div class="field"><label>الوصف (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(st.label?.ar)}" data-st-i="${i}" data-st-k="label.ar" /><input type="text" dir="ltr" value="${esc(st.label?.en)}" data-st-i="${i}" data-st-k="label.en" /></div></div>
          </div>
          <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-st-del="${i}">حذف</button>
        </div>`
      )
      .join('');
    el.querySelectorAll('[data-st-i]').forEach((inp) => inp.addEventListener('input', () => {
      setByPath(contentData.hero.stats[Number(inp.dataset.stI)], inp.dataset.stK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-st-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.hero.stats.splice(Number(btn.dataset.stDel), 1);
      renderStatsAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addStatBtn')?.addEventListener('click', () => {
    contentData.hero.stats.push({ id: `st_${Date.now()}`, num: '+50', label: { ar: 'مشروع منفذ', en: 'Delivered Projects' } });
    renderStatsAdmin();
    markDirty(true);
  });

  function renderSectorsAdmin() {
    const list = contentData?.sectors || [];
    const el = document.getElementById('sectorsAdminList');
    el.innerHTML = list
      .map(
        (s, i) => `
        <div class="stack-row">
          <div class="stack-row-head">
            <strong>قطاع #${i + 1}</strong>
            <div class="inline-controls">
              <select data-sec-i="${i}" data-sec-k="icon">${iconSelectOptions(s.icon || 'building-2')}</select>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-sec-del="${i}">حذف</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>الاسم (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(s.title?.ar)}" data-sec-i="${i}" data-sec-k="title.ar" /><input type="text" dir="ltr" value="${esc(s.title?.en)}" data-sec-i="${i}" data-sec-k="title.en" /></div></div>
            <div class="field"><label>الوصف (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(s.desc?.ar)}" data-sec-i="${i}" data-sec-k="desc.ar" /><input type="text" dir="ltr" value="${esc(s.desc?.en)}" data-sec-i="${i}" data-sec-k="desc.en" /></div></div>
          </div>
        </div>`
      )
      .join('');
    el.querySelectorAll('[data-sec-i]').forEach((inp) => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      setByPath(contentData.sectors[Number(inp.dataset.secI)], inp.dataset.secK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-sec-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.sectors.splice(Number(btn.dataset.secDel), 1);
      renderSectorsAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addSectorBtn')?.addEventListener('click', () => {
    contentData.sectors.push({ id: `sec_${Date.now()}`, icon: 'building-2', title: { ar: 'قطاع جديد', en: 'New Sector' }, desc: { ar: 'وصف القطاع', en: 'Sector description' } });
    renderSectorsAdmin();
    markDirty(true);
  });

  function renderServicesAdmin() {
    const list = contentData?.services || [];
    const el = document.getElementById('servicesAdminList');
    el.innerHTML = list
      .map(
        (srv, i) => `
        <div class="stack-row">
          <div class="stack-row-head">
            <strong>خدمة #${i + 1}</strong>
            <div class="inline-controls">
              <select data-srv-i="${i}" data-srv-k="icon">${iconSelectOptions(srv.icon || 'compass')}</select>
              <select data-srv-i="${i}" data-srv-k="category">
                <option value="design" ${srv.category === 'design' ? 'selected' : ''}>استشارات وتصميم</option>
                <option value="execution" ${srv.category === 'execution' ? 'selected' : ''}>تنفيذ وتشطيبات</option>
                <option value="infra" ${srv.category === 'infra' ? 'selected' : ''}>بنية تحتية وتراخيص</option>
              </select>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-srv-del="${i}">حذف</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>العنوان (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(srv.title?.ar)}" data-srv-i="${i}" data-srv-k="title.ar" /><input type="text" dir="ltr" value="${esc(srv.title?.en)}" data-srv-i="${i}" data-srv-k="title.en" /></div></div>
            <div class="field"><label>الوصف (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(srv.desc?.ar)}" data-srv-i="${i}" data-srv-k="desc.ar" /><input type="text" dir="ltr" value="${esc(srv.desc?.en)}" data-srv-i="${i}" data-srv-k="desc.en" /></div></div>
          </div>
        </div>`
      )
      .join('');
    el.querySelectorAll('[data-srv-i]').forEach((inp) => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      setByPath(contentData.services[Number(inp.dataset.srvI)], inp.dataset.srvK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-srv-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.services.splice(Number(btn.dataset.srvDel), 1);
      renderServicesAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addServiceBtn')?.addEventListener('click', () => {
    contentData.services.push({ id: `srv_${Date.now()}`, category: 'design', icon: 'compass', title: { ar: 'خدمة جديدة', en: 'New Service' }, desc: { ar: 'تفاصيل الخدمة', en: 'Service details' } });
    renderServicesAdmin();
    markDirty(true);
  });

  // --- 5. Dynamic Contact Channels & Icon-Only Socials ---
  function renderChannelsAdmin() {
    const list = contentData?.contact?.channels || [];
    const el = document.getElementById('channelsAdminList');
    if (!el) return;
    el.innerHTML = list
      .map(
        (ch, i) => `
        <div class="stack-row">
          <div class="stack-row-head">
            <strong>وسيلة تواصل #${i + 1}</strong>
            <div class="inline-controls">
              <select data-ch-i="${i}" data-ch-k="icon">${iconSelectOptions(ch.icon || 'phone')}</select>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-ch-del="${i}">حذف</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>المسمى (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(ch.label?.ar)}" data-ch-i="${i}" data-ch-k="label.ar" /><input type="text" dir="ltr" value="${esc(ch.label?.en)}" data-ch-i="${i}" data-ch-k="label.en" /></div></div>
            <div class="field"><label>القيمة المعروضة (رقم أو بريد)</label><input type="text" dir="ltr" value="${esc(ch.value)}" data-ch-i="${i}" data-ch-k="value" /></div>
            <div class="field"><label>الرابط عند الضغط (tel: / https:// / #contactForm)</label><input type="text" dir="ltr" value="${esc(ch.href)}" data-ch-i="${i}" data-ch-k="href" /></div>
            <div class="field"><label>نص النسخ السريع (اختياري)</label><input type="text" dir="ltr" value="${esc(ch.copyValue)}" data-ch-i="${i}" data-ch-k="copyValue" /></div>
          </div>
        </div>`
      )
      .join('');
    el.querySelectorAll('[data-ch-i]').forEach((inp) => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      setByPath(contentData.contact.channels[Number(inp.dataset.chI)], inp.dataset.chK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-ch-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.contact.channels.splice(Number(btn.dataset.chDel), 1);
      renderChannelsAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addChannelBtn')?.addEventListener('click', () => {
    contentData.contact.channels.push({
      id: `ch_${Date.now()}`,
      icon: 'send',
      label: { ar: 'تليجرام / قناة جديدة', en: 'New Channel' },
      value: '@lifebuilding',
      href: 'https://t.me/',
      copyValue: ''
    });
    renderChannelsAdmin();
    markDirty(true);
  });

  function renderSocialsAdmin() {
    const list = contentData?.contact?.socials || [];
    const el = document.getElementById('socialsAdminList');
    if (!el) return;
    el.innerHTML = list
      .map(
        (soc, i) => `
        <div class="stack-row">
          <div class="stack-row-head">
            <strong>أيقونة منصة #${i + 1}</strong>
            <div class="inline-controls">
              <select data-soc-i="${i}" data-soc-k="icon">${iconSelectOptions(soc.icon || 'globe')}</select>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-soc-del="${i}">حذف</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>الوصف عند التمرير (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(soc.label?.ar)}" data-soc-i="${i}" data-soc-k="label.ar" /><input type="text" dir="ltr" value="${esc(soc.label?.en)}" data-soc-i="${i}" data-soc-k="label.en" /></div></div>
            <div class="field"><label>رابط المنصة (URL)</label><input type="url" dir="ltr" value="${esc(soc.url)}" data-soc-i="${i}" data-soc-k="url" /></div>
          </div>
        </div>`
      )
      .join('');
    el.querySelectorAll('[data-soc-i]').forEach((inp) => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', () => {
      setByPath(contentData.contact.socials[Number(inp.dataset.socI)], inp.dataset.socK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-soc-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.contact.socials.splice(Number(btn.dataset.socDel), 1);
      renderSocialsAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addSocialBtn')?.addEventListener('click', () => {
    contentData.contact.socials.push({
      id: `soc_${Date.now()}`,
      icon: 'linkedin',
      label: { ar: 'لينكدإن', en: 'LinkedIn' },
      url: 'https://www.linkedin.com/'
    });
    renderSocialsAdmin();
    markDirty(true);
  });

  // --- 6. Branches ---
  function renderBranchesAdmin() {
    const list = contentData?.branches || [];
    const el = document.getElementById('branchesAdminList');
    el.innerHTML = list
      .map(
        (br, i) => `
        <div class="stack-row">
          <div class="stack-row-head">
            <label class="checkbox-row"><input type="checkbox" ${br.isHq ? 'checked' : ''} data-br-hq="${i}" /><strong>المقر الرئيسي</strong></label>
            <div class="inline-controls">
              <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" data-br-pick-map="${i}"><i data-lucide="map-pin" class="adm-ic-xs"></i> الخريطة</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-br-del="${i}">حذف</button>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>الشارة (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(br.badge?.ar)}" data-br-i="${i}" data-br-k="badge.ar" /><input type="text" dir="ltr" value="${esc(br.badge?.en)}" data-br-i="${i}" data-br-k="badge.en" /></div></div>
            <div class="field"><label>المدينة (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(br.city?.ar)}" data-br-i="${i}" data-br-k="city.ar" /><input type="text" dir="ltr" value="${esc(br.city?.en)}" data-br-i="${i}" data-br-k="city.en" /></div></div>
            <div class="field"><label>العنوان (عربي / EN)</label><div class="split-2"><input type="text" value="${esc(br.address?.ar)}" data-br-i="${i}" data-br-k="address.ar" /><input type="text" dir="ltr" value="${esc(br.address?.en)}" data-br-i="${i}" data-br-k="address.en" /></div></div>
            <div class="field"><label>الهاتف والإحداثيات</label><div class="split-2"><input type="text" dir="ltr" value="${esc(br.phone)}" data-br-i="${i}" data-br-k="phone" /><input type="text" dir="ltr" value="${esc(`${br.lat ?? ''}, ${br.lng ?? ''}`)}" readonly /></div></div>
          </div>
        </div>`
      )
      .join('');
    el.querySelectorAll('[data-br-i]').forEach((inp) => inp.addEventListener('input', () => {
      setByPath(contentData.branches[Number(inp.dataset.brI)], inp.dataset.brK, inp.value);
      markDirty(true);
    }));
    el.querySelectorAll('[data-br-hq]').forEach((chk) => chk.addEventListener('change', () => {
      contentData.branches[Number(chk.dataset.brHq)].isHq = chk.checked;
      markDirty(true);
    }));
    el.querySelectorAll('[data-br-pick-map]').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.brPickMap);
      const br = contentData.branches[i];
      openCoordPicker(br.lat, br.lng, (lat, lng) => {
        br.lat = lat;
        br.lng = lng;
        renderBranchesAdmin();
        markDirty(true);
      });
    }));
    el.querySelectorAll('[data-br-del]').forEach((btn) => btn.addEventListener('click', () => {
      contentData.branches.splice(Number(btn.dataset.brDel), 1);
      renderBranchesAdmin();
      markDirty(true);
    }));
  }

  document.getElementById('addBranchBtn')?.addEventListener('click', () => {
    contentData.branches.push({ id: `br_${Date.now()}`, isHq: false, lat: 30.0444, lng: 31.2357, badge: { ar: 'فرع جديد', en: 'New Branch' }, city: { ar: 'اسم المدينة', en: 'City' }, address: { ar: 'العنوان', en: 'Address' }, phone: '01065188153' });
    renderBranchesAdmin();
    markDirty(true);
  });

  // --- 7. Direct Email & Google Drive Sync ---
  const mcProvider = document.getElementById('mcProvider');
  const gdMode = document.getElementById('gdMode');
  function syncMailAndDriveBoxes() {
    const p = mcProvider.value;
    document.getElementById('providerSmtpBox').classList.toggle('hidden', p !== 'smtp');
    document.getElementById('providerWeb3Box').classList.toggle('hidden', p !== 'web3forms');
    document.getElementById('providerResendBox').classList.toggle('hidden', p !== 'resend');
    const gm = gdMode.value;
    document.getElementById('gdWebhookBox').classList.toggle('hidden', gm !== 'webhook');
    document.getElementById('gdOauthBox').classList.toggle('hidden', gm !== 'oauth');
  }
  mcProvider?.addEventListener('change', syncMailAndDriveBoxes);
  gdMode?.addEventListener('change', syncMailAndDriveBoxes);

  document.getElementById('copyAppsScriptBtn')?.addEventListener('click', async () => {
    await navigator.clipboard.writeText(APPS_SCRIPT_CODE).catch(() => {});
    toast('✓ تم نسخ كود Google Apps Script الجاهز! الصقه في script.google.com');
  });

  async function loadAiConfig() {
    try {
      const c = await apiFetch('/api/admin/ai-config');
      document.getElementById('aiEnabled').checked = c.enabled !== false;
      document.getElementById('aiBaseUrl').value = c.baseUrl || '';
      document.getElementById('aiModels').value = (c.models || []).join(', ');
      document.getElementById('aiKey').value = '';
      const st = c.stats || {};
      document.getElementById('aiStatusLine').textContent = (c.live ? 'الحالة: شغال' : (c.keyNeeded ? 'الحالة: مفتاح مطلوب لهذا المزوّد (' + (c.host || '') + ') — اكتب مفتاحه واحفظ' : 'الحالة: مش شغال (ناقص Base URL أو موديلات)')) + (c.hasKey ? ' | المفتاح محفوظ' : '') + ` | ردود ناجحة: ${st.ok || 0}، فاشلة: ${st.failed || 0}` + (st.lastError ? ` | آخر خطأ: ${st.lastError}` : '');
    } catch (err) { /* ignore */ }
  }
  document.getElementById('aiFetchModels')?.addEventListener('click', async () => {
    try {
      const r = await apiFetch('/api/admin/ai-models');
      const cur = document.getElementById('aiModels').value.split(',').map((x) => x.trim()).filter(Boolean);
      const add = (r.available || []).filter((m) => !cur.includes(m));
      document.getElementById('aiModels').value = cur.concat(add).slice(0, 8).join(', ');
      const cd = Object.keys(r.cooldown || {});
      document.getElementById('aiPoolNote').textContent = 'المتاح: ' + (r.available || []).length + ' موديل. احذف أي موديل من القائمة عشان توقفه، وغيّر الترتيب بالأفضلية.' + (cd.length ? ' في استراحة مؤقتة دلوقتي: ' + cd.join(', ') : '');
    } catch (err) { toast(err.message); }
  });
  document.getElementById('aiProvider')?.addEventListener('change', (e) => { const v = e.target.value; if (!v || v === 'custom') return; const [u, m] = v.split('|'); document.getElementById('aiBaseUrl').value = u; document.getElementById('aiModels').value = m; });
  document.getElementById('aiConfigForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/ai-config', {
        method: 'PUT',
        body: JSON.stringify({
          enabled: document.getElementById('aiEnabled').checked,
          baseUrl: document.getElementById('aiBaseUrl').value.trim(),
          models: document.getElementById('aiModels').value,
          apiKey: document.getElementById('aiKey').value.trim()
        })
      });
      await loadAiConfig();
      toast('✓ تم حفظ إعدادات المساعد');
    } catch (err) { toast(err.message); }
  });

  async function loadMailConfig() {
    const cfg = await apiFetch('/api/admin/mail-config');
    mailEnabled = Boolean(cfg.enabled);
    document.getElementById('mcEnabled').checked = Boolean(cfg.enabled);
    document.getElementById('mcReceiver').value = cfg.receiverEmail || '';
    document.getElementById('mcCc').value = Array.isArray(cfg.ccEmails) ? cfg.ccEmails.join(', ') : '';
    document.getElementById('mcSenderName').value = cfg.senderName || 'Life Building Website';
    mcProvider.value = cfg.provider || 'smtp';
    document.getElementById('mcSmtpHost').value = cfg.smtpHost || 'smtp.gmail.com';
    document.getElementById('mcSmtpPort').value = String(cfg.smtpPort || 465);
    document.getElementById('mcSmtpSecure').checked = cfg.smtpSecure !== false;
    document.getElementById('mcSmtpUser').value = cfg.smtpUser || '';
    document.getElementById('mcResendFrom').value = cfg.resendFrom || 'onboarding@resend.dev';

    document.getElementById('mcSmtpPassHint').textContent = cfg.hasSmtpPass ? '✓ توجد كلمة مرور محفوظة' : '';
    document.getElementById('mcWeb3KeyHint').textContent = cfg.hasWeb3formsKey ? '✓ يوجد مفتاح محفوظ' : '';
    document.getElementById('mcResendKeyHint').textContent = cfg.hasResendKey ? '✓ يوجد مفتاح محفوظ' : '';

    document.getElementById('gdEnabled').checked = Boolean(cfg.gdriveEnabled);
    gdMode.value = cfg.gdriveMode || 'webhook';
    document.getElementById('gdFolderId').value = cfg.gdriveFolderId || '';
    document.getElementById('gdWebhookUrl').value = cfg.gdriveWebhookUrl || '';
    document.getElementById('gdSecretHint').textContent = cfg.hasGdriveSecret ? '✓ توجد كلمة سر محفوظة' : '';
    document.getElementById('gdTokenHint').textContent = cfg.hasGdriveToken ? '✓ يوجد رمز وصول محفوظ' : '';
    syncMailAndDriveBoxes();
  }

  document.getElementById('mailConfigForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/mail-config', {
        method: 'PUT',
        body: JSON.stringify({
          enabled: document.getElementById('mcEnabled').checked,
          provider: mcProvider.value,
          receiverEmail: document.getElementById('mcReceiver').value.trim(),
          ccEmails: document.getElementById('mcCc').value.trim(),
          senderName: document.getElementById('mcSenderName').value.trim(),
          smtpHost: document.getElementById('mcSmtpHost').value.trim(),
          smtpPort: Number(document.getElementById('mcSmtpPort').value) || 465,
          smtpSecure: document.getElementById('mcSmtpSecure').checked,
          smtpUser: document.getElementById('mcSmtpUser').value.trim(),
          smtpPass: document.getElementById('mcSmtpPass').value,
          web3formsKey: document.getElementById('mcWeb3Key').value.trim(),
          resendApiKey: document.getElementById('mcResendKey').value.trim(),
          resendFrom: document.getElementById('mcResendFrom').value.trim(),
          gdriveEnabled: document.getElementById('gdEnabled').checked,
          gdriveMode: gdMode.value,
          gdriveFolderId: document.getElementById('gdFolderId').value.trim(),
          gdriveWebhookUrl: document.getElementById('gdWebhookUrl').value.trim(),
          gdriveWebhookSecret: document.getElementById('gdWebhookSecret').value.trim(),
          gdriveAccessToken: document.getElementById('gdAccessToken').value.trim()
        })
      });
      document.getElementById('mcSmtpPass').value = '';
      document.getElementById('mcWeb3Key').value = '';
      document.getElementById('mcResendKey').value = '';
      document.getElementById('gdWebhookSecret').value = '';
      document.getElementById('gdAccessToken').value = '';
      await loadMailConfig();
      toast('✓ تم حفظ إعدادات البريد و Google Drive بنجاح!');
    } catch (err) { toast(err.message); }
  });

  document.getElementById('testEmailBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('testEmailBtn');
    btn.disabled = true;
    try {
      const res = await apiFetch('/api/admin/test-email', { method: 'POST', body: '{}' });
      toast(`✓ ${res.message}`);
    } catch (err) { toast(err.message); }
    finally { btn.disabled = false; }
  });

  document.getElementById('testGdriveBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('testGdriveBtn');
    btn.disabled = true;
    try {
      const res = await apiFetch('/api/admin/test-gdrive', { method: 'POST', body: '{}' });
      toast('✓ تم رفع الملف التجريبي إلى Google Drive بنجاح!');
      if (res.folderUrl) window.open(res.folderUrl, '_blank', 'noopener');
    } catch (err) { toast(err.message); }
    finally { btn.disabled = false; }
  });

  // --- 8. Media Library, Password & Backups ---
  async function loadMediaLibrary() {
    const res = await apiFetch('/api/admin/media');
    mediaFiles = res.files || [];
    const grid = document.getElementById('mediaLibraryGrid');
    grid.innerHTML = mediaFiles
      .map((f) => {
        return `
        <div class="media-card">
          <img src="${esc(f.url)}" alt="${esc(f.name)}" />
          <div class="media-card-foot">
            <code dir="ltr" title="${esc(f.url)}">${esc(f.name)}</code>
            <div class="media-card-actions">
              <button type="button" class="adm-icon-btn adm-icon-btn-danger" data-del-media="${esc(f.url)}" aria-label="${admLang === 'ar' ? 'حذف الصورة' : 'Delete image'}" title="${admLang === 'ar' ? 'حذف الصورة' : 'Delete image'}"><i data-lucide="trash-2" class="adm-ic"></i></button>
            </div>
          </div>
        </div>`;
      })
      .join('');
    refreshIcons();
    grid.querySelectorAll('[data-del-media]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('حذف هذه الصورة نهائياً؟')) return;
      await apiFetch('/api/admin/media', { method: 'DELETE', body: JSON.stringify({ url: b.dataset.delMedia }) });
      await loadMediaLibrary();
      toast('تم الحذف.');
    }));
  }

  document.getElementById('libraryUploadInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { await uploadImageFile(file); } catch (err) { toast(err.message); }
    e.target.value = '';
  });

  document.getElementById('passwordForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({
          newUsername: document.getElementById('secNewUsername').value.trim(),
          currentPassword: document.getElementById('secCurrentPass').value,
          newPassword: document.getElementById('secNewPass').value,
          recoveryKey: document.getElementById('secRecoveryKey')?.value.trim() || ''
        })
      });
      document.getElementById('secCurrentPass').value = '';
      document.getElementById('secNewPass').value = '';
      if (document.getElementById('secRecoveryKey')) document.getElementById('secRecoveryKey').value = '';
      document.getElementById('adminUserLabel').textContent = res.username;
      toast('✓ تم تحديث بيانات المسؤول ورمز الاسترداد بنجاح!');
    } catch (err) { toast(err.message); }
  });

  // --- Forgot Username / Password Recovery Flow ---
  const recoveryBox = document.getElementById('recoveryBox');
  const recoveryStatus = document.getElementById('recoveryStatus');
  const showRecMsg = (msg, isOk = false) => {
    if (!recoveryStatus) return;
    recoveryStatus.textContent = msg;
    recoveryStatus.style.display = 'block';
    recoveryStatus.style.background = isOk ? 'rgba(22,163,74,0.12)' : 'rgba(166,28,32,0.1)';
    recoveryStatus.style.color = isOk ? '#15803D' : '#A61C20';
  };

  document.getElementById('toggleRecoveryBtn')?.addEventListener('click', () => {
    recoveryBox?.classList.toggle('hidden');
    if (recoveryStatus) recoveryStatus.style.display = 'none';
    refreshIcons();
  });

  document.getElementById('requestEmailCodeBtn')?.addEventListener('click', async () => {
    try {
      const res = await apiFetch('/api/auth/request-recovery', { method: 'POST', body: '{}' });
      showRecMsg(`✓ لو البريد مفعّل، هيوصل رمز الاسترداد على بريد الإدارة المسجّل.`, true);
    } catch (err) {
      showRecMsg(err.message, false);
    }
  });

  document.getElementById('recoveryForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/auth/reset-credentials', {
        method: 'POST',
        body: JSON.stringify({
          recoveryToken: document.getElementById('recTokenInput').value.trim(),
          newUsername: document.getElementById('recNewUser').value.trim(),
          newPassword: document.getElementById('recNewPass').value
        })
      });
      showRecMsg(`✓ تم تحديث الدخول بنجاح! يمكنك الدخول الآن باسم: ${res.username}`, true);
      const loginUser = document.getElementById('loginUser');
      if (loginUser) loginUser.value = res.username;
      document.getElementById('recTokenInput').value = '';
      document.getElementById('recNewPass').value = '';
      setTimeout(() => recoveryBox?.classList.add('hidden'), 2200);
    } catch (err) {
      showRecMsg(err.message, false);
    }
  });

  document.getElementById('exportJsonBtn')?.addEventListener('click', async () => {
    // Server-side full backup: content + inquiries + applications + jobs in one JSON file.
    try {
      const res = await fetch('/api/admin/backup', { credentials: 'same-origin' });
      if (!res.ok) throw new Error('backup failed');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `lifebuilding-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      toast(admLang === 'ar' ? '✓ تم تنزيل النسخة الاحتياطية الكاملة (محتوى + رسائل + طلبات توظيف)' : '✓ Full backup downloaded (content + inquiries + applications)');
    } catch (err) { toast(err.message); }
  });

  document.getElementById('importJsonInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      contentData = JSON.parse(await file.text());
      await saveAllContent();
      await loadSiteContent();
    } catch (err) { toast(err.message); }
    e.target.value = '';
  });

  document.getElementById('restoreLastBackupBtn')?.addEventListener('click', async () => {
    if (!confirm('استعادة آخر نسخة احتياطية محفوظة؟')) return;
    try {
      await apiFetch('/api/admin/restore-backup', { method: 'POST', body: '{}' });
      await loadSiteContent();
      toast('✓ تمت الاستعادة بنجاح!');
    } catch (err) { toast(err.message); }
  });

  // Boot
  (async () => {
    applyAdminLanguage('ar');
    if (window.location.protocol === 'file:') {
      showLogin();
      return;
    }
    try {
      const me = await apiFetch('/api/auth/me');
      if (me.authenticated) {
        csrfToken = me.csrfToken;
        await showDashboard(me.username);
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  })();
})();
