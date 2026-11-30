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
      title: 'مساعد لايف بيلدنج', sub: 'اسألني عن خدماتنا ومشاريعنا ووظائفنا', ph: 'اكتب سؤالك هنا', send: 'إرسال', close: 'إغلاق', open: 'افتح المساعد',
      hi: 'أهلاً بيك في لايف بيلدنج. أقدر أساعدك في معلومات عن خدماتنا ومشاريعنا والوظائف وطرق التواصل. تحب تسأل عن إيه؟',
      chips: ['إيه خدماتكم؟', 'ورّيني مشاريعكم', 'عايز تقدير تكلفة', 'في وظايف متاحة؟'],
      wa: 'واتساب', inq: 'ابعت استفسار', err: 'المساعد مش متاح دلوقتي. ممكن تكلمنا على واتساب ونرد عليك بسرعة.', rate: 'الأسئلة كتير دلوقتي، جرّب بعد شوية أو كلمنا على واتساب.'
    },
    en: {
      title: 'Life Building Assistant', sub: 'Ask about our services, projects and jobs', ph: 'Type your question', send: 'Send', close: 'Close', open: 'Open assistant',
      hi: 'Welcome to Life Building. I can help with our services, projects, jobs and how to reach us. What would you like to know?',
      chips: ['What are your services?', 'Show me your projects', 'I need a cost estimate', 'Any open jobs?'],
      wa: 'WhatsApp', inq: 'Send an inquiry', err: 'The assistant is unavailable right now. Please reach us on WhatsApp and we will reply quickly.', rate: 'Too many questions right now. Please try again shortly or message us on WhatsApp.'
    }
  };
  let panel, fab, msgsEl, chipsEl, handoffEl, input, sendBtn, waNumber = '201065188153';
  let history = [];
  let busy = false;
  try { history = JSON.parse(sessionStorage.getItem('lba_hist') || '[]').slice(-10); } catch { history = []; }

  const svgChat = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  const svgSend = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';

  function addMsg(role, text) {
    const d = document.createElement('div');
    d.className = 'lba-m ' + (role === 'user' ? 'me' : 'bot');
    const parts = String(text).split(/(\/careers\b|https?:\/\/[^\s]+)/g);
    parts.forEach((p) => {
      if (/^(\/careers\b|https?:\/\/)/.test(p)) {
        const a = document.createElement('a');
        a.href = p; a.textContent = p;
        if (p.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        d.appendChild(a);
      } else d.appendChild(document.createTextNode(p));
    });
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

  function showHandoff(show) {
    const t = T[lang()];
    handoffEl.innerHTML = '';
    const wa = document.createElement('a');
    wa.className = 'lba-wa'; wa.textContent = t.wa; wa.target = '_blank'; wa.rel = 'noopener noreferrer';
    wa.href = 'https://wa.me/' + waNumber;
    const inq = document.createElement('a');
    inq.className = 'lba-inq'; inq.textContent = t.inq; inq.href = location.pathname === '/' ? '#contact' : '/#contact';
    inq.addEventListener('click', () => panel.classList.remove('lba-open'));
    handoffEl.append(wa, inq);
    handoffEl.classList.toggle('lba-show', Boolean(show));
  }

  async function ask(text) {
    if (busy || !text.trim()) return;
    busy = true; sendBtn.disabled = true;
    chipsEl.style.display = 'none';
    addMsg('user', text);
    history.push({ role: 'user', content: text }); save();
    const dots = typing();
    const t = T[lang()];
    try {
      const r = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: lang(), page: pageInfo(), messages: history }) });
      dots.remove();
      if (r.status === 429) { addMsg('bot', t.rate); showHandoff(true); return; }
      if (!r.ok) throw new Error('x');
      const j = await r.json();
      addMsg('bot', j.reply);
      history.push({ role: 'assistant', content: j.reply }); save();
      showHandoff(j.handoff);
    } catch {
      dots.remove();
      addMsg('bot', t.err);
      showHandoff(true);
    } finally {
      busy = false; sendBtn.disabled = false; input.focus();
    }
  }

  function render() {
    const t = T[lang()];
    panel.setAttribute('aria-label', t.title);
    panel.querySelector('.lba-head-t b').textContent = t.title;
    panel.querySelector('.lba-head-t small').textContent = t.sub;
    panel.querySelector('.lba-close').setAttribute('aria-label', t.close);
    input.placeholder = t.ph; input.setAttribute('aria-label', t.ph);
    sendBtn.setAttribute('aria-label', t.send);
    fab.setAttribute('aria-label', t.open);
    panel.dir = lang() === 'ar' ? 'rtl' : 'ltr';
    msgsEl.innerHTML = '';
    addMsg('bot', t.hi);
    history.forEach((m) => addMsg(m.role, m.content));
    chipsEl.innerHTML = '';
    t.chips.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lba-chip'; b.textContent = c;
      b.addEventListener('click', () => ask(c));
      chipsEl.appendChild(b);
    });
    chipsEl.style.display = history.length ? 'none' : 'flex';
    showHandoff(false);
  }

  function build() {
    fab = document.createElement('button');
    fab.type = 'button'; fab.className = 'lba-fab'; fab.innerHTML = svgChat;
    if (document.getElementById('floatingWaBtn')) fab.classList.add('lba-raised');
    panel = document.createElement('div');
    panel.className = 'lba-panel'; panel.setAttribute('role', 'dialog');
    panel.innerHTML = '<div class="lba-head"><div class="lba-head-t"><b></b><small></small></div><button type="button" class="lba-close">&times;</button></div><div class="lba-msgs" aria-live="polite"></div><div class="lba-chips"></div><div class="lba-handoff"></div><form class="lba-form"><input type="text" maxlength="500" autocomplete="off" /><button type="submit" class="lba-send"></button></form>';
    msgsEl = panel.querySelector('.lba-msgs'); chipsEl = panel.querySelector('.lba-chips'); handoffEl = panel.querySelector('.lba-handoff');
    input = panel.querySelector('input'); sendBtn = panel.querySelector('.lba-send'); sendBtn.innerHTML = svgSend;
    document.body.append(fab, panel);
    render();
    const openP = () => { panel.classList.add('lba-open'); fab.style.display = 'none'; input.focus(); };
    const closeP = () => { panel.classList.remove('lba-open'); fab.style.display = ''; fab.focus(); };
    fab.addEventListener('click', openP);
    panel.querySelector('.lba-close').addEventListener('click', closeP);
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeP(); });
    panel.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
    let last = lang();
    setInterval(() => { if (lang() !== last) { last = lang(); render(); } }, 800);
  }

  async function init() {
    try {
      const s = await (await fetch('/api/assistant/status')).json();
      if (!s.enabled) return;
      try { const c = await (await fetch('/api/content')).json(); const w = String(c?.contact?.whatsappNumber || '').replace(/\D/g, ''); if (w) waNumber = w; } catch {}
      build();
    } catch {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
