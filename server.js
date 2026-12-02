// Life Building server: static files, JSON API, admin auth, mail, SEO pages. No npm dependencies.
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const tls = require('node:tls');
const zlib = require('node:zlib');

const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = __dirname;
// DATA_DIR can point at a mounted persistent disk (Render Disk) via the DATA_DIR env var.
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const ATTACHMENTS_DIR = path.join(DATA_DIR, 'inquiry-attachments');
// UPLOADS_DIR can point at a persistent disk so admin-uploaded images survive redeploys.
// /assets/images/uploads/* is served from here first, then from the repo copy.
const REPO_UPLOADS_DIR = path.join(ROOT_DIR, 'assets', 'images', 'uploads');
const UPLOADS_DIR = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : (process.env.DATA_DIR ? path.join(DATA_DIR, 'uploads') : REPO_UPLOADS_DIR);

const CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const MAIL_CONFIG_FILE = path.join(DATA_DIR, 'mail-config.json');
const VISITS_FILE = path.join(DATA_DIR, 'visits.json');
const CAREERS_FILE = path.join(DATA_DIR, 'careers.json');
const APPLICATIONS_FILE = path.join(DATA_DIR, 'applications.json');
const CV_DIR = path.join(DATA_DIR, 'applications-cv');
const MAX_CV_BYTES = 5 * 1024 * 1024;
const DEFAULT_CC_EMAILS = ['Mostafa.Alaraby.Shalaby@gmail.com'];

const SESSION_COOKIE = 'lb_admin_sid';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days persistent session
const SESSION_SECRET_FILE = path.join(DATA_DIR, 'session-secret');
// Password that used to be hardcoded in this file. Kept only so the server can warn loudly
// when a live install is still using it.
const LEGACY_DEFAULT_PASSWORD = 'LifeBuilding@2026!';
let cachedAuthSnapshot = null;
let sessionSecret = null;
const MAX_ADMIN_JSON_BYTES = 14 * 1024 * 1024; // 14MB
const MAX_INQUIRY_JSON_BYTES = 22 * 1024 * 1024; // ~15MB of attachments as base64; one request must never OOM the instance
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB per admin image
const MAX_ATTACHMENT_BYTES = 12 * 1024 * 1024; // 12MB total inquiry attachments (decoded)
const MAX_STORAGE_BYTES = 250 * 1024 * 1024; // global on-disk quota for visitor-uploaded files
const MAX_EMAIL_ATTACH_BYTES = 27 * 1024 * 1024; // Resend caps an email near 40MB after base64
const MAX_ATTACHMENTS_COUNT = 8;

const sessions = new Map();
const revokedSessions = new Map(); // sid -> expiresAt (logout / password change revocation)
const REVOKED_FILE = path.join(DATA_DIR, 'revoked-sessions.json');
let authVersion = 1; // bumped on password reset/change: every session token minted before dies instantly
// Dashboard-managed owner credentials: when ADMIN_PASSWORD_HASH + ADMIN_PASSWORD_SALT are set as env
// vars they always win over the auth file, so a wiped/re-seeded file can never change the password.
const ENV_ADMIN_AUTH = (process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_SALT)
  ? { salt: process.env.ADMIN_PASSWORD_SALT, hash: process.env.ADMIN_PASSWORD_HASH }
  : null;
// True when DATA_DIR points at a mounted persistent disk (paid hosting): data survives redeploys.
const PERSISTENT_DATA = Boolean(process.env.DATA_DIR);
let revokedSaveTimer = null;
const loginAttempts = new Map();
let recoveryGlobal = [];
const loginGlobal = { n: 0, t: 0 };
const inquiryRate = new Map();
const applicationRate = new Map();
const visitIps = new Map(); // ip -> last counted day (YYYY-MM-DD)
let visitDayCount = { day: '', n: 0 };
const DEFAULT_JOBS = [
  {
    id: 'job-site-manager',
    code: 'LB-PM-01',
    status: 'open',
    title: { ar: 'مدير موقع', en: 'Site Manager' },
    dept: { ar: 'إدارة المشروعات', en: 'Project Management' },
    location: { ar: 'مواقع المشروعات — القاهرة والدلتا', en: 'Project sites — Cairo & Delta' },
    type: { ar: 'دوام كامل', en: 'Full time' },
    exp: { ar: '٨ سنوات خبرة فأكثر', en: '8+ years experience' },
    summary: {
      ar: 'إدارة الموقع بالكامل: تنفيذ، عمالة، مقاولين، جدول زمني، وسلامة، وتقرير مباشر لإدارة المكتب.',
      en: 'Full site ownership: execution, labor, subcontractors, schedule and safety, reporting directly to head office.'
    },
    requirements: {
      ar: ['بكالوريوس هندسة مدنية', 'خبرة مثبتة في إدارة مواقع تنفيذ', 'قيادة فرق ومقاولي باطن', 'إجادة التقارير والمستخلصات'],
      en: ['BSc in Civil Engineering', 'Proven site management record', 'Leading teams and subcontractors', 'Progress reports and payment certificates']
    }
  },
  {
    id: 'job-site-engineer',
    code: 'LB-CIV-02',
    status: 'open',
    title: { ar: 'مهندس موقع', en: 'Site Engineer' },
    dept: { ar: 'الهندسة المدنية', en: 'Civil Engineering' },
    location: { ar: 'العاشر من رمضان — الشرقية', en: '10th of Ramadan City, Sharqia' },
    type: { ar: 'دوام كامل', en: 'Full time' },
    exp: { ar: '٢–٥ سنوات خبرة', en: '2-5 years experience' },
    summary: {
      ar: 'إشراف ميداني على التنفيذ من الأساسات للتشطيبات، استلام الأعمال، ومتابعة الجودة والكميات.',
      en: 'On-site supervision from foundations to finishing, work inspection, quality and quantities follow-up.'
    },
    requirements: {
      ar: ['بكالوريوس هندسة مدنية', 'خبرة تنفيذ وإشراف ميداني', 'قراءة اللوحات وإجادة أوتوكاد', 'الالتزام بإجراءات السلامة'],
      en: ['BSc in Civil Engineering', 'Execution and site supervision experience', 'Drawings literacy and AutoCAD', 'Commitment to safety procedures']
    }
  },
  {
    id: 'job-office-engineer',
    code: 'LB-TO-03',
    status: 'open',
    title: { ar: 'مهندس مكتب فني', en: 'Technical Office Engineer' },
    dept: { ar: 'المكتب الفني', en: 'Technical Office' },
    location: { ar: 'الجيزة — الدقي', en: 'Dokki, Giza' },
    type: { ar: 'دوام كامل', en: 'Full time' },
    exp: { ar: '٢–٤ سنوات خبرة', en: '2-4 years experience' },
    summary: {
      ar: 'حصر كميات، لوحات تنفيذية، مستخلصات، ومتابعة التوريدات والتنسيق بين الموقع والاستشاري.',
      en: 'Quantity take-off, shop drawings, payment certificates, procurement follow-up and site-consultant coordination.'
    },
    requirements: {
      ar: ['بكالوريوس هندسة مدنية', 'إجادة أوتوكاد وبرامج الحصر', 'خبرة في المستخلصات وحصر الكميات', 'دقة وتنظيم في المراسلات الفنية'],
      en: ['BSc in Civil Engineering', 'AutoCAD and QS tools', 'Payment certificates and quantity take-off experience', 'Accurate, organized technical correspondence']
    }
  },
  {
    id: 'job-it-engineer',
    code: 'LB-IT-04',
    status: 'open',
    title: { ar: 'مهندس IT', en: 'IT Engineer' },
    dept: { ar: 'نظم المعلومات', en: 'Information Technology' },
    location: { ar: 'الجيزة — الدقي', en: 'Dokki, Giza' },
    type: { ar: 'دوام كامل', en: 'Full time' },
    exp: { ar: '٢–٥ سنوات خبرة', en: '2-5 years experience' },
    summary: {
      ar: 'إدارة أجهزة وشبكة المكتب، دعم المستخدمين، النسخ الاحتياطي، ومتابعة أنظمة الشركة والموقع الإلكتروني.',
      en: 'Run office hardware and network, user support, backups, and company systems and website follow-up.'
    },
    requirements: {
      ar: ['بكالوريوس هندسة/علوم حاسب أو ما يعادلها', 'خبرة في الشبكات والدعم الفني', 'إدارة حسابات وبريد ونسخ احتياطي', 'معرفة أساسية بأمن المعلومات'],
      en: ['BSc in Computer Engineering/Science or equivalent', 'Networking and support experience', 'Accounts, email and backup administration', 'Basic information security awareness']
    }
  },
  {
    id: 'job-qs-engineer',
    code: 'LB-QS-05',
    status: 'open',
    title: { ar: 'مهندس حصر وتسعير', en: 'Quantity Surveyor' },
    dept: { ar: 'المكتب الفني', en: 'Technical Office' },
    location: { ar: 'الجيزة — الدقي', en: 'Dokki, Giza' },
    type: { ar: 'دوام كامل', en: 'Full time' },
    exp: { ar: '٣–٦ سنوات خبرة', en: '3-6 years experience' },
    summary: {
      ar: 'إعداد جداول الكميات والتسعير للمناقصات، ومراجعة مستخلصات المقاولين والموردين.',
      en: 'Prepare BOQs and pricing for tenders, and review subcontractor and supplier payment certificates.'
    },
    requirements: {
      ar: ['بكالوريوس هندسة مدنية', 'خبرة في الحصر والتسعير والمناقصات', 'إجادة Excel وبرامج الحصر', 'معرفة بأسعار السوق والبنود'],
      en: ['BSc in Civil Engineering', 'BOQ, pricing and tender experience', 'Excel and QS software', 'Market rates and items knowledge']
    }
  },
  {
    id: 'job-office-boy',
    code: 'LB-AD-06',
    status: 'open',
    title: { ar: 'عامل مكتب (أوفيس بوي)', en: 'Office Boy' },
    dept: { ar: 'الشؤون الإدارية', en: 'Administration' },
    location: { ar: 'الجيزة — الدقي', en: 'Dokki, Giza' },
    type: { ar: 'دوام كامل', en: 'Full time' },
    exp: { ar: 'بدون خبرة أو خبرة سنة', en: 'No experience or up to 1 year' },
    summary: {
      ar: 'نظافة وترتيب المكتب، تقديم المشروبات، وتوصيل الأوراق والمشتريات البسيطة داخل منطقة المكتب.',
      en: 'Keep the office clean and tidy, serve beverages, and run simple errands and document deliveries nearby.'
    },
    requirements: {
      ar: ['الالتزام بالمواعيد والنظافة الشخصية', 'حسن التعامل مع الزملاء والزائرين', 'يفضل القرب من منطقة الدقي'],
      en: ['Punctual and presentable', 'Polite with colleagues and visitors', 'Living near Dokki is a plus']
    }
  }
];
const recoveryCodes = new Map(); // token -> { code, expiresAt }
const recoveryRate = new Map();

