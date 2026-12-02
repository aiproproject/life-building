(function () {
  'use strict';

  const DICT = {
    ar: {
      back: 'العودة إلى الموقع', apply_now: 'قدّم الآن', eyebrow: 'وظائف متاحة',
      hero_title: 'اعمل معنا وابنِ مستقبلك مع فريق لايف بيلدنج',
      notice_ph: 'مثال: أسبوعين',
      hero_hook: 'فريق يعمل بشغف، وكل فرد فيه ينمو مع كل مشروع. انضم إلينا وانمُ معنا.',
      hero_sub: 'منذ 2012 ونحن ننفذ مشاريع سكنية وتجارية وصناعية في 6 قطاعات. نبحث عن مهندسين ومصممين يحبون العمل المتقن — قدّم أونلاين وارفع سيرتك الذاتية في دقيقة.',
      stat_jobs: 'وظيفة مفتوحة', stat_since: 'نعمل منذ', stat_sectors: 'قطاعات هندسية', stat_branches: 'فروع',
      how_title: 'كيف نختار؟', how_s1_t: 'قدّم أونلاين', how_s1_d: 'املأ النموذج وارفع سيرتك الذاتية في دقيقة.',
      how_s2_t: 'مراجعة بعناية', how_s2_d: 'نراجع كل طلب بأنفسنا ولا يُتجاهَل أي طلب.',
      how_s3_t: 'المقابلة والرد', how_s3_d: 'نتواصل مع المرشحين المناسبين لتحديد مقابلة.',
      jobs_title: 'الوظائف المتاحة', search_ph: 'ابحث عن وظيفة…', no_jobs: 'لا توجد وظائف مطابقة للبحث.', no_open: 'لا توجد وظائف معلنة حالياً. يمكنك إرسال تقديم عام وسنتواصل معك عند توفر فرصة مناسبة.',
      form_title: 'قدّم على وظيفة',
      form_sub: 'املأ البيانات وارفع سيرتك الذاتية (PDF أو DOCX، أقصى حجم 5 ميجا). نراجع كل الطلبات ونتواصل مع المرشحين المناسبين.',
      f_job: 'الوظيفة', f_name: 'الاسم بالكامل', f_phone: 'رقم الهاتف', f_email: 'البريد الإلكتروني',
      f_city: 'المدينة', f_exp: 'سنوات الخبرة', exp_none: 'اختر', exp_0: 'أقل من سنة', exp_1: '1 – 3 سنوات',
      exp_3: '3 – 5 سنوات', exp_5: '5 – 8 سنوات', exp_8: 'أكثر من 8 سنوات',
      optional_details: 'تفاصيل إضافية (اختياري)', f_role: 'الدور الحالي', f_salary: 'الراتب المتوقع (جنيه)', f_notice: 'مدة الإخطار',
      f_link: 'رابط LinkedIn أو ملف الأعمال', f_cv: 'السيرة الذاتية (CV)',
      upload_title: 'اضغط لاختيار الملف أو اسحبه هنا', upload_sub: 'PDF أو DOCX — أقصى حجم 5 ميجا',
      f_message: 'رسالة قصيرة (اختياري)', message_ph: 'عرّفنا بنفسك في سطرين…',
      consent: 'أوافق على حفظ بياناتي والسيرة الذاتية لتقييم طلبي للوظائف المتاحة.',
      submit: 'إرسال الطلب', success_title: 'تم استلام طلبك ✓',
      success_sub: 'شكرًا لك! تم تسجيل طلبك وجارٍ مراجعته. إذا كانت بياناتك مناسبة سنتواصل معك على رقم الهاتف نفسه.',
      rights: 'كل الحقوق محفوظة', back_site: 'الموقع الرئيسي', all: 'كل الأقسام', apply: 'قدّم على الوظيفة',
      sending: 'جاري الإرسال…', choose_job: 'اختر الوظيفة', general_app: 'تقديم عام (بدون وظيفة محددة)', brand: 'لايف بيلدنج', pick_first: 'اختر وظيفة من القائمة أولاً.',
      need_name: 'اكتب الاسم بالكامل.', need_phone: 'رقم الهاتف غير صحيح.', need_email: 'البريد الإلكتروني غير صحيح.',
      need_cv: 'يجب رفع السيرة الذاتية.', need_consent: 'يجب الموافقة على حفظ البيانات.',
      cv_big: 'حجم الملف أكبر من 5 ميجا.', send_fail: 'حدثت مشكلة في الإرسال. حاول مجدداً.'
    },
    en: {
      back: 'Back to site', apply_now: 'Apply now', eyebrow: 'Open positions',
      hero_title: 'Build your future with the Life Building team',
      notice_ph: 'e.g. two weeks',
      hero_hook: 'A team that works with passion, where everyone grows with every project. Come grow with us.',
      hero_sub: 'Since 2012 we have delivered residential, commercial and industrial projects across six sectors. We are looking for engineers and designers who care about doing it right — apply online and upload your CV in a minute.',
      stat_jobs: 'open roles', stat_since: 'working since', stat_sectors: 'engineering sectors', stat_branches: 'branches',
      how_title: 'How we hire', how_s1_t: 'Apply online', how_s1_d: 'Fill the form and upload your CV in a minute.',
      how_s2_t: 'Careful review', how_s2_d: 'We review every application ourselves; none is ignored.',
      how_s3_t: 'Interview & reply', how_s3_d: 'We contact suitable candidates to set an interview.',
      jobs_title: 'Open positions', search_ph: 'Search a role…', no_jobs: 'No roles match your search.', no_open: 'There are no open roles right now. Send a general application and we will contact you when a suitable role opens.',
      form_title: 'Apply for a role',
      form_sub: 'Fill in your details and upload your CV (PDF or DOCX, max 5 MB). We review every application and contact shortlisted candidates.',
      f_job: 'Role', f_name: 'Full name', f_phone: 'Mobile number', f_email: 'Email',
      f_city: 'City', f_exp: 'Years of experience', exp_none: 'Select', exp_0: 'Less than a year', exp_1: '1 – 3 years',
      exp_3: '3 – 5 years', exp_5: '5 – 8 years', exp_8: 'More than 8 years',
      optional_details: 'Additional details (optional)', f_role: 'Current role', f_salary: 'Expected salary (EGP)', f_notice: 'Notice period',
      f_link: 'LinkedIn or portfolio link', f_cv: 'Resume (CV)',
      upload_title: 'Click to choose a file or drop it here', upload_sub: 'PDF or DOCX — max 5 MB',
      f_message: 'Short message (optional)', message_ph: 'Tell us about yourself in two lines…',
      consent: 'I agree to my details and CV being stored to assess my application.',
      submit: 'Send application', success_title: 'Application received ✓',
      success_sub: 'Thank you. Your application is saved and under review. If it matches, we will call you on the number you gave.',
      rights: 'All rights reserved', back_site: 'Main website', all: 'All departments', apply: 'Apply for this role',
      sending: 'Sending…', choose_job: 'Choose a role', general_app: 'General application (no specific role)', brand: 'Life Building', pick_first: 'Pick a role from the list first.',
      need_name: 'Enter your full name.', need_phone: 'That mobile number looks wrong.', need_email: 'That email looks wrong.',
      need_cv: 'Please attach your CV.', need_consent: 'Please accept the data consent.',
      cv_big: 'The file is larger than 5 MB.', send_fail: 'Sending failed. Please try again.'
    }
  };

  const lang = localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar';
  let jobs = [];
  let dept = 'all';
  let query = '';
  let cvFile = null;

  const t = (key) => (DICT[lang][key] !== undefined ? DICT[lang][key] : key);
  const txt = (obj) => (obj && typeof obj === 'object' ? obj[lang] || obj.ar || obj.en || '' : obj || '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function applyI18n() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (DICT[lang][k] !== undefined) el.textContent = DICT[lang][k];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
      const k = el.dataset.i18nPh;
      if (DICT[lang][k] !== undefined) el.setAttribute('placeholder', DICT[lang][k]);
    });
    document.title = lang === 'ar' ? 'الوظائف — لايف بيلدنج' : 'Careers — Life Building';
    const lt = document.getElementById('crLangToggle');
    if (lt) lt.setAttribute('aria-label', lang === 'ar' ? 'English' : 'العربية');
  }

  function renderChips() {
    const chips = document.getElementById('crChips');
    if (!chips) return;
    const depts = [];
    jobs.forEach((j) => {
      const name = txt(j.dept);
      if (name && !depts.includes(name)) depts.push(name);
    });
    const items = [{ key: 'all', label: t('all') }].concat(depts.map((d) => ({ key: d, label: d })));
    chips.innerHTML = items
      .map((it) => `<button type="button" class="cr-chip${dept === it.key ? ' active' : ''}" data-dept="${esc(it.key)}">${esc(it.label)}</button>`)
      .join('');
    chips.querySelectorAll('[data-dept]').forEach((b) => {
      b.addEventListener('click', () => {
        dept = b.dataset.dept;
        renderChips();
        renderJobs();
      });
    });
  }

  function renderJobs() {
    const wrap = document.getElementById('crJobs');
    const empty = document.getElementById('crEmpty');
    if (!wrap) return;
    const q = query.trim().toLowerCase();
    const list = jobs.filter((j) => {
      const inDept = dept === 'all' || txt(j.dept) === dept;
      const hay = [txt(j.title), txt(j.dept), txt(j.location), txt(j.summary), j.code || ''].join(' ').toLowerCase();
      return inDept && (!q || hay.includes(q));
    });
    wrap.innerHTML = list
      .map(
        (j) => `<article class="cr-job">
        <div class="cr-job-top">
          <span class="cr-job-dept">${esc(txt(j.dept))}</span>
          ${j.code ? `<span class="cr-job-code">${esc(j.code)}</span>` : ''}
        </div>
        <h3>${esc(txt(j.title))}</h3>
        <p>${esc(txt(j.summary))}</p>
        <div class="cr-job-meta">
          <span><i data-lucide="map-pin" style="width:13px;height:13px"></i>${esc(txt(j.location))}</span>
          <span><i data-lucide="clock" style="width:13px;height:13px"></i>${esc(txt(j.type))}</span>
          <span><i data-lucide="badge-check" style="width:13px;height:13px"></i>${esc(txt(j.exp))}</span>
        </div>
        <button type="button" class="cr-btn cr-btn-primary" data-apply="${esc(j.id)}">${esc(t('apply'))}</button>
      </article>`
      )
      .join('');
    if (empty) { empty.hidden = list.length > 0; empty.textContent = t(jobs.length ? 'no_jobs' : 'no_open'); }
    wrap.querySelectorAll('[data-apply]').forEach((b) => {
      b.addEventListener('click', () => {
        const sel = document.getElementById('crJob');
        if (sel) sel.value = b.dataset.apply;
        document.getElementById('apply').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    if (window.lucide) window.lucide.createIcons();
  }

  function fillJobSelect() {
    const sel = document.getElementById('crJob');
    if (!sel) return;
    sel.innerHTML =
      `<option value="general">${esc(t('general_app'))}</option>` +
      jobs.map((j) => `<option value="${esc(j.id)}">${esc(txt(j.title))} — ${esc(txt(j.dept))}</option>`).join('');
  }

  function setMsg(text, type) {
    const el = document.getElementById('crMsg');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'cr-msg' + (type ? ' ' + type : '');
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function submit(e) {
    e.preventDefault();
    const jobId = document.getElementById('crJob').value;
    const name = document.getElementById('crName').value.trim();
    const phone = document.getElementById('crPhone').value.trim();
    const email = document.getElementById('crEmail').value.trim();
    const consent = document.getElementById('crConsent').checked;

    if (!jobId) return setMsg(t('pick_first'), 'err');
    if (name.length < 2) return setMsg(t('need_name'), 'err');
    if (!/^[+0-9\s()-]{8,20}$/.test(phone)) return setMsg(t('need_phone'), 'err');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setMsg(t('need_email'), 'err');
    if (!cvFile) return setMsg(t('need_cv'), 'err');
    if (cvFile.size > 5 * 1024 * 1024) return setMsg(t('cv_big'), 'err');
    if (!consent) return setMsg(t('need_consent'), 'err');

    const btn = document.getElementById('crSubmit');
    btn.disabled = true;
    setMsg(t('sending'), '');

    try {
      const dataUrl = await fileToDataUrl(cvFile);
      const res = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          name,
          phone,
          email,
          city: document.getElementById('crCity').value.trim(),
          yearsExp: document.getElementById('crExp').value,
          currentRole: document.getElementById('crRole').value.trim(),
          expectedSalary: document.getElementById('crSalary').value.trim(),
          noticePeriod: document.getElementById('crNotice').value.trim(),
          linkedin: document.getElementById('crLink').value.trim(),
          message: document.getElementById('crMessage').value.trim(),
          consent: true,
          cv: { name: cvFile.name, dataUrl }
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('send_fail'));
      document.getElementById('crForm').style.display = 'none';
      document.getElementById('crSuccess').classList.add('show');
      setMsg('', '');
      document.getElementById('crSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      setMsg(err.message || t('send_fail'), 'err');
    } finally {
      btn.disabled = false;
    }
  }

  function bindForm() {
    const file = document.getElementById('crFile');
    const upload = document.getElementById('crUpload');
    const nameEl = document.getElementById('crFileName');
    file?.addEventListener('change', () => {
      cvFile = file.files && file.files[0] ? file.files[0] : null;
      nameEl.textContent = cvFile ? `${cvFile.name} · ${Math.round(cvFile.size / 1024)} KB` : '';
    });
    ['dragover', 'dragenter'].forEach((ev) => upload?.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.add('drag'); }));
    ['dragleave', 'drop'].forEach((ev) => upload?.addEventListener(ev, (e) => { e.preventDefault(); upload.classList.remove('drag'); }));
    upload?.addEventListener('drop', (e) => {
      const f = e.dataTransfer?.files?.[0];
      if (!f) return;
      cvFile = f;
      nameEl.textContent = `${f.name} · ${Math.round(f.size / 1024)} KB`;
    });
    document.getElementById('crForm')?.addEventListener('submit', submit);
    document.getElementById('crSearch')?.addEventListener('input', (e) => {
      query = e.target.value;
      renderJobs();
    });
    document.getElementById('crLangToggle')?.addEventListener('click', () => {
      localStorage.setItem('lb_lang', lang === 'ar' ? 'en' : 'ar');
      location.reload();
    });
  }

  async function init() {
    applyI18n();
    bindForm();
    document.getElementById('crYear').textContent = String(new Date().getFullYear());
    if (window.lucide) window.lucide.createIcons();
    try {
      const res = await fetch('/api/careers', { cache: 'no-store' });
      const data = await res.json();
      jobs = Array.isArray(data.jobs) ? data.jobs : [];
    } catch {
      jobs = [];
    }
    const statEl = document.getElementById('statJobs');
    if (statEl) { statEl.textContent = String(jobs.length); if (!jobs.length && statEl.parentElement) statEl.parentElement.hidden = true; }
    fillJobSelect();
    renderChips();
    renderJobs();
    if (window.lucide) window.lucide.createIcons();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
(() => { const cap = () => { document.querySelectorAll('input[type=text],input[type=url],input[type=email],input[type=tel],input:not([type])').forEach((i) => { if (!i.maxLength || i.maxLength < 0) i.maxLength = 200; }); document.querySelectorAll('textarea').forEach((t) => { if (!t.maxLength || t.maxLength < 0) t.maxLength = 2000; }); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cap); else cap(); })();

(function () {
  const map = (s) => s.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
  document.addEventListener('input', (e) => { const t = e.target; if (t && t.id === 'crPhone') { const n = map(t.value); if (n !== t.value) t.value = n; } });
})();
