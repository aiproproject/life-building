(() => {
  function pageInfo() {
    const m = location.pathname.match(/^\/project\/([A-Za-z0-9_-]+)/);
    if (m) return { type: 'project', id: m[1] };
    if (/careers/.test(location.pathname)) return { type: 'careers' };
    return { type: 'home' };
  }
  const lang = () => (localStorage.getItem('lb_lang') === 'en' ? 'en' : 'ar');
  const T = {
    ar: {
      title: 'مساعد لايف بيلدنج', sub: 'اسألني عن خدماتنا ومشاريعنا ووظائفنا', ph: 'اكتب سؤالك هنا', send: 'إرسال', close: 'إنهاء المحادثة', min: 'تصغير', open: 'افتح المساعد',
      hi: 'أهلاً بيك في لايف بيلدنج. أساعدك في خدماتنا ومشاريعنا والوظايف وطرق التواصل — والاستشارة الأولى مجانية. تحب تسأل عن إيه؟',
      chips: ['إيه خدماتكم؟', 'ورّيني مشاريعكم', 'عايز أبعت طلب', 'في وظايف متاحة؟'],
      view: 'شوف المشروع', wa: 'واتساب', call: 'اتصال', contactUs: 'تواصل معانا', inq: 'ابعت استفسار', lead: 'سجّل طلبك', cancel: 'إلغاء', skip: 'تخطي', confirm: 'تأكيد وإرسال', attach: 'إرفاق ملفات', noFiles: 'من غير ملفات', edit: 'ابدأ من جديد',
      L: { name: 'اسمك إيه؟', phone: 'رقم موبايلك للتواصل؟ (واتساب لو أمكن)', badPhone: 'الرقم مش واضح. اكتبه بالأرقام فقط، مثال: 01012345678', badName: 'اكتب اسمك بشكل واضح (حرفين على الأقل).', service: 'محتاج إيه بالظبط؟', loc: 'المشروع فين؟ (المدينة أو المنطقة)', area: 'المساحة التقريبية بالمتر؟ (أرقام فقط)', badArea: 'اكتب المساحة بالأرقام فقط، أو اضغط تخطي.', extra: 'تحب تقول لنا إيه في الرسالة؟ (الميزانية، الموعد المتوقع، احتياجك بالتفصيل)', files: 'عندك صور أو مخططات؟ (PDF, صور, DWG, ZIP, DOCX، لحد 8 ملفات، 12MB إجمالي)', sum: 'ده ملخص طلبك (هيتبعت معاه ملخص محادثتنا):', ok: 'تمام، الطلب اتبعت لفريق لايف بيلدنج وهنكلمك قريب. شكراً ليك.', okStored: 'تمام، طلبك اتسجل عندنا وهنكلمك قريب. لو الموضوع مستعجل كلمنا على واتساب. شكراً ليك.', fail: 'الطلب ماتبعتش. بياناتك محفوظة هنا، جرّب تاني أو ابعته على واتساب.', failFile: 'الملف ده نوعه مش مدعوم أو فيه مشكلة.', failRate: 'طلبات كتير في وقت قصير. استنى كام دقيقة وجرّب تاني.', failNet: 'مشكلة في الاتصال.', okNoFiles: 'الطلب اتبعت من غير الملفات (', okNoFiles2: '). ابعتلنا الملفات على واتساب وهنكمل.', retry: 'جرّب تاني', noFilesSend: 'ابعت من غير ملفات', big: 'الملف كبير أو نوعه مش مدعوم.', n: 'الاسم', p: 'الموبايل', s: 'الخدمة', lc: 'الموقع', ar: 'المساحة', ex: 'تفاصيل', fl: 'ملفات', svc: ['تصميم معماري', 'تنفيذ وبناء', 'تشطيبات', 'إشراف هندسي', 'استشارة هندسية', 'حاجة تانية'], tag: 'طلب من مساعد الموقع' }, err: 'المساعد مش متاح دلوقتي. ممكن تكلمنا على واتساب ونرد عليك بسرعة.', rate: 'الأسئلة كتير دلوقتي، جرّب بعد شوية أو كلمنا على واتساب.'
    },
    en: {
      title: 'Life Building Assistant', sub: 'Ask about our services, projects and jobs', ph: 'Type your question', send: 'Send', close: 'End chat', min: 'Minimize', open: 'Open assistant',
      hi: 'Welcome to Life Building. I can help with our services, projects and jobs — and the first consultation is free. What would you like to know?',
      chips: ['What are your services?', 'Show me your projects', 'I want to send a request', 'Any open jobs?'],
      view: 'View project', wa: 'WhatsApp', call: 'Call', contactUs: 'Contact us', inq: 'Send an inquiry', lead: 'Request a quote', cancel: 'Cancel', skip: 'Skip', confirm: 'Confirm and send', attach: 'Attach files', noFiles: 'No files', edit: 'Start over',
      L: { name: 'What is your name?', phone: 'Your mobile number? (WhatsApp if possible)', badPhone: 'That number looks wrong. Digits only, e.g. 01012345678', badName: 'Please type your name (2 letters at least).', service: 'What do you need?', loc: 'Where is the project? (city or area)', area: 'Approximate area in m2? (digits only)', badArea: 'Digits only please, or tap Skip.', extra: 'What would you like to tell us? (budget, expected timing, what you need in detail)', files: 'Any photos or drawings? (PDF, images, DWG, ZIP, DOCX, up to 8 files, 12MB total)', sum: 'Here is your request (a summary of our chat is sent with it):', ok: 'Done. Your request was sent to the Life Building team and we will contact you soon. Thank you.', okStored: 'Done. Your request is recorded and we will contact you soon. If it is urgent, message us on WhatsApp. Thank you.', fail: 'The request was not sent. Your details are kept here, try again or use WhatsApp.', failFile: 'This file type is not supported or the file is damaged.', failRate: 'Too many requests in a short time. Please wait a few minutes and try again.', failNet: 'Connection problem.', okNoFiles: 'Your request was sent without the files (', okNoFiles2: '). Please send them on WhatsApp and we will continue.', retry: 'Try again', noFilesSend: 'Send without files', big: 'File is too large or not supported.', n: 'Name', p: 'Mobile', s: 'Service', lc: 'Location', ar: 'Area', ex: 'Details', fl: 'Files', svc: ['Architectural design', 'Construction', 'Finishing', 'Engineering supervision', 'Consultation', 'Something else'], tag: 'Request from website assistant' }, err: 'The assistant is unavailable right now. Please reach us on WhatsApp and we will reply quickly.', rate: 'Too many questions right now. Please try again shortly or message us on WhatsApp.'
    }
  };
  let panel, fab, msgsEl, chipsEl, handoffEl, input, sendBtn, waNumber = '201065188153', callNumber = '';
  let history = [];
  let busy = false;
  try { history = JSON.parse(sessionStorage.getItem('lba_hist') || '[]').slice(-12); } catch { history = []; }

  const svgChat = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><line x1="24" y1="5" x2="24" y2="11" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle class="lba-ant" cx="24" cy="4.6" r="3" fill="#fff"/><rect x="8" y="12" width="32" height="25" rx="10" fill="#fff"/><rect x="3.5" y="21" width="4" height="8" rx="2" fill="#fff"/><rect x="40.5" y="21" width="4" height="8" rx="2" fill="#fff"/><rect x="12.5" y="17" width="23" height="15" rx="7" fill="#A61C20"/><g class="lba-eyes"><rect x="17" y="22" width="4.4" height="6" rx="2.2" fill="#fff"/><rect x="26.6" y="22" width="4.4" height="6" rx="2.2" fill="#fff"/></g><path d="M19 40.5c1.6 1.5 3.4 2.2 5 2.2s3.4-.7 5-2.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path class="lba-spark" d="M40 5l1.2 2.8L44 9l-2.8 1.2L40 13l-1.2-2.8L36 9l2.8-1.2z" fill="#fff"/></svg>';
  const svgSend = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';

  function addMsg(role, text, links) {
    if (chipsEl && chipsEl.parentNode === msgsEl) { msgsEl.parentNode.insertBefore(chipsEl, msgsEl.nextSibling); chipsEl.classList.remove('lba-chips-in'); }
    const d = document.createElement('div');
    d.className = 'lba-m ' + (role === 'user' ? 'me' : 'bot');
    if (role !== 'user') d.setAttribute('role', 'status'); // a completed reply is announced once; streamed tokens are not
    const valid = []; const seenL = new Set();
    (links || []).forEach((l) => { if (/^[A-Za-z0-9_-]{1,40}$/.test(String(l.id)) && !seenL.has(l.id) && String(l.title || '').trim()) { seenL.add(l.id); valid.push({ id: String(l.id), title: String(l.title).trim().slice(0, 80) }); } });
    const mkTag = (l, label, inline) => { const a = document.createElement('a'); a.className = inline ? 'lba-link' : 'lba-tag'; a.href = '/project/' + encodeURIComponent(l.id); a.textContent = label; return a; };
    const used = new Set();
    const addPlain = (chunk) => {
      String(chunk).split(/(\/careers\b|https?:\/\/[^\s]+)/g).forEach((p) => {
        if (/^(\/careers\b|https?:\/\/)/.test(p)) {
          const a = document.createElement('a');
          a.href = p; a.textContent = p;
          if (p.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          d.appendChild(a);
        } else d.appendChild(document.createTextNode(p));
      });
    };
    let rest = String(text);
    if (valid.length) {
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp('[«"“]?(' + valid.map((l) => esc(l.title)).join('|') + ')[»"”]?', 'g');
      let last = 0, m;
      while ((m = re.exec(rest))) {
        const l = valid.find((x) => x.title === m[1]); if (!l) continue;
        addPlain(rest.slice(last, m.index)); d.appendChild(mkTag(l, l.title, true)); used.add(l.id); last = m.index + m[0].length;
      }
      rest = rest.slice(last);
    }
    addPlain(rest);
    const missing = valid.filter((l) => !used.has(l.id));
    if (missing.length) { const row = document.createElement('div'); row.className = 'lba-tags'; missing.forEach((l) => row.appendChild(mkTag(l, l.title))); d.appendChild(row); }
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }
  function typing() {
    const d = document.createElement('div');
    d.className = 'lba-m bot lba-typing';
    d.innerHTML = '<i></i><i></i><i></i>';
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }
  function save() { try { sessionStorage.setItem('lba_hist', JSON.stringify(history.slice(-10))); } catch {} }

  function inlineActions(strong) {
    msgsEl.querySelectorAll('.lba-inline-actions').forEach((x) => x.remove());
    const t = T[lang()];
    const row = document.createElement('div');
    row.className = 'lba-inline-actions' + (strong ? ' lba-strong' : '');
    const mk = (cls, label, href, ext) => { const x = document.createElement('a'); x.className = cls; x.textContent = label; x.href = href; if (ext) { x.target = '_blank'; x.rel = 'noopener noreferrer'; } return x; };
    // one clear CTA (WhatsApp) keeps the panel calm; the contact form is one scroll away
    row.appendChild(mk('lba-wa', t.wa, 'https://wa.me/' + waNumber, true));
    msgsEl.appendChild(row);
    syncActions();
    msgsEl.scrollTop = msgsEl.scrollHeight;
  }
  function syncActions() {
    const row = msgsEl.querySelector('.lba-inline-actions');
    if (!row) return;
    const stickyVisible = handoffEl && getComputedStyle(handoffEl).display !== 'none';
    row.style.display = stickyVisible ? 'none' : 'flex';
  }
  window.addEventListener('resize', () => setTimeout(() => { try { syncActions(); } catch {} }, 80));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => setTimeout(() => { try { syncActions(); } catch {} }, 80));
  function showHandoff(show) {
    const t = T[lang()];
    handoffEl.innerHTML = '';
    const mk = (cls, label, href, ext) => { const x = document.createElement('a'); x.className = cls; x.textContent = label; x.href = href; if (ext) { x.target = '_blank'; x.rel = 'noopener noreferrer'; } return x; };
    const wa = mk('lba-wa', t.wa, 'https://wa.me/' + waNumber, true);
    const items = [wa];
    handoffEl.append(...items);
    handoffEl.classList.add('lba-show');
    handoffEl.classList.toggle('lba-strong', Boolean(show));
  }

  // ---- lead wizard (deterministic, explicit confirmation, no model involved) ----
  let lead = null; // { step, d, files }
  const digits = (s) => String(s).replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)));
  const clean = (s, n) => String(s || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  function actions(buttons) {
    chipsEl.innerHTML = ''; chipsEl.style.display = 'flex';
    buttons.forEach(([label, fn, cls]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lba-chip' + (cls ? ' ' + cls : ''); b.textContent = label; b.addEventListener('click', fn); chipsEl.appendChild(b); });
  }
  function leadStart() {
    const t = T[lang()].L;
    lead = { step: 'name', d: {}, files: [] };
    showHandoff(false);
    addMsg('bot', t.name);
    actions([[T[lang()].cancel, leadCancel]]);
    input.placeholder = T[lang()].L.name;
  }
  function leadCancel() { lead = null; input.placeholder = T[lang()].ph; chipsEl.innerHTML = ''; chipsEl.style.display = 'none'; }
  function leadNext(step) {
    const t = T[lang()], L = t.L;
    lead.step = step;
    if (step === 'phone') { addMsg('bot', L.phone); actions([[t.cancel, leadCancel]]); }
    else if (step === 'service') { addMsg('bot', L.service); actions(L.svc.map((x) => [x, () => { addMsg('user', x); lead.d.service = x; leadNext('loc'); }])); }
    else if (step === 'loc') { addMsg('bot', L.loc); actions([[t.skip, () => { lead.d.loc = ''; leadNext('area'); }], [t.cancel, leadCancel]]); }
    else if (step === 'area') { addMsg('bot', L.area); actions([[t.skip, () => { lead.d.area = ''; leadNext('extra'); }], [t.cancel, leadCancel]]); }
    else if (step === 'extra') { addMsg('bot', L.extra); actions([[t.skip, () => { lead.d.extra = ''; leadNext('files'); }], [t.cancel, leadCancel]]); }
    else if (step === 'files') {
      addMsg('bot', L.files);
      actions([[t.attach, pickFiles], [t.noFiles, () => leadNext('confirm')], [t.cancel, leadCancel]]);
    } else if (step === 'confirm') {
      const d = lead.d;
      const lines = [L.sum, `${L.n}: ${d.name}`, `${L.p}: ${d.phone}`, `${L.s}: ${d.service}`, d.loc ? `${L.lc}: ${d.loc}` : '', d.area ? `${L.ar}: ${d.area} m²` : '', d.extra ? `${L.ex}: ${d.extra}` : '', lead.files.length ? `${L.fl}: ${lead.files.map((f) => f.name).join(', ')}` : ''].filter(Boolean);
      addMsg('bot', lines.join('\n'));
      actions([[t.confirm, leadSubmit, 'lba-chip-main'], [t.edit, leadStart], [t.cancel, leadCancel]]);
    }
  }
  function pickFiles() {
    const t = T[lang()].L;
    const f = document.createElement('input'); f.type = 'file'; f.multiple = true; f.accept = '.pdf,.jpg,.jpeg,.png,.webp,.heic,.avif,.gif,.bmp,.dwg,.zip,.docx,image/*';
    f.addEventListener('change', async () => {
      const list = [...f.files];
      let used = lead.files.reduce((n, x) => n + (x.size || 0), 0);
      for (const file of list) {
        if (lead.files.length >= 8 || used + file.size > 12 * 1024 * 1024) { addMsg('bot', t.big + ' (' + file.name + ')'); continue; }
        const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(''); r.readAsDataURL(file); });
        if (dataUrl) { lead.files.push({ name: file.name, dataUrl, size: file.size }); used += file.size; }
      }
            leadNext('confirm');
    });
    f.click();
  }
  function leadInput(text) {
    const t = T[lang()], L = t.L;
    const v = clean(text, 300);
    addMsg('user', v);
    if (lead.step === 'name') { if (v.length < 2) { addMsg('bot', L.badName); return; } lead.d.name = clean(v, 80); leadNext('phone'); }
    else if (lead.step === 'phone') { const p = digits(v).replace(/[\s\-()]/g, ''); if (!/^\+?\d{8,15}$/.test(p)) { addMsg('bot', L.badPhone); return; } lead.d.phone = p; leadNext('service'); }
    else if (lead.step === 'service') { lead.d.service = clean(v, 100); leadNext('loc'); }
    else if (lead.step === 'loc') { lead.d.loc = clean(v, 120); leadNext('area'); }
    else if (lead.step === 'area') { const n = digits(v).replace(/[^\d.]/g, ''); if (!n || Number(n) <= 0 || Number(n) > 10000000) { addMsg('bot', L.badArea); return; } lead.d.area = n; leadNext('extra'); }
    else if (lead.step === 'extra') { lead.d.extra = clean(v, 600); leadNext('files'); }
    else if (lead.step === 'files') { leadNext('confirm'); }
    else if (lead.step === 'confirm') { addMsg('bot', L.sum); }
  }
  async function postLead(files) {
    const d = lead.d, L = T[lang()].L;
    const message = [`[${L.tag}]`, d.loc ? `${L.lc}: ${d.loc}` : '', d.area ? `${L.ar}: ${d.area} m2` : '', d.extra ? `${L.ex}: ${d.extra}` : '', `Page: ${location.pathname}`].filter(Boolean).join('\n');
    const r = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'contact', channel: 'direct', name: d.name, phone: d.phone, service: d.service, area: d.area, message, chat: history.slice(-12).map((m) => ({ role: m.role, text: m.content })), files: files.map((x) => ({ name: x.name, dataUrl: x.dataUrl })) }) });
    if (r.ok) { let sent = true; try { sent = (await r.json()).emailDispatched !== false; } catch {} return { ok: true, sent }; }
    let err = ''; try { err = String((await r.json()).error || ''); } catch {}
    return { ok: false, status: r.status, err };
  }
  async function leadSubmit() {
    const t = T[lang()], L = t.L;
    chipsEl.innerHTML = ''; chipsEl.style.display = 'none';
    const dots = typing();
    let res;
    try { res = await postLead(lead.files); } catch { res = { ok: false, status: 0, err: 'net' }; }
    let sentNoFiles = false;
    if (!res.ok && lead.files.length && res.status !== 429) {
      // never lose the lead: retry once without the files
      const reason = /Unsupported|attachment/i.test(res.err) ? L.failFile : (res.status === 0 ? L.failNet : (res.status === 413 ? L.big : L.fail));
      try { const r2 = await postLead([]); if (r2.ok) { sentNoFiles = reason; res = r2; } } catch {}
    }
    dots.remove();
    if (res.ok) {
      addMsg('bot', sentNoFiles ? L.okNoFiles + sentNoFiles + L.okNoFiles2 : (res.sent === false ? L.okStored : L.ok));
      leadCancel();
      showHandoff(true);
      return;
    }
    const why = res.status === 429 ? L.failRate : (res.status === 0 ? L.failNet : '');
    addMsg('bot', (why ? why + '\n' : '') + L.fail);
    showHandoff(true);
    const btns = [[L.retry, leadSubmit, 'lba-chip-main']];
    if (lead.files.length) btns.push([L.noFilesSend, () => { lead.files = []; leadSubmit(); }]);
    btns.push([t.cancel, leadCancel]);
    actions(btns);
  }

  // ---- local smart answers (no model): used for chips and as a fallback when the AI is busy ----
  let siteC = null;
  const tr2 = (o) => (o && typeof o === 'object' ? o[lang()] || o.ar || o.en || '' : o || '');
  function projectMatch(q) {
    const toks = String(q).split(/[\s،,؟?.!]+/).map((x) => x.replace(/^ال/, '')).filter((x) => x.length >= 4 && !/^(مشروع|مشاريع|مشروعات|project|projects|عندكم|عايز|ورين|show|your|have|what|which)/i.test(x));
    if (!toks.length) return [];
    return ((siteC && siteC.projects) || []).filter((p) => { const hay = [tr2(p.title), tr2(p.location), tr2(p.badge), (p.title && p.title.en) || '', (p.location && p.location.en) || ''].join(' ').toLowerCase(); return toks.some((t) => hay.includes(t.toLowerCase())); });
  }
  function intentOf(text) {
    const q = String(text || '').toLowerCase();
    if (/وظ\S{0,3}ف|شغل|توظيف|تقديم|job|career|hiring|vacanc|apply|cv/.test(q)) return 'jobs';
    if (/سعر|اسعار|أسعار|تكلف|بكام|price|cost|estimate|how much/.test(q)) return 'price';
    if (projectMatch(q).length) return 'projmatch';
    if (/مشروع|مشاريع|أعمال|اعمال|project|portfolio|work/.test(q)) return 'projects';
    if (/خدم|service|تصميم|تشطيب|إشراف|اشراف|design|finishing|supervis/.test(q)) return 'services';
    if (/قطاع|sector/.test(q)) return 'sectors';
    if (/طلب|عرض سعر|quote|request|معاينة/.test(q)) return 'request';
    if (/فرع|فروع|branch|اسكندر|إسكندر|alexandria|مقر|عنوان|address|headquarter|فين|where are you|located/.test(q)) return 'branches';
    if (/تواصل|رقم|تليفون|موبايل|واتس|اتصال|عنوان|فرع|فروع|contact|phone|call|whatsapp|address|branch|location|email/.test(q)) return 'contact';
    return 'general';
  }
  async function localAnswer(intent, qtext) {
    const ar = lang() === 'ar';
    const c = siteC || {};
    if (intent === 'services') {
      const n = ((c.services || []).map((x) => tr2(x.title)).filter(Boolean)).length;
      return { reply: ar ? 'خدماتنا ' + n + ' خدمة في 3 مجموعات: تصميم واستشارات، تنفيذ وتشطيبات، وإدارة مشروعات وتراخيص. اضغط أي خدمة في الصفحة تشوف تفاصيلها.' : 'We offer ' + n + ' services in 3 groups: design & consulting, construction & finishing, and project management & licensing. Tap any service on the page for details.', links: [] };
    }
    if (intent === 'price') {
      return { reply: ar ? 'مش بننشر أسعار جاهزة — كل مشروع بيتقدّر حسب تفاصيله. الاستشارة الأولى مجانية: سجّل طلبك أو ابعتلنا على واتساب وهنرد عليك.' : 'We do not publish fixed prices — every project is priced from its own details. The first consultation is free: send a request or message us on WhatsApp and we will reply.', links: [], lead: true };
    }
    if (intent === 'sectors') {
      const l = (c.sectors || []).map((x) => tr2(x.title)).filter(Boolean);
      return { reply: (ar ? 'قطاعاتنا: ' : 'Our sectors: ') + l.join(ar ? '، ' : ', ') + '.', links: [] };
    }
    if (intent === 'projects') {
      const ps = (c.projects || []).filter((p) => p && p.id);
      const links = ps.slice(0, 6).map((p) => ({ id: String(p.id), title: tr2(p.title) })).filter((x) => x.title);
      return { reply: links.length ? (ar ? 'دي مشروعاتنا. اضغط على أي مشروع تشوف تفاصيله:' : 'Here are our projects. Tap one for details:') : (ar ? 'هنضيف مشروعاتنا هنا قريب. كلمنا ونفهم طلبك.' : 'Projects will appear here soon. Contact us and we will help.'), links };
    }
    if (intent === 'projmatch') {
      const ms = projectMatch(String(qtext || '').toLowerCase()).slice(0, 4);
      return { reply: (ar ? 'ده اللي عندنا:\n' : 'Here is what we have:\n') + ms.map((p) => '- ' + tr2(p.title) + (tr2(p.location) ? ' (' + tr2(p.location) + ')' : '')).join('\n'), links: ms.map((p) => ({ id: String(p.id), title: tr2(p.title) })) };
    }
    if (intent === 'branches') {
      const bs = (c.branches || []);
      const q = String(qtext || '').toLowerCase();
      const hit = bs.filter((b) => [tr2(b.city), tr2(b.badge), (b.city && b.city.en) || ''].join(' ').toLowerCase().split(/[\s—-]+/).some((w) => w.length > 3 && q.includes(w.replace(/^ال/, ''))));
      const list = bs.map((b) => '- ' + tr2(b.badge) + ': ' + tr2(b.city)).join('\n');
      return { reply: (hit.length ? (ar ? 'أيوه، عندنا:\n' + hit.map((b) => '- ' + tr2(b.badge) + ': ' + tr2(b.city) + ' - ' + tr2(b.address)).join('\n') : 'Yes:\n' + hit.map((b) => '- ' + tr2(b.badge) + ': ' + tr2(b.city) + ' - ' + tr2(b.address)).join('\n')) : (ar ? 'مفيش فرع في المكان ده حاليًا. دي أماكننا:\n' : 'We do not have a branch there right now. Our locations:\n') + list), links: [] };
    }
    if (intent === 'jobs') {
      let jobs = [];
      try { jobs = (await (await fetch('/api/careers', { cache: 'no-store' })).json()).jobs || []; } catch {}
      if (!jobs.length) return { reply: ar ? 'مفيش وظايف مفتوحة دلوقتي. تقدر تبعت بياناتك من صفحة الوظائف ونتواصل معاك: /careers' : 'No open jobs right now. You can still send your details on the careers page: /careers', links: [] };
      return { reply: (ar ? 'الوظائف المتاحة:\n' : 'Open jobs:\n') + jobs.slice(0, 6).map((j) => '- ' + tr2(j.title) + (tr2(j.exp) ? ' (' + tr2(j.exp) + ')' : '')).join('\n') + (ar ? '\nللتقديم: /careers' : '\nTo apply: /careers'), links: [] };
    }
    if (intent === 'request') return { reply: ar ? 'تمام. هاخد منك بياناتك على خطوات بسيطة وفريقنا يتواصل معاك.' : 'Sure. I will take your details in a few simple steps and our team will contact you.', links: [], lead: true };
    if (intent === 'contact') return { reply: ar ? 'تقدر تتواصل معانا بأي طريقة من الأزرار تحت.' : 'You can reach us any way using the buttons below.', links: [] };
    return null;
  }
  async function answerLocally(text, forced) {
    const intent = forced || intentOf(text);
    const a = await localAnswer(intent, text);
    const ar = lang() === 'ar';
    const out = a || { reply: ar ? 'أقدر أساعدك في الخدمات والمشروعات والوظائف والتواصل. اختار من الأزرار أو اتواصل مع فريقنا مباشرة.' : 'I can help with services, projects, jobs and contact. Pick a button below or reach our team directly.', links: [] };
    addMsg('bot', out.reply, out.links);
    history.push({ role: 'assistant', content: out.reply, links: out.links || [] }); save();
    showHandoff(false);
    inlineActions(false);
    if (out.lead) actions([[T[lang()].lead, leadStart, 'lba-chip-main']]);
    else if (intent === 'general' || !a) showSuggest();
    if (!lead) chipsEl.style.display = 'flex';
  }
  function showSuggest() {
    const ar = lang() === 'ar';
    actions([[ar ? 'الخدمات' : 'Services', () => { addMsg('user', ar ? 'الخدمات' : 'Services'); answerLocally('', 'services'); }], [ar ? 'المشروعات' : 'Projects', () => { addMsg('user', ar ? 'المشروعات' : 'Projects'); answerLocally('', 'projects'); }], [ar ? 'الوظائف' : 'Jobs', () => { addMsg('user', ar ? 'الوظائف' : 'Jobs'); answerLocally('', 'jobs'); }]]);
  }

  async function ask(text) {
    if (lead && text.trim()) { leadInput(text); return; }
    if (busy || !text.trim()) return;
    { const it = intentOf(text); if (['branches', 'projmatch', 'jobs', 'services', 'sectors', 'price'].includes(it) && text.trim().split(/\s+/).length <= 6) { chipsEl.style.display = 'none'; addMsg('user', text); history.push({ role: 'user', content: text }); save(); await answerLocally(text, it); return; } }
    busy = true; sendBtn.disabled = true;
    chipsEl.style.display = 'none';
    addMsg('user', text);
    history.push({ role: 'user', content: text }); save();
    const dots = typing();
    const t = T[lang()];
    try {
      const payload = { lang: lang(), page: pageInfo(), messages: history.map((m) => ({ role: m.role, content: m.content })) };
      let j = null;
      let r = null;
      try {
        r = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ stream: true }, payload)) });
        if (r.status === 429) { dots.remove(); await answerLocally(text); return; }
        if (r.ok && r.body && r.body.getReader) {
          const rd = r.body.getReader(); const dec = new TextDecoder(); let buf = ''; let acc = ''; let el = null;
          for (;;) {
            const { value, done } = await rd.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let i;
            while ((i = buf.indexOf('\n\n')) >= 0) {
              const ev = buf.slice(0, i).trim(); buf = buf.slice(i + 2);
              if (!ev.startsWith('data:')) continue;
              let o; try { o = JSON.parse(ev.slice(5)); } catch { continue; }
              if (o.d) {
                if (!el) { dots.remove(); addMsg('bot', ''); el = msgsEl.lastElementChild; }
                acc += o.d; el.textContent = acc; msgsEl.scrollTop = msgsEl.scrollHeight;
              }
              if (o.done) j = o;
              if (o.error) j = { error: true };
            }
          }
          if (el && j && j.reply !== undefined) el.remove();
        }
      } catch { j = null; }
      if (!j || j.error) {
        if (r && r.status === 429) { dots.remove(); await answerLocally(text); return; }
        const r2 = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (r2.status === 429) { dots.remove(); await answerLocally(text); return; }
        if (!r2.ok) throw new Error('x');
        j = await r2.json();
      }
      dots.remove();
      document.querySelectorAll('.lba-msgs .lba-typing').forEach((x) => x.remove());
      if (j.local || !j.reply || String(j.reply).trim().length < 2) { await answerLocally(text); return; }
      addMsg('bot', j.reply, j.links);
      history.push({ role: 'assistant', content: j.reply, links: j.links || [] }); save();
      showHandoff(j.handoff);
      inlineActions(j.handoff);
      if (j.lead) actions([[t.lead, leadStart, 'lba-chip-main']]);
    } catch {
      dots.remove();
      await answerLocally(text);
    } finally {
      busy = false; sendBtn.disabled = false; input.focus(); if (!lead) chipsEl.style.display = 'flex';
    }
  }

  function render() {
    const t = T[lang()];
    panel.setAttribute('aria-label', t.title);
    panel.querySelector('.lba-head-t b').textContent = t.title;
    panel.querySelector('.lba-head-t small').textContent = t.sub;
    panel.querySelector('.lba-close').setAttribute('aria-label', t.close);
    panel.querySelector('.lba-min').setAttribute('aria-label', t.min);
    input.placeholder = t.ph; input.setAttribute('aria-label', t.ph);
    sendBtn.setAttribute('aria-label', t.send);
    fab.setAttribute('aria-label', t.open);
    panel.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    msgsEl.innerHTML = '';
    addMsg('bot', t.hi);
    history.forEach((m) => addMsg(m.role, m.content, m.links));
    if (history.length && history[history.length - 1].role === 'assistant') inlineActions(false);
    chipsEl.innerHTML = '';
    t.chips.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lba-chip'; b.textContent = c;
      b.addEventListener('click', () => { if (i === 2) { addMsg('user', c); leadStart(); } else { chipsEl.style.display = 'none'; addMsg('user', c); history.push({ role: 'user', content: c }); save(); answerLocally(c, ['services', 'projects', 'request', 'jobs'][i]); } });
      chipsEl.appendChild(b);
    });
    chipsEl.style.display = history.length ? 'none' : 'flex';
    if (!history.length) { chipsEl.classList.add('lba-chips-in'); msgsEl.appendChild(chipsEl); }
    showHandoff(false);
  }

  let fabMoved = false;
  function initFabDrag() {
    const KEY = 'lba_fab'; const M = 8;
    const vh = () => (window.visualViewport ? window.visualViewport.height : window.innerHeight);
    const place = (side, ratio) => {
      const h = fab.offsetHeight || 54;
      const y = Math.min(Math.max(M, ratio * (vh() - h)), Math.max(M, vh() - h - M));
      fab.style.top = y + 'px'; fab.style.bottom = 'auto';
      fab.style.left = side === 'l' ? '10px' : 'auto'; fab.style.right = side === 'r' ? '10px' : 'auto';
      fab.style.insetInlineEnd = 'auto';
    };
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
    const apply = () => { if (saved && (saved.s === 'l' || saved.s === 'r') && Number.isFinite(saved.y)) place(saved.s, saved.y); };
    apply();
    window.addEventListener('resize', apply);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', apply);
    fab.style.touchAction = 'none';
    let st = null;
    fab.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      const r = fab.getBoundingClientRect();
      st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, drag: false };
    });
    fab.addEventListener('pointermove', (e) => {
      if (!st || e.pointerId !== st.id) return;
      if (!st.drag && Math.hypot(e.clientX - st.sx, e.clientY - st.sy) > 8) { st.drag = true; fab.setPointerCapture(e.pointerId); fab.classList.add('lba-drag'); }
      if (!st.drag) return;
      const h = fab.offsetHeight, w = fab.offsetWidth;
      const x = Math.min(Math.max(M, e.clientX - st.ox), window.innerWidth - w - M);
      const y = Math.min(Math.max(M, e.clientY - st.oy), vh() - h - M);
      fab.style.left = x + 'px'; fab.style.right = 'auto'; fab.style.top = y + 'px'; fab.style.bottom = 'auto'; fab.style.insetInlineEnd = 'auto';
    });
    const end = (e) => {
      if (!st || e.pointerId !== st.id) return;
      const was = st.drag; st = null;
      if (!was) return;
      fabMoved = true; setTimeout(() => { fabMoved = false; }, 400);
      fab.classList.remove('lba-drag');
      const r = fab.getBoundingClientRect();
      const side = r.left + r.width / 2 < window.innerWidth / 2 ? 'l' : 'r';
      const ratio = Math.min(1, Math.max(0, r.top / Math.max(1, vh() - r.height)));
      saved = { s: side, y: ratio };
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {}
      fab.classList.add('lba-snap'); place(side, ratio); setTimeout(() => fab.classList.remove('lba-snap'), 260);
    };
    fab.addEventListener('pointerup', end); fab.addEventListener('pointercancel', end);
  }

  function build() {
    fab = document.createElement('button');
    fab.type = 'button'; fab.className = 'lba-fab'; fab.innerHTML = svgChat;
    panel = document.createElement('div');
    panel.className = 'lba-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'مساعد لايف بيلدنج');
    panel.innerHTML = '<div class="lba-head"><div class="lba-head-t"><b></b><small></small></div><button type="button" class="lba-min" aria-label="Minimize"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg></button><button type="button" class="lba-close">&times;</button></div><div class="lba-msgs" aria-live="off"></div><div class="lba-chips"></div><div class="lba-handoff"></div><form class="lba-form"><input type="text" maxlength="500" autocomplete="off" /><button type="submit" class="lba-send"></button></form>';
    msgsEl = panel.querySelector('.lba-msgs'); chipsEl = panel.querySelector('.lba-chips'); handoffEl = panel.querySelector('.lba-handoff');
    input = panel.querySelector('input'); sendBtn = panel.querySelector('.lba-send'); sendBtn.innerHTML = svgSend;
    document.body.append(fab, panel);
    // dim and shrink the robot while the visitor is scrolling so it never covers the text
    let dimT = null;
    window.addEventListener('scroll', () => {
      if (!fab || fab.style.display === 'none') return;
      fab.classList.add('lba-dim');
      clearTimeout(dimT);
      dimT = setTimeout(() => fab.classList.remove('lba-dim'), 700);
    }, { passive: true });
    render();
    const minP = () => { try { sessionStorage.removeItem('lba_open'); } catch {} panel.classList.remove('lba-open'); fab.style.display = ''; fab.classList.add('lba-has'); fab.focus(); };
    const endP = () => { try { sessionStorage.removeItem('lba_open'); } catch {} history = []; save(); leadCancel(); panel.classList.remove('lba-open'); fab.style.display = ''; fab.classList.remove('lba-has'); render(); };
    const fit = () => { const v = window.visualViewport; if (!v || !panel || window.innerWidth > 600) { if (panel) { panel.style.bottom = ''; panel.style.height = ''; panel.style.maxHeight = ''; } return; } const kb = Math.max(0, window.innerHeight - v.height - v.offsetTop); if (kb > 80) { panel.classList.add('lba-kb'); panel.style.bottom = (kb + 8) + 'px'; panel.style.height = Math.min(v.height - 16, 440) + 'px'; panel.style.maxHeight = (v.height - 16) + 'px'; } else { panel.classList.remove('lba-kb'); panel.style.bottom = ''; panel.style.height = ''; panel.style.maxHeight = ''; } msgsEl.scrollTop = msgsEl.scrollHeight; };
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', fit); window.visualViewport.addEventListener('scroll', fit); }
    const openP = () => { panel.classList.add('lba-open'); fab.style.display = 'none'; try { sessionStorage.setItem('lba_open', '1'); } catch {} input.focus(); };
    const closeP = minP;
    fab.addEventListener('click', (e) => { if (fabMoved) { e.preventDefault(); fabMoved = false; return; } openP(); });
    initFabDrag();
    panel.querySelector('.lba-min').addEventListener('click', minP);
    panel.querySelector('.lba-close').addEventListener('click', endP);
    // Keyboard: Escape closes from anywhere while open, and Tab stays trapped inside the open panel.
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('lba-open')) closeP(); });
    panel.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...panel.querySelectorAll('button, a[href], input')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
    });
    panel.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
    try { sessionStorage.removeItem('lba_open'); } catch {}
    document.addEventListener('focusin', (e) => { const t = e.target; if (t && t.matches && t.matches('input,textarea,select') && !panel.contains(t)) fab.classList.add('lba-away'); });
    document.addEventListener('focusout', () => { setTimeout(() => { const t = document.activeElement; if (!(t && t.matches && t.matches('input,textarea,select') && !panel.contains(t))) fab.classList.remove('lba-away'); }, 150); });
    let last = lang();
    new MutationObserver(() => { if (lang() !== last) { last = lang(); render(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  async function init() {
    try {
      const s = await (await fetch('/api/assistant/status')).json();
      if (!s.enabled) return;
      try { const c = await window.lbGetContent(); siteC = c; const w = String(c?.contact?.whatsappNumber || '').replace(/\D/g, ''); if (w) waNumber = w; const ph = String(c?.contact?.primaryPhone || '').replace(/[^\d+]/g, ''); if (ph) callNumber = ph; } catch {}
      build();
    } catch {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