// Periodic cleanup of expired sessions & rate-limit records (prevents memory leaks)
setInterval(() => {
  const now = Date.now();
  for (const [sid, sess] of sessions.entries()) {
    if (now > sess.expiresAt) sessions.delete(sid);
  }
  for (const [ip, rec] of loginAttempts.entries()) {
    if (now > rec.resetAt) loginAttempts.delete(ip);
  }
  for (const [ip, rec] of inquiryRate.entries()) {
    if (now > rec.resetAt) inquiryRate.delete(ip);
  }
  for (const [sid, expiresAt] of revokedSessions.entries()) {
    if (now > expiresAt) revokedSessions.delete(sid);
  }
  for (const [ip, rec] of recoveryRate.entries()) {
    if (now > rec.resetAt) recoveryRate.delete(ip);
  }
}, 10 * 60 * 1000).unref();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.dwg': 'application/acad',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.avif': 'image/avif'
};

const BLOCKED_PREFIXES = ['/data', '/node_modules', '/tools', '/lib', '/.'];
const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/dockerfile',
  '/render.yaml',
  '/start-global.bat'
]);

// scrypt runs off the event loop so parallel login attempts cannot stall the site.
const scryptAsync = (password, salt) => new Promise((resolve, reject) => {
  crypto.scrypt(String(password), salt, 64, (err, derived) => (err ? reject(err) : resolve(derived)));
});

async function hashPassword(password, saltHex = crypto.randomBytes(16).toString('hex')) {
  const derived = await scryptAsync(String(password), Buffer.from(saltHex, 'hex'));
  return { salt: saltHex, hash: derived.toString('hex') };
}

async function verifyPassword(password, saltHex, expectedHashHex) {
  try {
    const derived = await scryptAsync(String(password), Buffer.from(saltHex, 'hex'));
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Deep strip prototype pollution keys (__proto__, constructor, prototype)
function stripDangerousKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      clean[k] = stripDangerousKeys(v);
    }
    return clean;
  }
  return value;
}

async function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fsp.writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  await fsp.rename(tmpPath, filePath);
}

// Serialize read-modify-write per JSON file so concurrent submissions never overwrite each other.
const fileLocks = new Map();
function withFileLock(file, fn) {
  const prev = fileLocks.get(file) || Promise.resolve();
  const next = prev.then(fn, fn);
  fileLocks.set(file, next.catch(() => {}));
  return next;
}

// Cross-origin POST guard: browsers always send Origin on form/fetch POSTs.
function sameOriginPost(req) {
  const o = req.headers.origin;
  if (!o) return true; // curl/CLI has no Origin; rate limits still apply
  if (o === 'null') return false;
  try {
    return new URL(o).host === String(req.headers.host || '');
  } catch {
    return false;
  }
}

async function dirBytes(dir) {
  let total = 0;
  try {
    for (const f of await fsp.readdir(dir)) {
      const st = await fsp.stat(path.join(dir, f)).catch(() => null);
      if (st && st.isFile()) total += st.size;
    }
  } catch {}
  return total;
}

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function ensureStorageInitialized() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  await fsp.mkdir(BACKUP_DIR, { recursive: true });
  await fsp.mkdir(ATTACHMENTS_DIR, { recursive: true });
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  await fsp.mkdir(CV_DIR, { recursive: true });
  if (!fs.existsSync(CAREERS_FILE)) {
    await atomicWriteJson(CAREERS_FILE, DEFAULT_JOBS);
  }

  try {
    await fsp.access(DATA_DIR, fs.constants.W_OK);
  } catch {
    console.warn(`[warn] ${DATA_DIR} is not writable. Inquiries and content saves will fail.`);
  }
  if (!process.env.DATA_DIR) {
    console.log('[info] Data folder: ./data (inside the app). On Render this is wiped on every deploy and on restart after a spin-down.');
    console.log('[info] For durable storage set DATA_DIR to a mounted disk, or INQUIRY_WEBHOOK_URL to forward every inquiry elsewhere.');
  } else {
    console.log(`[info] Data folder: ${DATA_DIR}`);
  }
  if (UPLOADS_DIR !== REPO_UPLOADS_DIR) {
    console.log(`[info] Uploads folder: ${UPLOADS_DIR} (persistent)`);
  } else {
    console.log('[info] Uploads folder: ./assets/images/uploads (inside the app — wiped on redeploy; set UPLOADS_DIR or DATA_DIR for durable media).');
  }

  if (!fs.existsSync(INQUIRIES_FILE)) {
    await atomicWriteJson(INQUIRIES_FILE, []);
  }

  if (!fs.existsSync(AUTH_FILE)) {
    const initUser = process.env.ADMIN_USERNAME || 'admin';
    let initPass = process.env.ADMIN_PASSWORD || '';
    let generated = false;
    if (initPass.length < 8 && !(process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_SALT)) {
      initPass = crypto.randomBytes(12).toString('base64url');
      generated = true;
    }
    let { salt, hash } = await hashPassword(initPass);
    if (process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_SALT) { salt = process.env.ADMIN_PASSWORD_SALT; hash = process.env.ADMIN_PASSWORD_HASH; generated = false; }
    await atomicWriteJson(AUTH_FILE, {
      username: initUser,
      salt,
      hash,
      updatedAt: new Date().toISOString()
    });
    if (generated) {
      console.warn('==============================================================');
      console.warn(' ADMIN PASSWORD NOT SET. A random one was generated for this install:');
      console.warn(`   username: ${initUser}`);
      console.warn(`   password: ${initPass}`);
      console.warn(' It is shown only once. Set ADMIN_PASSWORD (or use the admin panel) to change it.');
      console.warn('==============================================================');
    }
  }
  cachedAuthSnapshot = await readJsonSafe(AUTH_FILE, null);
  { const u = await readJsonSafe(USERS_FILE, null); if (u && Array.isArray(u.users)) adminUsers = { users: u.users, roles: Array.isArray(u.roles) && u.roles.length ? u.roles : DEFAULT_ROLES }; }
  if (cachedAuthSnapshot && (await verifyPassword(LEGACY_DEFAULT_PASSWORD, cachedAuthSnapshot.salt, cachedAuthSnapshot.hash))) {
    console.warn('[SECURITY] The admin password is still the old public default. Open /admin and change it now.');
  }

  // Session signing secret: env var, or a random secret stored next to the data.
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    sessionSecret = Buffer.from(process.env.SESSION_SECRET, 'utf8');
  } else {
    try {
      sessionSecret = await fsp.readFile(SESSION_SECRET_FILE);
    } catch {
      sessionSecret = crypto.randomBytes(32);
      try {
        await fsp.writeFile(SESSION_SECRET_FILE, sessionSecret, { mode: 0o600 });
      } catch (err) {
        console.warn('[warn] Could not persist session secret:', err.message);
      }
    }
  }

  try {
    const authSnap = await readJsonSafe(AUTH_FILE, null);
    if (authSnap && Number(authSnap.authVer) >= 1) authVersion = Number(authSnap.authVer);
  } catch {}
  await loadRevokedSessions();

  if (!fs.existsSync(MAIL_CONFIG_FILE)) {
    const hasWeb3 = Boolean(process.env.WEB3FORMS_KEY);
    const hasResend = Boolean(process.env.RESEND_API_KEY);
    const hasSmtp = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
    const autoProvider = process.env.MAIL_PROVIDER || (hasSmtp ? 'smtp' : hasWeb3 ? 'web3forms' : hasResend ? 'resend' : 'smtp');
    await atomicWriteJson(MAIL_CONFIG_FILE, {
      enabled: hasSmtp || hasWeb3 || hasResend,
      provider: autoProvider,
      receiverEmail: process.env.MAIL_TO || process.env.SMTP_USER || 'lifebuilding@consultant.com',
      ccEmails: String(process.env.MAIL_CC !== undefined ? (/^(none|-)$/i.test(process.env.MAIL_CC.trim()) ? '' : process.env.MAIL_CC) : DEFAULT_CC_EMAILS.join(',')).split(',').map((x) => x.trim()).filter(Boolean),
      senderName: 'Life Building Website',
      smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
      smtpPort: Number(process.env.SMTP_PORT) || 465,
      smtpSecure: process.env.SMTP_SECURE !== 'false',
      smtpUser: process.env.SMTP_USER || '',
      smtpPass: process.env.SMTP_PASS || '',
      resendApiKey: process.env.RESEND_API_KEY || '',
      resendFrom: process.env.RESEND_FROM || 'onboarding@resend.dev',
      web3formsKey: process.env.WEB3FORMS_KEY || '',
      gdriveEnabled: false,
      gdriveMode: 'webhook', // 'webhook' (Apps Script Web App) | 'oauth' (Drive REST API)
      gdriveWebhookUrl: process.env.GDRIVE_WEBHOOK_URL || '',
      gdriveWebhookSecret: process.env.GDRIVE_WEBHOOK_SECRET || '',
      gdriveFolderId: process.env.GDRIVE_FOLDER_ID || '',
      gdriveAccessToken: process.env.GDRIVE_ACCESS_TOKEN || ''
    });
  }
}

function normalizeEmailList(value) {
  const arr = Array.isArray(value) ? value : String(value || '').split(/[,;\s]+/);
  const out = [];
  for (const raw of arr) {
    const email = String(raw || '').trim().replace(/^<|>$/g, '');
    if (!email) continue;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) continue;
    if (out.some((x) => x.toLowerCase() === email.toLowerCase())) continue;
    out.push(email);
  }
  return out;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Per-page SEO tags rendered into the HTML so crawlers and link previews see them without running scripts.
async function injectPageSeo(html, baseName, pathname, origin) {
  try {
    const c = await readJsonSafe(CONTENT_FILE, {});
    const brand = (c.settings && c.settings.brandName && (c.settings.brandName.ar || c.settings.brandName)) || 'لايف بيلدنج';
    const brandName = typeof brand === 'string' ? brand : 'لايف بيلدنج';
    const ar = (o) => (o && typeof o === 'object' ? (o.ar || o.en || '') : (o || ''));
    let title = '', desc = '', url = origin + pathname.replace(/\/$/, ''), ld = null, image = '';
    if (baseName === 'offers.html') {
      title = 'عروضنا وباقاتنا — لايف بيلدنج'; desc = 'تعرّف على عروض وباقات لايف بيلدنج في التأسيس والتشطيبات والإشراف والمخططات الهندسية.'; url = origin + '/offers';
      ld = { '@type': 'CollectionPage', name: title, description: desc, url };
    } else if (baseName === 'about.html') {
      title = 'من نحن — لايف بيلدنج للاستشارات الهندسية والتطوير'; desc = 'لايف بيلدنج شركة استشارات هندسية وتطوير منذ ٢٠١٢ في العاشر من رمضان. نبني مستقبلك بتصميم وتنفيذ وإشراف بجودة عالية.'; url = origin + '/about';
      ld = { '@type': 'AboutPage', name: title, description: desc, url };
    } else if (baseName === 'offer.html') {
      const id = decodeURIComponent((pathname.match(/^\/offer\/([^/]+)/) || [])[1] || '');
      const o = (c.offers || []).find((x) => x && String(x.id) === id);
      if (!o) return html;
      title = `${ar(o.title)} — ${brandName}`; desc = ar(o.text) || ar(o.details) || title; url = origin + '/offer/' + encodeURIComponent(id); image = o.image || '';
      ld = { '@type': 'Service', name: ar(o.title), description: desc, url, provider: { '@type': 'Organization', name: brandName } };
    } else if (baseName === 'project.html') {
      const id = decodeURIComponent((pathname.match(/^\/project\/([^/]+)/) || [])[1] || '');
      const p = (c.projects || []).find((x) => x && String(x.id) === id);
      if (!p) return html;
      title = `${ar(p.title)} — ${brandName}`; desc = ar(p.summary) || title; url = origin + '/project/' + encodeURIComponent(id); image = p.image || '';
      ld = { '@type': 'CreativeWork', name: ar(p.title), description: desc, url, creator: { '@type': 'Organization', name: brandName } };
    } else return html;
    const latinDigits = (v) => String(v).replace(/[٠-٩]/g, (ch) => '٠١٢٣٤٥٦٧٨٩'.indexOf(ch));
    title = latinDigits(title);
    desc = latinDigits(String(desc).replace(/\s+/g, ' ').trim().slice(0, 200));
    const e = escapeHtml;
    const img = image ? (/^https?:/.test(image) ? image : origin + '/' + String(image).replace(/^\//, '')) : '';
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${e(title)}</title>`);
    const setMeta = (re, tag) => { html = re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '\n</head>'); };
    setMeta(/<meta name="description"[^>]*>/, `<meta name="description" content="${e(desc)}" />`);
    setMeta(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${e(title)}" />`);
    setMeta(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${e(desc)}" />`);
    setMeta(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${e(url)}" />`);
    setMeta(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${e(title)}" />`);
    setMeta(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${e(desc)}" />`);
    if (img) { setMeta(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${e(img)}" />`); setMeta(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${e(img)}" />`); }
    const canon = `<link rel="canonical" href="${e(url)}" />`;
    setMeta(/<link rel="canonical"[^>]*>/, canon);
    // The page script renders the same H1 later; this copy lets crawlers and no-JS readers see it.
    const h1Text = baseName === 'offers.html' ? 'عروضنا وباقاتنا' : baseName === 'about.html' ? 'من نحن' : (ar((baseName === 'offer.html' ? (c.offers || []).find((x) => x && String(x.id) === decodeURIComponent((pathname.match(/^\/offer\/([^/]+)/) || [])[1] || '')) : (c.projects || []).find((x) => x && String(x.id) === decodeURIComponent((pathname.match(/^\/project\/([^/]+)/) || [])[1] || '')))?.title) || '');
    if (h1Text) html = html.replace('<main id="pjMain">', `<main id="pjMain"><h1 class="seo-h1">${e(latinDigits(h1Text))}</h1>`);
    const json = JSON.stringify({ '@context': 'https://schema.org', ...ld }).replace(/</g, '\\u003c');
    html = html.replace('</head>', `<script type="application/ld+json">${json}</script>\n</head>`);
    return html;
  } catch { return html; }
}


function sanitizeSafeUrl(url, allowRelative = true) {
  const s = String(url ?? '').trim();
  if (!s) return '';
  if (/^(javascript|vbscript|data):/i.test(s)) return '';
  if (/^(https?:|tel:|mailto:)/i.test(s)) return s;
  if (allowRelative && (s.startsWith('assets/') || s.startsWith('/assets/') || s.startsWith('#'))) return s;
  return '';
}

function setSecurityHeaders(res, isNoIndex = false, isHttps = false) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://server.arcgisonline.com; connect-src 'self' https://nominatim.openstreetmap.org; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';"
  );
  if (isNoIndex) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
}

function sendJson(res, statusCode, payload) {
  setSecurityHeaders(res, true);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

// Public read-only JSON (site content, careers): compress to cut mobile transfer (~4x smaller).
function sendJsonPublic(req, res, statusCode, payload, extraHeaders = {}, cacheControl = 'no-store') {
  setSecurityHeaders(res, true);
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  const encoding = pickEncoding(req);
  const compressed = compressBuffer(body, encoding);
  if (compressed) {
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Encoding': encoding,
      Vary: 'Accept-Encoding',
      'Cache-Control': cacheControl,
      'Content-Length': compressed.length,
      ...extraHeaders
    });
    return res.end(compressed);
  }
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cacheControl,
    'Content-Length': body.length,
    ...extraHeaders
  });
  return res.end(body);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  });
  return out;
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    // The edge proxy appends the real client IP last; earlier entries are client-controlled.
    const parts = xff.split(',');
    return parts[parts.length - 1].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function getSessionSigningKey() {
  const base = sessionSecret || Buffer.from('lb_unsafe_fallback_key', 'utf8');
  return crypto.createHmac('sha256', base).update('lb_admin_session_v2').digest();
}

function persistRevokedSessions() {
  clearTimeout(revokedSaveTimer);
  revokedSaveTimer = setTimeout(() => {
    const now = Date.now();
    const obj = {};
    for (const [sid, exp] of revokedSessions.entries()) if (Number(exp) > now) obj[sid] = Number(exp);
    atomicWriteJson(REVOKED_FILE, obj).catch(() => {});
  }, 400);
}

async function loadRevokedSessions() {
  const obj = await readJsonSafe(REVOKED_FILE, {});
  const now = Date.now();
  for (const [sid, exp] of Object.entries(obj || {})) {
    if (Number(exp) > now) revokedSessions.set(sid, Number(exp));
  }
}

function signStatelessSession(username, csrfToken, expiresAt) {
  const payload = Buffer.from(JSON.stringify({ u: username, c: csrfToken, e: expiresAt, v: authVersion }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSigningKey()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyStatelessSession(token) {
  if (!token || typeof token !== 'string') return null;
  if (revokedSessions.has(token)) return null;
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = crypto.createHmac('sha256', getSessionSigningKey()).update(payload).digest('base64url');
  if (!safeEqualStr(sig, expectedSig)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || !data.u || !data.c || Date.now() > Number(data.e)) return null;
    if (Number(data.v || 1) !== authVersion) return null; // minted before the last password reset/change
    return { sid: token, username: data.u, csrfToken: data.c, expiresAt: Number(data.e) };
  } catch {
    return null;
  }
}

function getActiveSession(req) {
  const cookies = parseCookies(req);
  const sid = cookies[SESSION_COOKIE];
  if (!sid) return null;
  const memSession = sessions.get(sid);
  if (memSession) {
    if (Date.now() > memSession.expiresAt) {
      sessions.delete(sid);
      return null;
    }
    return { sid, ...memSession };
  }
  // Stateless HMAC fallback so refreshing or Render restarts never kick out a valid logged-in admin
  const verified = verifyStatelessSession(sid);
  if (verified) {
    sessions.set(sid, { username: verified.username, csrfToken: verified.csrfToken, expiresAt: verified.expiresAt });
    return verified;
  }
  return null;
}

const USERS_FILE = path.join(DATA_DIR, 'admin-users.json');
const ADMIN_SECTIONS = ['inquiries', 'careers', 'content', 'settings'];
const DEFAULT_ROLES = [
  { id: 'hiring', name: 'التوظيف', perms: { inquiries: 'none', careers: 'edit', content: 'none', settings: 'none' } },
  { id: 'editor', name: 'محرر المحتوى', perms: { inquiries: 'view', careers: 'none', content: 'edit', settings: 'none' } },
  { id: 'viewer', name: 'مشاهدة فقط', perms: { inquiries: 'view', careers: 'view', content: 'view', settings: 'none' } }
];
let adminUsers = { users: [], roles: DEFAULT_ROLES };
function sectionForPath(p) {
  if (/^\/api\/admin\/me\//.test(p)) return 'self';
  if (/^\/api\/admin\/(inquiries|attachments)/.test(p)) return 'inquiries';
  if (/^\/api\/admin\/(jobs|applications)/.test(p)) return 'careers';
  if (/^\/api\/admin\/(content|media|upload|restore-backup)/.test(p)) return 'content';
  if (/^\/api\/admin\/(ai-|mail-config|test-email|test-gdrive)/.test(p)) return 'settings';
  return 'owner';
}
function adminContext(session) {
  if (!session) return null;
  if (cachedAuthSnapshot && session.username === cachedAuthSnapshot.username) return { owner: true, perms: Object.fromEntries(ADMIN_SECTIONS.map((k) => [k, 'edit'])) };
  const u = adminUsers.users.find((x) => x.username === session.username && !x.disabled);
  if (!u) return null;
  const role = adminUsers.roles.find((r) => r.id === u.roleId);
  return { owner: false, perms: (role && role.perms) || {}, role: role ? role.name : '' };
}
function requireAdmin(req, res, checkCsrf = true) {
  const session = getActiveSession(req);
  if (!session) {
    sendJson(res, 401, { error: 'Unauthorized session. Please sign in.' });
    return null;
  }
  const pth = String(req.url || '').split('?')[0];
  if (pth.startsWith('/api/admin')) {
    const ctx = adminContext(session);
    if (!ctx) { sendJson(res, 403, { error: 'Account disabled or removed.' }); return null; }
    if (!ctx.owner) {
      const sec = sectionForPath(pth);
      const need = req.method === 'GET' || req.method === 'HEAD' ? 'view' : 'edit';
      const lvl = ctx.perms[sec];
      if (sec !== 'self' && !(lvl === 'edit' || (lvl === 'view' && need === 'view'))) { sendJson(res, 403, { error: 'Not allowed for your role.' }); return null; }
    }
  }
  if (checkCsrf) {
    const headerToken = req.headers['x-csrf-token'];
    if (!safeEqualStr(String(headerToken || ''), session.csrfToken)) {
      sendJson(res, 403, { error: 'Invalid CSRF token. Please reload the page.' });
      return null;
    }
  }
  return session;
}

function readRequestBody(req, maxBytes = MAX_ADMIN_JSON_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      if (tooLarge) return;
      total += chunk.length;
      if (total > maxBytes) {
        tooLarge = true;
        chunks.length = 0;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = raw ? JSON.parse(raw) : {};
        resolve(stripDangerousKeys(parsed));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

// Strict magic-byte validation for Admin images
function detectImageExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return '.jpg';
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return '.png';
  }
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return '.webp';
  }
  if (buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00) {
    return '.ico';
  }
  const head6 = buffer.subarray(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return '.gif';
  if (buffer[0] === 0x42 && buffer[1] === 0x4d) return '.bmp';
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (/^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand)) return '.heic';
    if (/^(avif|avis)$/.test(brand)) return '.avif';
  }
  return null;
}

// Strict magic-byte validation for Client Inquiry Attachments (Images, PDF, AutoCAD DWG, ZIP/DOCX)
function detectSafeAttachmentType(buffer, originalName = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) return null;
  const imgExt = detectImageExtension(buffer);
  if (imgExt) {
    return { ext: imgExt, mime: MIME_TYPES[imgExt] || { '.gif': 'image/gif', '.bmp': 'image/bmp', '.heic': 'image/heic', '.avif': 'image/avif' }[imgExt] || 'image/jpeg' };
  }
  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { ext: '.pdf', mime: 'application/pdf' };
  }
  // AutoCAD DWG: AC10..
  if (buffer.subarray(0, 4).toString('ascii') === 'AC10') {
    return { ext: '.dwg', mime: 'application/acad' };
  }
  // ZIP / Office OpenXML (PK\x03\x04)
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    const lower = String(originalName).toLowerCase();
    if (lower.endsWith('.docx')) {
      return { ext: '.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
    }
    if (lower.endsWith('.xlsx')) {
      return { ext: '.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
    }
    return { ext: '.zip', mime: 'application/zip' };
  }
  return null;
}

// --- Google Drive Cloud Sync (Apps Script Webhook OR Drive v3 REST API) ---
async function syncAttachmentsToGoogleDrive(inquiry, savedFiles, cfgOverride = null) {
  const cfg = cfgOverride || (await readJsonSafe(MAIL_CONFIG_FILE, {}));
  if (!cfg.gdriveEnabled || !savedFiles.length) {
    return { synced: false, driveLinks: [] };
  }

  // Mode 1: Google Apps Script Web App Webhook (Zero OAuth expiration, creates client subfolder in Drive!)
  if (cfg.gdriveMode === 'webhook' && cfg.gdriveWebhookUrl) {
    const url = sanitizeSafeUrl(cfg.gdriveWebhookUrl, false);
    if (!url.startsWith('https://script.google.com/')) {
      throw new Error('رابط Google Drive Apps Script يجب أن يبدأ بـ https://script.google.com/');
    }

    const payload = {
      secret: cfg.gdriveWebhookSecret || '',
      folderId: cfg.gdriveFolderId || '',
      clientName: inquiry.name,
      clientPhone: inquiry.phone,
      inquiryId: inquiry.id,
      files: savedFiles.map((f) => ({
        name: f.originalName,
        mimeType: f.mime,
        base64: f.buffer.toString('base64')
      }))
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify(payload)
    });
    if (!resp.ok) {
      throw new Error(`Google Drive Webhook HTTP ${resp.status}`);
    }
    const result = await resp.json().catch(() => ({}));
    return {
      synced: Boolean(result.ok !== false),
      folderUrl: sanitizeSafeUrl(result.folderUrl || '', false),
      driveLinks: Array.isArray(result.files)
        ? result.files.map((x) => ({ name: cleanText(x.name, 120), url: sanitizeSafeUrl(x.url, false) }))
        : []
    };
  }

  // Mode 2: Direct Google Drive v3 API with Bearer Token + Folder ID
  if (cfg.gdriveMode === 'oauth' && cfg.gdriveAccessToken) {
    const driveLinks = [];
    for (const f of savedFiles) {
      const boundary = `lb_drive_${crypto.randomBytes(8).toString('hex')}`;
      const meta = {
        name: `${inquiry.name} - ${f.originalName}`,
        parents: cfg.gdriveFolderId ? [cfg.gdriveFolderId.trim()] : undefined
      };
      const preamble = Buffer.from(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${f.mime}\r\n\r\n`,
        'utf8'
      );
      const ending = Buffer.from(`\r\n--${boundary}--`, 'utf8');
      const multipartBody = Buffer.concat([preamble, f.buffer, ending]);

      const resp = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.gdriveAccessToken.trim()}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body: multipartBody
      });
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Google Drive API Error: ${txt.slice(0, 180)}`);
      }
      const data = await resp.json();
      driveLinks.push({
        name: f.originalName,
        url: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`
      });
    }
    return { synced: true, folderUrl: cfg.gdriveFolderId ? `https://drive.google.com/drive/folders/${cfg.gdriveFolderId}` : '', driveLinks };
  }

  return { synced: false, driveLinks: [] };
}

// --- Native Direct SMTP Client ---
function sendSmtpMail({ host, port, secure, user, pass, fromEmail, fromName, toEmails, ccEmails = [], replyTo, subject, htmlBody, attachments = [] }) {
  return new Promise((resolve, reject) => {
    let socket = null;
    let buffer = '';
    let settled = false;
    let currentWaiter = null;
    const recentLines = []; // server replies, for EHLO capability checks

    const finish = (err, res) => {
      if (settled) return;
      settled = true;
      try {
        socket?.destroy();
      } catch {}
      if (err) reject(err);
      else resolve(res);
    };

    const timeout = setTimeout(() => finish(new Error('SMTP connection timed out.')), 45000); // a real CV attachment over base64 needs more than 15s

    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line) continue;
        recentLines.push(line);
        if (recentLines.length > 40) recentLines.shift();
        if (/^\d{3} /.test(line) || /^\d{3}$/.test(line)) {
          const code = Number(line.slice(0, 3));
          const waiter = currentWaiter;
          currentWaiter = null;
          if (waiter) waiter({ code, line });
        }
      }
    };

    const waitReply = () =>
      new Promise((res, rej) => {
        currentWaiter = ({ code, line }) => {
          if (code >= 400) rej(new Error(`SMTP Error (${code}): ${line}`));
          else res({ code, line });
        };
      });

    const sendCmd = async (cmd) => {
      const p = waitReply();
      socket.write(`${cmd}\r\n`);
      return p;
    };

    const attachListeners = (sock) => {
      sock.on('data', onData);
      sock.on('error', (err) => {
        clearTimeout(timeout);
        finish(err);
      });
      sock.on('close', () => {
        clearTimeout(timeout);
        if (!settled) finish(new Error('SMTP connection closed unexpectedly.'));
      });
    };

    const runConversation = async () => {
      try {
        await waitReply();
        await sendCmd('EHLO lifebuilding.local');

        if (!secure) {
          if (!recentLines.some((l) => /^250[ -]STARTTLS\b/i.test(l))) {
            throw new Error('SMTP server did not advertise STARTTLS; refusing to send credentials in the clear.');
          }
          await sendCmd('STARTTLS');
          socket.removeAllListeners('data');
          socket.removeAllListeners('error');
          socket.removeAllListeners('close');
          socket = await new Promise((resTls, rejTls) => {
            const tlsSock = tls.connect({ socket, servername: host }, () => resTls(tlsSock));
            tlsSock.once('error', rejTls);
          });
          attachListeners(socket);
          await sendCmd('EHLO lifebuilding.local');
        }

        await sendCmd('AUTH LOGIN');
        await sendCmd(Buffer.from(user, 'utf8').toString('base64'));
        await sendCmd(Buffer.from(pass, 'utf8').toString('base64'));

        const toList = normalizeEmailList(toEmails);
        const ccList = normalizeEmailList(ccEmails).filter((e) => !toList.some((t) => t.toLowerCase() === e.toLowerCase()));
        const rcptList = [...new Set([...toList, ...ccList])];
        if (!rcptList.length) throw new Error('لا يوجد بريد مستلم صالح.');

        await sendCmd(`MAIL FROM:<${fromEmail}>`);
        for (const rcpt of rcptList) {
          await sendCmd(`RCPT TO:<${rcpt}>`);
        }
        await sendCmd('DATA');

        const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`;
        const encodedFromName = `=?UTF-8?B?${Buffer.from(fromName || 'Life Building', 'utf8').toString('base64')}?=`;
        const bodyBase64 = Buffer.from(htmlBody, 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n');
        const safeAttachments = (Array.isArray(attachments) ? attachments : []).filter((a) => a && a.content).slice(0, 10);

        let mimeHead;
        let mimeBody;
        if (safeAttachments.length) {
          const boundary = `----lb_${crypto.randomBytes(8).toString('hex')}`;
          mimeHead = ['MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${boundary}"`];
          mimeBody = [`--${boundary}`, 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', bodyBase64];
          for (const a of safeAttachments) {
            const fname = String(a.filename || 'attachment.bin').replace(/["\r\n]/g, '').slice(0, 140) || 'attachment.bin';
            const b64 = String(a.content).replace(/\s+/g, '').replace(/(.{76})/g, '$1\r\n');
            mimeBody.push(`--${boundary}`, `Content-Type: application/octet-stream; name="${fname}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${fname}"`, '', b64);
          }
          mimeBody.push(`--${boundary}--`, '');
        } else {
          mimeHead = ['MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64'];
          mimeBody = [bodyBase64];
        }

        const headers = [
          `From: ${encodedFromName} <${fromEmail}>`,
          `To: ${toList.map((e) => `<${e}>`).join(', ')}`,
          ccList.length ? `Cc: ${ccList.map((e) => `<${e}>`).join(', ')}` : null,
          replyTo ? `Reply-To: <${replyTo}>` : null,
          `Subject: ${encodedSubject}`,
          `Date: ${new Date().toUTCString()}`,
          `Message-ID: <${Date.now()}.${crypto.randomBytes(6).toString('hex')}@lifebuilding>`,
          ...mimeHead,
          '',
          ...mimeBody,
          '.'
        ]
          .filter((x) => x !== null)
          .join('\r\n');

        await sendCmd(headers);
        try {
          await sendCmd('QUIT');
        } catch {}
        clearTimeout(timeout);
        finish(null, { ok: true });
      } catch (err) {
        clearTimeout(timeout);
        finish(err);
      }
    };

    socket = secure ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });
    attachListeners(socket);
    runConversation();
  });
}

function buildApplicationEmailHtml(app) {
  const rows = [
    ['الوظيفة', `${app.jobTitle?.ar || ''}${app.jobCode ? ` (${app.jobCode})` : ''}`],
    ['الاسم', app.name],
    ['الهاتف', app.phone],
    ['البريد الإلكتروني', app.email],
    ['المدينة', app.city],
    ['سنوات الخبرة', app.yearsExp],
    ['الدور الحالي', app.currentRole],
    ['الراتب المتوقع', app.expectedSalary],
    ['مدة الإخطار', app.noticePeriod],
    ['لينك', app.linkedin]
  ].filter(([, v]) => v);

  return `<div dir="rtl" style="font-family:Arial,Helvetica,sans-serif;background:#F7F8FA;padding:24px">
    <div style="max-width:640px;margin:0 auto;background:#FFFFFF;border-radius:14px;overflow:hidden;border:1px solid #E4E8EE">
      <div style="background:#A61C20;color:#FFFFFF;padding:18px 22px">
        <strong style="font-size:16px">طلب توظيف جديد — لايف بيلدنج</strong>
      </div>
      <div style="padding:20px 22px">
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#182329">
          ${rows
            .map(
              ([k, v]) =>
                `<tr><td style="padding:7px 0;color:#5A6872;width:140px">${escapeHtml(k)}</td><td style="padding:7px 0">${escapeHtml(String(v))}</td></tr>`
            )
            .join('')}
        </table>
        ${app.message ? `<div style="margin-top:14px;padding:12px 14px;background:#F7F8FA;border-radius:10px;font-size:14px;line-height:1.7">${escapeHtml(app.message)}</div>` : ''}
        <p style="margin-top:16px;font-size:13px;color:#5A6872">الـ CV مرفوع على الموقع: ${escapeHtml(app.cv?.originalName || '')} (${Math.round((app.cv?.size || 0) / 1024)} KB)</p>
      </div>
    </div>
  </div>`;
}

function buildInquiryEmailHtml(inquiry) {
  const isEst = inquiry.type === 'estimator';
  const badge = isEst ? 'طلب معاينة / حاسبة مشروعات' : 'رسالة تواصل مباشر';
  const attachmentsHtml =
    Array.isArray(inquiry.attachments) && inquiry.attachments.length
      ? `<div style="margin-top:16px;padding:12px 16px;background:#F0F7FF;border-radius:8px">
          <strong>المرفقات (${inquiry.attachments.length}):</strong>
          <ul style="margin:6px 0 0;padding-right:18px">
            ${inquiry.attachments
              .map(
                (a) =>
                  `<li>${escapeHtml(a.originalName)} (${Math.round((a.size || 0) / 1024)} KB) ${
                    a.driveUrl ? `— <a href="${escapeHtml(a.driveUrl)}">فتح في Google Drive</a>` : ''
                  }</li>`
              )
              .join('')}
          </ul>
          ${inquiry.driveLink ? `<p style="margin-top:6px"><strong>رابط Google Drive المرفق من العميل:</strong> <a href="${escapeHtml(inquiry.driveLink)}">${escapeHtml(inquiry.driveLink)}</a></p>` : ''}
        </div>`
      : inquiry.driveLink
      ? `<p style="margin-top:14px"><strong>رابط ملفات خارجي (Google Drive):</strong> <a href="${escapeHtml(inquiry.driveLink)}">${escapeHtml(inquiry.driveLink)}</a></p>`
      : '';

  return `
  <div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e7ee;border-radius:12px;overflow:hidden;background:#ffffff">
    <div style="background:#1B282E;color:#ffffff;padding:20px 24px;border-bottom:4px solid #A61C20">
      <h2 style="margin:0;font-size:18px">لايف بيلدنج للاستشارات الهندسية والتطوير</h2>
      <p style="margin:4px 0 0;color:#FF8A8E;font-size:13px">${escapeHtml(badge)}</p>
    </div>
    <div style="padding:24px;color:#1B282E;line-height:1.8">
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:8px 0;color:#52616B;width:140px"><strong>الاسم:</strong></td><td>${escapeHtml(inquiry.name)}</td></tr>
        ${inquiry.phone ? `<tr><td style="padding:8px 0;color:#52616B"><strong>رقم الهاتف:</strong></td><td dir="ltr">${escapeHtml(inquiry.phone)}</td></tr>` : ''}
        ${inquiry.email ? `<tr><td style="padding:8px 0;color:#52616B"><strong>البريد الإلكتروني:</strong></td><td dir="ltr">${escapeHtml(inquiry.email)}</td></tr>` : ''}
        ${inquiry.sector ? `<tr><td style="padding:8px 0;color:#52616B"><strong>القطاع:</strong></td><td>${escapeHtml(inquiry.sector)}</td></tr>` : ''}
        ${inquiry.service ? `<tr><td style="padding:8px 0;color:#52616B"><strong>الخدمة المطلوبة:</strong></td><td>${escapeHtml(inquiry.service)}</td></tr>` : ''}
        ${inquiry.area ? `<tr><td style="padding:8px 0;color:#52616B"><strong>المساحة التقريبية:</strong></td><td>${escapeHtml(inquiry.area)} م²</td></tr>` : ''}
        ${inquiry.branch ? `<tr><td style="padding:8px 0;color:#52616B"><strong>الفرع / النطاق:</strong></td><td>${escapeHtml(inquiry.branch)}</td></tr>` : ''}
      </table>
      ${inquiry.message ? `<div style="margin-top:16px;padding:14px;background:#F6F8FA;border-right:4px solid #A61C20;border-radius:6px"><strong>التفاصيل / الرسالة:</strong><br/>${escapeHtml(inquiry.message).replace(/\n/g, '<br/>')}</div>` : ''}
      ${inquiry.chatTranscript ? `<div style="margin-top:12px;padding:14px;background:#FBEFF0;border-right:4px solid #A61C20;border-radius:6px"><strong>ملخص محادثة الزائر مع المساعد:</strong><br/>${escapeHtml(inquiry.chatTranscript).replace(/\n/g, '<br/>')}</div>` : ''}
      ${attachmentsHtml}
      <p style="margin-top:20px;font-size:12px;color:#7B8794">تاريخ الطلب: ${new Date(inquiry.createdAt).toLocaleString('ar-EG')}</p>
    </div>
  </div>`;
}

async function dispatchDirectEmail(inquiry, overrideConfig = null, emailAttachments = null) {
  const cfg = overrideConfig || (await readJsonSafe(MAIL_CONFIG_FILE, {}));
  const content = await readJsonSafe(CONTENT_FILE, {});
  const primaryEmail = cleanText(cfg.receiverEmail || content?.contact?.email || 'lifebuilding@consultant.com', 150);
  const toEmails = normalizeEmailList([primaryEmail, ...normalizeEmailList(cfg.receiverEmails)]);
  const ccEmails = normalizeEmailList(cfg.ccEmails ?? DEFAULT_CC_EMAILS).filter(
    (e) => !toEmails.some((t) => t.toLowerCase() === e.toLowerCase())
  );

  if (!cfg.enabled) {
    return { sent: false, reason: 'MAIL_NOT_CONFIGURED_YET' };
  }

  const subject =
    inquiry.customSubject ||
    (inquiry.type === 'estimator'
      ? `طلب معاينة هندسية جديد: ${inquiry.service || inquiry.sector || inquiry.name}`
      : `رسالة تواصل جديدة من الموقع: ${inquiry.name}`);
  const htmlBody = inquiry.customHtml || buildInquiryEmailHtml(inquiry);

  if (cfg.provider === 'smtp') {
    if (!cfg.smtpHost || !cfg.smtpUser || !cfg.smtpPass) {
      throw new Error('بيانات خادم SMTP غير مكتملة.');
    }
    await sendSmtpMail({
      host: cfg.smtpHost.trim(),
      port: Number(cfg.smtpPort) || 465,
      secure: Boolean(cfg.smtpSecure),
      user: cfg.smtpUser.trim(),
      pass: cfg.smtpPass,
      fromEmail: cfg.smtpUser.trim(),
      fromName: cfg.senderName || 'Life Building Website',
      toEmails,
      ccEmails,
      replyTo: inquiry.email || undefined,
      subject,
      htmlBody,
      attachments: Array.isArray(emailAttachments) ? emailAttachments.slice(0, 10) : []
    });
    return { sent: true, provider: 'smtp', to: toEmails, cc: ccEmails };
  }

  if (cfg.provider === 'resend') {
    if (!cfg.resendApiKey) throw new Error('مفتاح Resend API غير مُدخل.');
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.resendApiKey.trim()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: cfg.resendFrom || 'Life Building <onboarding@resend.dev>',
        to: toEmails,
        cc: ccEmails.length ? ccEmails : undefined,
        reply_to: inquiry.email || undefined,
        subject,
        html: htmlBody,
        attachments:
          Array.isArray(emailAttachments) && emailAttachments.length
            ? emailAttachments.slice(0, 10).map((a) => ({
                filename: String(a.filename || 'attachment.bin').slice(0, 140),
                content: String(a.content || '')
              }))
            : undefined
      })
    });
    if (!resp.ok) {
      const errTxt = await resp.text();
      throw new Error(`Resend API Error: ${errTxt.slice(0, 180)}`);
    }
    return { sent: true, provider: 'resend', to: toEmails, cc: ccEmails };
  }

  if (cfg.provider === 'web3forms') {
    if (!cfg.web3formsKey) throw new Error('مفتاح Web3Forms غير مُدخل.');
    const resp = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: cfg.web3formsKey.trim(),
        subject,
        from_name: cfg.senderName || 'Life Building Website',
        name: inquiry.name,
        phone: inquiry.phone,
        email: inquiry.email || primaryEmail,
        sector: inquiry.sector,
        service: inquiry.service,
        area: inquiry.area,
        branch: inquiry.branch,
        drive_link: inquiry.driveLink || '',
        message: inquiry.message || `${inquiry.service} - ${inquiry.sector} (${inquiry.area}m²)`
      })
    });
    if (!resp.ok) throw new Error('تعذر الإرسال عبر Web3Forms.');
    return { sent: true, provider: 'web3forms' };
  }

  return { sent: false, reason: 'UNKNOWN_PROVIDER' };
}

function validateSiteContent(body) {
  if (!body || typeof body !== 'object') return 'Invalid site content object.';
  const requiredObjKeys = ['settings', 'contact', 'hero', 'founder'];
  for (const key of requiredObjKeys) {
    if (!body[key] || typeof body[key] !== 'object') {
      return `Missing or invalid section (${key}).`;
    }
  }
  const requiredArrKeys = ['sectors', 'services', 'projects', 'gallery', 'branches'];
  for (const key of requiredArrKeys) {
    if (!Array.isArray(body[key])) {
      return `List (${key}) must be an array.`;
    }
  }
  return null;
}

async function listMediaFiles() {
  const dirs = [
    ...(UPLOADS_DIR !== REPO_UPLOADS_DIR ? [{ dir: UPLOADS_DIR, prefix: 'assets/images/uploads/' }] : []),
    { dir: REPO_UPLOADS_DIR, prefix: 'assets/images/uploads/' },
    { dir: path.join(ROOT_DIR, 'assets', 'images', 'real'), prefix: 'assets/images/real/' },
    { dir: path.join(ROOT_DIR, 'assets', 'images'), prefix: 'assets/images/' }
  ];
  const allowedExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg', '.ico']);
  const results = [];

  for (const { dir, prefix } of dirs) {
    try {
      const entries = await fsp.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (!allowedExts.has(ext)) continue;
        const stat = await fsp.stat(path.join(dir, entry.name));
        results.push({
          name: entry.name,
          url: `${prefix}${entry.name}`,
          size: stat.size,
          mtime: stat.mtimeMs
        });
      }
    } catch {}
  }
  return results.sort((a, b) => b.mtime - a.mtime);
}

function cleanText(val, maxLen = 1000) {
  return String(val ?? '').trim().slice(0, maxLen);
}

function sanitizeFilenameDisplay(name) {
  return String(name ?? 'attachment')
    .replace(/[^\w\u0600-\u06FF.\- ()]/g, '_')
    .slice(0, 90);
}

// ---- AI site assistant (server-side proxy, grounded in site data, model fallback) ----

async function handleApi(req, res, pathname, urlObj) {
  // HEAD is served exactly like GET on every API route; Node omits the response
  // body for HEAD requests automatically, so handlers need no special casing.
  if (req.method === 'HEAD') req.method = 'GET';
  // Area modules (lib/api/*) carry the routes; first match wins, paths do not overlap.
  for (const handle of apiModules) {
    if (await handle(req, res, pathname, urlObj)) return;
    if (res.writableEnded || res.headersSent) return; // module answered without a truthy return value
  }
  // ---- AI assistant routes ----
  if (pathname === '/api/visit' && (req.method === 'POST' || req.method === 'GET')) {
    const stats = await readJsonSafe(VISITS_FILE, { total: 0, days: {} });
    const today = new Date().toISOString().slice(0, 10);
    const total = Number(stats?.total) || 0;

    if (req.method === 'POST') {
      const cookies = parseCookies(req);
      const ip = getClientIp(req);
      // One write per IP per day and a global daily cap, so this endpoint cannot be write-flooded.
      const alreadyCounted = visitIps.get(ip) === today;
      if (!visitDayCount.day || visitDayCount.day !== today) visitDayCount = { day: today, n: 0 };
      if (cookies.lb_visitor !== today && !alreadyCounted && visitDayCount.n < 5000) {
        visitIps.set(ip, today);
        visitDayCount.n += 1;
        await withFileLock(VISITS_FILE, async () => {
          const fresh = await readJsonSafe(VISITS_FILE, { total: 0, days: {} });
          const days = fresh && typeof fresh.days === 'object' && fresh.days ? fresh.days : {};
          const t2 = (Number(fresh?.total) || 0) + 1;
          days[today] = (Number(days[today]) || 0) + 1;
          const keep = Object.keys(days).sort().slice(-90);
          const trimmed = {};
          for (const d of keep) trimmed[d] = days[d];
          await atomicWriteJson(VISITS_FILE, { total: t2, days: trimmed });
        });
        res.setHeader('Set-Cookie', `lb_visitor=${today}; Path=/; Max-Age=86400; SameSite=Lax`);
      }
    }

    return sendJson(res, 200, { total });
  }


  // Known API path hit with an unsupported method -> 405, unknown path -> 404.
  const KNOWN_API_PATHS = new Set([
    '/api/content', '/api/careers', '/api/careers/apply', '/api/assistant', '/api/assistant/status',
    '/api/inquiries', '/api/auth/login', '/api/auth/logout', '/api/auth/me', '/api/auth/request-recovery', '/api/auth/reset-credentials', '/api/visit',
    '/api/admin/content', '/api/admin/mail-config', '/api/admin/change-password', '/api/admin/restore-backup',
    '/api/admin/users', '/api/admin/roles', '/api/admin/users-export', '/api/admin/users-import', '/api/admin/me/password',
    '/api/admin/applications', '/api/admin/applications/export', '/api/admin/inquiries', '/api/admin/inquiries/export', '/api/admin/inquiries/import',
    '/api/admin/upload', '/api/admin/media', '/api/admin/jobs', '/api/admin/ai-models', '/api/admin/ai-config',
    '/api/admin/test-email', '/api/admin/test-gdrive', '/api/admin/backup'
  ]);
  const API_ALLOW = {
    '/api/content': 'GET', '/api/careers': 'GET', '/api/careers/apply': 'POST',
    '/api/assistant': 'POST', '/api/assistant/status': 'GET', '/api/inquiries': 'POST',
    '/api/auth/login': 'POST', '/api/auth/logout': 'POST', '/api/auth/me': 'GET',
    '/api/auth/request-recovery': 'POST', '/api/auth/reset-credentials': 'POST', '/api/visit': 'GET, POST',
    '/api/admin/me/password': 'POST', '/api/admin/users': 'GET, POST', '/api/admin/roles': 'PUT',
    '/api/admin/users-export': 'GET', '/api/admin/users-import': 'POST',
    '/api/admin/ai-models': 'GET', '/api/admin/ai-config': 'GET, PUT', '/api/admin/content': 'PUT', '/api/admin/backup': 'GET',
    '/api/admin/restore-backup': 'POST', '/api/admin/mail-config': 'GET, PUT', '/api/admin/upload': 'POST',
    '/api/admin/media': 'GET, DELETE', '/api/admin/jobs': 'GET, POST', '/api/admin/careers': 'GET, POST',
    '/api/admin/applications': 'GET', '/api/admin/applications/export': 'GET',
    '/api/admin/inquiries': 'GET', '/api/admin/inquiries/export': 'GET', '/api/admin/inquiries/import': 'POST',
    '/api/admin/change-password': 'POST', '/api/admin/test-email': 'POST', '/api/admin/test-gdrive': 'POST',
    '/api/admin/jobs': 'GET, POST', '/api/admin/ai-models': 'GET', '/api/admin/ai-config': 'GET, PUT'
  };
  const SUB_ALLOW = { 'admin/users': 'PATCH, DELETE', 'admin/applications': 'GET, PATCH, PUT, DELETE', 'admin/inquiries': 'PATCH, DELETE', 'admin/jobs': 'PUT, DELETE', 'admin/media': 'DELETE', 'admin/attachments': 'GET', 'project': 'GET' };
  if (KNOWN_API_PATHS.has(pathname) || /^\/api\/(admin\/(users|applications|inquiries|jobs|media|attachments)\/|project\/)/.test(pathname)) {
    let allow = API_ALLOW[pathname];
    if (!allow) {
      const sub = pathname.match(/^\/api\/(admin\/(?:users|applications|inquiries|jobs|media|attachments)|project)\//);
      allow = (sub && SUB_ALLOW[sub[1]]) || 'GET, POST';
    }
    if (allow.includes('GET')) allow = allow.replace(/\bGET\b/, 'GET, HEAD');
    res.setHeader('Allow', allow);
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }
  return sendJson(res, 404, { error: 'Endpoint not found.' });
}

function getRequestOrigin(req) {
  const fixed = String(process.env.SITE_ORIGIN || process.env.PUBLIC_URL || '').trim();
  if (/^https?:\/\/[A-Za-z0-9.-]+(?::\d+)?$/.test(fixed)) return fixed;
  const protoHeader = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
  const proto = protoHeader === 'http' ? 'http' : 'https';
  let host = String(req.headers.host || 'life-building.onrender.com').trim().toLowerCase();
  if (!/^[a-z0-9.-]+(:\d{2,5})?$/.test(host)) host = 'life-building.onrender.com';
  return `${proto}://${host}`;
}

function pickEncoding(req) {
  const ae = String(req.headers['accept-encoding'] || '');
  if (/\bbr\b/i.test(ae)) return 'br';
  if (/\bgzip\b/i.test(ae)) return 'gzip';
  return null;
}

const compressCache = new Map();
function compressBuffer(buf, encoding) {
  if (!encoding) return null;
  const ck = encoding + ':' + buf.length + ':' + require('node:crypto').createHash('md5').update(buf).digest('hex');
  if (compressCache.has(ck)) return compressCache.get(ck);
  const out = compressRaw(buf, encoding);
  if (compressCache.size > 60) compressCache.clear();
  compressCache.set(ck, out);
  return out;
}
function compressRaw(buf, encoding) {
  if (encoding === 'br') return zlib.brotliCompressSync(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
  if (encoding === 'gzip') return zlib.gzipSync(buf, { level: 6 });
  return null;
}

function sendTextAsset(req, res, contentType, body, cacheControl) {
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8');
  const encoding = pickEncoding(req);
  const payload = compressBuffer(buf, encoding);
  setSecurityHeaders(res, false, String(req.headers['x-forwarded-proto'] || '').startsWith('https'));
  if (payload) {
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Encoding': encoding,
      Vary: 'Accept-Encoding',
      'Cache-Control': cacheControl,
      'Content-Length': payload.length
    });
    return res.end(payload);
  }
  res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': cacheControl, 'Content-Length': buf.length });
  return res.end(buf);
}

const STATIC_EXT_ALLOW = new Set([
  '.html', '.css', '.js', '.svg', '.jpg', '.jpeg', '.png', '.webp', '.avif', '.ico', '.pdf', '.txt', '.xml', '.woff2', '.woff', '.webmanifest'
]);
const BLOCKED_REL_PREFIXES = ['data', 'node_modules', 'tools', 'lib', '.git', '.github', '.vscode'];

async function sendNotFound(req, res) {
  setSecurityHeaders(res, true);
  if (req.method === 'GET' || req.method === 'HEAD') {
    try {
      const page = await fsp.readFile(path.join(__dirname, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': page.length });
      return res.end(req.method === 'HEAD' ? undefined : page);
    } catch {}
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  return res.end('Not Found');
}

const bakeIndexGrids = require('./lib/bake')({ CONTENT_FILE, readJsonSafe });

async function handleStatic(req, res, pathname) {
  let cleanPath = pathname;
  if (cleanPath === '/') cleanPath = '/index.html';
  if (cleanPath === '/admin' || cleanPath === '/admin/') cleanPath = '/admin.html';
  if (cleanPath === '/careers' || cleanPath === '/careers/') cleanPath = '/careers.html';
  const projectMatch = pathname.match(/^\/project\/([^/]+)\/?$/);
  if (projectMatch) {
    // Unknown project ids answer a real 404, not an indexable soft-404 page.
    const c = await readJsonSafe(CONTENT_FILE, {});
    const exists = Array.isArray(c.projects) && c.projects.some((x) => x && String(x.id) === projectMatch[1]);
    if (!exists) return sendNotFound(req, res);
    cleanPath = '/project.html';
  }

  if (/^\/offers\/?$/.test(pathname)) cleanPath = '/offers.html';
  if (/^\/about\/?$/.test(pathname)) cleanPath = '/about.html';

  const offerMatch = pathname.match(/^\/offer\/([^/]+)\/?$/);
  if (offerMatch) {
    const c2 = await readJsonSafe(CONTENT_FILE, {});
    const oexists = Array.isArray(c2.offers) && c2.offers.some((x) => x && x.visible !== false && String(x.id) === offerMatch[1]);
    if (!oexists) return sendNotFound(req, res);
    cleanPath = '/offer.html';
  }

  const origin = getRequestOrigin(req);

  // SEO files are generated per request so they always match the domain the site is served on.
  if (cleanPath === '/robots.txt') {
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
      ''
    ].join('\n');
    return sendTextAsset(req, res, 'text/plain; charset=utf-8', body, 'public, max-age=3600');
  }

  if (cleanPath === '/sitemap.xml') {
    const today = new Date().toISOString().slice(0, 10);
    const siteContent = await readJsonSafe(CONTENT_FILE, {});
    const projectUrls = (Array.isArray(siteContent.projects) ? siteContent.projects : [])
      .filter((p) => p && p.id)
      .map((p) => `  <url>\n    <loc>${origin}/project/${encodeURIComponent(p.id)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`)
      .join('\n');
    const aboutUrl = `  <url>\n    <loc>${origin}/about</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`;
    const offersListUrl = `  <url>\n    <loc>${origin}/offers</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.6</priority>\n  </url>`;
    const offerUrls = (Array.isArray(siteContent.offers) ? siteContent.offers : [])
      .filter((o) => o && o.id && o.visible !== false)
      .map((o) => `  <url>\n    <loc>${origin}/offer/${encodeURIComponent(o.id)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`)
      .join('\n');
    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${origin}/careers</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
${projectUrls}
${aboutUrl}
${offersListUrl}
${offerUrls}
</urlset>
`;
    return sendTextAsset(req, res, 'application/xml; charset=utf-8', body, 'public, max-age=3600');
  }

  // Admin-uploaded images may live on a persistent disk (UPLOADS_DIR); fall back to the repo copy.
  let baseDir = ROOT_DIR;
  if (cleanPath.startsWith('/assets/images/uploads/') && UPLOADS_DIR !== REPO_UPLOADS_DIR) {
    const candidate = path.join(UPLOADS_DIR, path.basename(cleanPath));
    if (fs.existsSync(candidate)) {
      baseDir = UPLOADS_DIR;
      cleanPath = '/' + path.basename(cleanPath);
    }
  }
  const resolvedPath = path.resolve(baseDir, `.${cleanPath}`);
  const relative = path.relative(baseDir, resolvedPath);
  const lowerRel = relative.toLowerCase();
  const ext = path.extname(resolvedPath).toLowerCase();
  const baseName = path.basename(lowerRel);

  const isBlocked =
    relative.startsWith('..') ||
    path.isAbsolute(relative) ||
    BLOCKED_REL_PREFIXES.some((prefix) => lowerRel === prefix || lowerRel.startsWith(`${prefix}${path.sep}`)) ||
    BLOCKED_FILES.has(`/${lowerRel}`) ||
    baseName.startsWith('.') ||
    !STATIC_EXT_ALLOW.has(ext);

  if (isBlocked) return sendNotFound(req, res);

  try {
    const stat = await fsp.stat(resolvedPath);
    if (!stat.isFile()) return sendNotFound(req, res);

    const isAdminPage = baseName === 'admin.html';
    const isCodeAsset = ext === '.html' || ext === '.js' || ext === '.css' || ext === '.svg';
    const isVersioned = Boolean(req.url && req.url.includes('?v='));
    let cacheHeader = 'public, max-age=604800, stale-while-revalidate=86400';
    if (isCodeAsset) cacheHeader = isVersioned && ext !== '.html' ? 'public, max-age=31536000, immutable' : 'no-cache, must-revalidate';
    else if (isVersioned) cacheHeader = 'public, max-age=31536000, immutable';
    // Third-party files in assets/vendor never change: cache them for a week without a version tag.
    if (/[\\/]assets[\\/]vendor[\\/]/.test(resolvedPath)) cacheHeader = 'public, max-age=604800, stale-while-revalidate=86400';

    setSecurityHeaders(res, isAdminPage, String(req.headers['x-forwarded-proto'] || '').startsWith('https'));

    if (isCodeAsset) {
      let body = await fsp.readFile(resolvedPath);
      if (ext === '.html') {
        let html = body.toString('utf8');
        // Make absolute URLs match the domain the site is actually served on.
        html = html.replace(/https:\/\/life-building\.onrender\.com/g, origin);
        // Render the public content grids into the raw HTML (crawlers / first paint).
        if (baseName === 'index.html') html = await bakeIndexGrids(html);
        else if (['offers.html', 'offer.html', 'project.html', 'about.html'].includes(baseName)) html = await injectPageSeo(html, baseName, pathname, origin);
        body = Buffer.from(html, 'utf8');
      }
      const encoding = pickEncoding(req);
      const payload = compressBuffer(body, encoding);
      if (payload) {
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Content-Encoding': encoding,
          Vary: 'Accept-Encoding',
          'Cache-Control': cacheHeader,
          'Content-Length': payload.length
        });
        return res.end(payload);
      }
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': cacheHeader,
        'Content-Length': body.length
      });
      return res.end(body);
    }

    // Modern image formats: serve an .avif or .webp sibling when the browser accepts it.
    // JPEG/PNG URLs stay canonical (social scrapers, older browsers, admin uploads keep working).
    let servePath = resolvedPath;
    let serveExt = ext;
    let serveSize = stat.size;
    if (['.jpg', '.jpeg', '.png'].includes(ext)) {
      const accept = String(req.headers.accept || '');
      const cand = /image\/avif/i.test(accept) ? '.avif' : (/image\/webp/i.test(accept) ? '.webp' : null);
      if (cand) {
        try {
          const candPath = resolvedPath.replace(/\.(jpe?g|png)$/i, cand);
          const st2 = await fsp.stat(candPath);
          if (st2.isFile()) { servePath = candPath; serveExt = cand; serveSize = st2.size; }
        } catch {}
      }
      res.setHeader('Vary', 'Accept');
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[serveExt] || 'application/octet-stream',
      'Cache-Control': cacheHeader,
      'Content-Length': serveSize
    });
    return fs.createReadStream(servePath).pipe(res);
  } catch {
    return sendNotFound(req, res);
  }
}

// ---- API area modules (external review item 24: handleApi split by area; routes + behaviour unchanged) ----
// Primitives the auth module reassigns live behind getters/setters so both sides share one value.
const apiShared = {
  get authVersion() { return authVersion; },
  set authVersion(v) { authVersion = v; },
  get cachedAuthSnapshot() { return cachedAuthSnapshot; },
  set cachedAuthSnapshot(v) { cachedAuthSnapshot = v; },
  get recoveryGlobal() { return recoveryGlobal; },
  set recoveryGlobal(v) { recoveryGlobal = v; },
  get adminUsers() { return adminUsers; },
  set adminUsers(v) { adminUsers = v; }
};
const apiCtx = { apiShared, ADMIN_SECTIONS, APPLICATIONS_FILE, ATTACHMENTS_DIR, AUTH_FILE, BACKUP_DIR, CAREERS_FILE, CONTENT_FILE, CV_DIR, DATA_DIR, DEFAULT_CC_EMAILS, DEFAULT_JOBS, DEFAULT_ROLES, ENV_ADMIN_AUTH, INQUIRIES_FILE, MAIL_CONFIG_FILE, MAX_ADMIN_JSON_BYTES, MAX_ATTACHMENTS_COUNT, MAX_ATTACHMENT_BYTES, MAX_CV_BYTES, MAX_EMAIL_ATTACH_BYTES, MAX_IMAGE_BYTES, MAX_INQUIRY_JSON_BYTES, MAX_STORAGE_BYTES, MIME_TYPES, PERSISTENT_DATA, REPO_UPLOADS_DIR, ROOT_DIR, SESSION_COOKIE, SESSION_TTL_MS, UPLOADS_DIR, USERS_FILE, adminContext, applicationRate, atomicWriteJson, buildApplicationEmailHtml, cleanText, detectImageExtension, detectSafeAttachmentType, dirBytes, dispatchDirectEmail, getActiveSession, getClientIp, hashPassword, inquiryRate, listMediaFiles, loginAttempts, loginGlobal, normalizeEmailList, persistRevokedSessions, readJsonSafe, readRequestBody, recoveryCodes, recoveryRate, requireAdmin, revokedSessions, safeEqualStr, sameOriginPost, sanitizeFilenameDisplay, sanitizeSafeUrl, sendJson, sendJsonPublic, sessions, setSecurityHeaders, signStatelessSession, syncAttachmentsToGoogleDrive, validateSiteContent, verifyPassword, withFileLock };
const apiModules = [
  require('./lib/api/assistant')(apiCtx),
  require('./lib/api/auth')(apiCtx),
  require('./lib/api/content')(apiCtx),
  require('./lib/api/careers')(apiCtx),
  require('./lib/api/inquiries')(apiCtx),
  require('./lib/api/media')(apiCtx),
  require('./lib/api/mail')(apiCtx)
];

async function start() {
  await ensureStorageInitialized();

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = decodeURIComponent(urlObj.pathname);

      if (!pathname.startsWith('/api/') && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        res.writeHead(405, { Allow: 'GET, HEAD, OPTIONS', 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Method Not Allowed');
      }
      if (pathname.startsWith('/api/')) {
        await handleApi(req, res, pathname, urlObj);
      } else {
        await handleStatic(req, res, pathname);
      }
    } catch (err) {
      if (err && err.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { error: 'Payload size exceeds maximum limit.' });
      }
      if (err && err.message === 'INVALID_JSON') {
        return sendJson(res, 400, { error: 'Malformed JSON request.' });
      }
      console.error('Server error:', err.message);
      if (!res.headersSent) {
        sendJson(res, 500, { error: 'Internal server error.' });
      }
    }
  });

  server.requestTimeout = 120000; // slow uploads get 2 minutes; SSE assistant streams are not bounded by this
  server.headersTimeout = 65000;
  server.keepAliveTimeout = 61000;
  const shutdown = (sig) => {
    console.log(`[info] ${sig} received: draining connections...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 3500).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  server.listen(PORT, HOST, () => {
    console.log(`Life Building Server v3 running on http://127.0.0.1:${PORT}`);
    console.log(`Admin Dashboard available at http://127.0.0.1:${PORT}/admin`);
  });
}

start();
