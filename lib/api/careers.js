'use strict';

// Careers routes - extracted from server.js handleApi with routes and
// behaviour unchanged (v25.10.0, external review item 24). Shared helpers/state arrive via ctx.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

module.exports = function register(ctx) {
  const { APPLICATIONS_FILE, CAREERS_FILE, CV_DIR, DEFAULT_JOBS, MAX_CV_BYTES, MAX_STORAGE_BYTES, applicationRate, atomicWriteJson, buildApplicationEmailHtml, cleanText, detectSafeAttachmentType, dirBytes, dispatchDirectEmail, getClientIp, readJsonSafe, readRequestBody, requireAdmin, sameOriginPost, sanitizeFilenameDisplay, sanitizeSafeUrl, sendJson, sendJsonPublic, syncAttachmentsToGoogleDrive, withFileLock } = ctx;

  return async function handle(req, res, pathname, urlObj) {

  if (req.method === 'GET' && pathname === '/api/careers') {
    const jobs = await readJsonSafe(CAREERS_FILE, DEFAULT_JOBS);
    const open = (Array.isArray(jobs) ? jobs : DEFAULT_JOBS).filter((j) => j && j.status !== 'closed');
    return sendJsonPublic(req, res, 200, { jobs: open });
  }

  if (req.method === 'POST' && pathname === '/api/careers/apply') {
    if (!sameOriginPost(req)) return sendJson(res, 403, { error: 'Forbidden origin.' });
    const ip = getClientIp(req);
    const now = Date.now();
    const rate = applicationRate.get(ip);
    if (rate && now < rate.resetAt && rate.count >= 10) {
      return sendJson(res, 429, { error: 'عدد المحاولات كبير. حاول مرة أخرى بعد قليل.' });
    }
    if (!rate || now >= rate.resetAt) {
      applicationRate.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    } else {
      rate.count += 1;
    }

    const body = await readRequestBody(req, 8 * 1024 * 1024); // CV is capped at 5MB; base64 overhead included

    const jobs = await readJsonSafe(CAREERS_FILE, DEFAULT_JOBS);
    const reqJobId = cleanText(body.jobId, 80);
    const job = reqJobId === 'general'
      ? { id: 'general', title: { ar: 'تقديم عام', en: 'General application' }, code: '' }
      : (Array.isArray(jobs) ? jobs : []).find((j) => j.id === reqJobId);
    if (!job) return sendJson(res, 400, { error: 'الوظيفة غير متاحة.' });

    const name = cleanText(body.name, 120);
    const phone = cleanText(String(body.phone || '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)), 40);
    const email = cleanText(body.email, 150);
    const city = cleanText(body.city, 80);
    const yearsExp = cleanText(body.yearsExp, 20);
    const currentRole = cleanText(body.currentRole, 120);
    const expectedSalary = cleanText(body.expectedSalary, 60);
    const noticePeriod = cleanText(body.noticePeriod, 60);
    const linkedin = sanitizeSafeUrl(cleanText(body.linkedin, 300), false);
    const message = cleanText(body.message, 2000);
    const consent = body.consent === true;

    if (name.length < 2) return sendJson(res, 400, { error: 'اكتب الاسم بالكامل.' });
    if (!/^[+0-9\s()-]{8,20}$/.test(phone)) return sendJson(res, 400, { error: 'رقم الهاتف غير صحيح.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return sendJson(res, 400, { error: 'البريد الإلكتروني غير صحيح.' });
    if (!consent) return sendJson(res, 400, { error: 'يجب الموافقة على حفظ بياناتك لأغراض التقييم.' });

    const cvData = String(body.cv?.dataUrl || '');
    const cvB64Idx = cvData.indexOf(';base64,');
    if (cvB64Idx === -1) return sendJson(res, 400, { error: 'يجب رفع السيرة الذاتية (PDF أو DOCX).' });
    const cvB64 = cvData.slice(cvB64Idx + 8);
    if (!/^[A-Za-z0-9+/=\r\n]+$/.test(cvB64)) return sendJson(res, 400, { error: 'ملف الـ CV غير صالح.' });
    const cvBuffer = Buffer.from(cvB64, 'base64');
    if (cvBuffer.length > MAX_CV_BYTES) return sendJson(res, 400, { error: 'حجم الـ CV أكبر من 5 ميجا.' });

    const cvName = sanitizeFilenameDisplay(body.cv?.name || 'cv');
    const detected = detectSafeAttachmentType(cvBuffer, cvName);
    if (!detected || !['.pdf', '.docx', '.jpg', '.png', '.webp'].includes(detected.ext)) {
      return sendJson(res, 400, { error: 'صيغة الـ CV غير مدعومة. المسموح: PDF أو DOCX أو صورة.' });
    }

    if ((await dirBytes(CV_DIR)) + cvBuffer.length > MAX_STORAGE_BYTES) {
      return sendJson(res, 507, { error: 'مساحة التخزين ممتلئة مؤقتًا. حاول مرة أخرى بعد قليل أو أرسل السيرة الذاتية عبر واتساب.' });
    }
    const storedName = `cv_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${detected.ext}`;
    await fsp.writeFile(path.join(CV_DIR, storedName), cvBuffer);

    const application = {
      id: `app_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      createdAt: new Date().toISOString(),
      status: 'new',
      jobId: job.id,
      jobTitle: job.title,
      jobCode: job.code || '',
      name,
      phone,
      email,
      city,
      yearsExp,
      currentRole,
      expectedSalary,
      noticePeriod,
      linkedin,
      message,
      cv: {
        storedName,
        originalName: cvName,
        mime: detected.mime,
        size: cvBuffer.length
      },
      emailDispatched: false
    };

    try {
      const mailResult = await dispatchDirectEmail(
        {
          type: 'career',
          createdAt: application.createdAt,
          name,
          phone,
          email,
          message,
          customSubject: `طلب توظيف جديد: ${job.title?.ar || job.code || job.id} — ${name}`,
          customHtml: buildApplicationEmailHtml(application)
        },
        null,
        [{ filename: `${name} - ${cvName}`.slice(0, 140), content: cvB64 }]
      );
      application.emailDispatched = Boolean(mailResult.sent);
      if (mailResult.to) application.emailTo = mailResult.to;
      if (mailResult.cc) application.emailCc = mailResult.cc;
    } catch (mailErr) {
      application.emailError = cleanText(mailErr.message, 300);
    }

    try {
      const driveResult = await syncAttachmentsToGoogleDrive(
        { id: application.id, name, phone },
        [{ originalName: `${name}-${cvName}`, mime: detected.mime, buffer: cvBuffer }]
      );
      if (driveResult && driveResult.driveLinks && driveResult.driveLinks.length) {
        application.driveLinks = driveResult.driveLinks;
      }
    } catch (driveErr) {
      application.driveError = cleanText(driveErr.message, 200);
    }

    await withFileLock(APPLICATIONS_FILE, async () => {
      const applications = await readJsonSafe(APPLICATIONS_FILE, []);
      applications.unshift(application);
      if (applications.length > 2000) console.warn('[warn] applications.json trimmed to 2000 entries — export older ones from the admin panel to keep history.');
      await atomicWriteJson(APPLICATIONS_FILE, applications.slice(0, 2000));
    });

    return sendJson(res, 200, { ok: true, id: application.id, emailDispatched: application.emailDispatched });
  }

  // Visitor counter — one count per browser per day, totals kept in data/visits.json

  function sanitizeJobInput(body, existing = {}) {
    const t = (v, max = 150) => cleanText(String(v ?? ''), max);
    const pair = (obj, max = 150) => ({ ar: t(obj?.ar, max), en: t(obj?.en, max) });
    const reqList = (v) => {
      if (Array.isArray(v)) return v.map((x) => t(x, 200)).filter(Boolean).slice(0, 20);
      return String(v || '').split('\n').map((x) => t(x, 200)).filter(Boolean).slice(0, 20);
    };
    const job = {
      id: existing.id || `job-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
      code: t(body.code, 30) || existing.code || '',
      status: body.status === 'closed' ? 'closed' : 'open',
      title: pair(body.title),
      dept: pair(body.dept),
      location: pair(body.location),
      type: pair(body.type, 60),
      exp: pair(body.exp, 80),
      summary: pair(body.summary, 500),
      requirements: { ar: reqList(body.requirements?.ar), en: reqList(body.requirements?.en) }
    };
    if (!job.title.ar && !job.title.en) return null;
    return job;
  }

  if (pathname === '/api/admin/jobs' && req.method === 'GET') {
    if (!requireAdmin(req, res, false)) return;
    const jobs = await readJsonSafe(CAREERS_FILE, DEFAULT_JOBS);
    return sendJson(res, 200, { jobs: Array.isArray(jobs) ? jobs : [] });
  }

  if (pathname === '/api/admin/jobs' && req.method === 'POST') {
    if (!requireAdmin(req, res, true)) return;
    const body = await readRequestBody(req, 64 * 1024);
    const job = sanitizeJobInput(body);
    if (!job) return sendJson(res, 400, { error: 'اسم الوظيفة مطلوب.' });
    let jobs = await readJsonSafe(CAREERS_FILE, DEFAULT_JOBS);
    jobs = Array.isArray(jobs) ? jobs : [];
    jobs.unshift(job);
    await atomicWriteJson(CAREERS_FILE, jobs);
    return sendJson(res, 200, { ok: true, job });
  }

  if (pathname.startsWith('/api/admin/jobs/')) {
    if (!requireAdmin(req, res, true)) return;
    const jobId = decodeURIComponent(pathname.slice('/api/admin/jobs/'.length)).split('?')[0];
    let jobs = await readJsonSafe(CAREERS_FILE, DEFAULT_JOBS);
    jobs = Array.isArray(jobs) ? jobs : [];
    const idx = jobs.findIndex((j) => j.id === jobId);
    if (idx === -1) return sendJson(res, 404, { error: 'Job not found.' });
    if (req.method === 'PUT') {
      const body = await readRequestBody(req, 64 * 1024);
      const job = sanitizeJobInput(body, jobs[idx]);
      if (!job) return sendJson(res, 400, { error: 'اسم الوظيفة مطلوب.' });
      jobs[idx] = job;
      await atomicWriteJson(CAREERS_FILE, jobs);
      return sendJson(res, 200, { ok: true, job });
    }
    if (req.method === 'DELETE') {
      jobs.splice(idx, 1);
      await atomicWriteJson(CAREERS_FILE, jobs);
      return sendJson(res, 200, { ok: true });
    }
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Method not allowed.' });
  }

  if (req.method === 'GET' && pathname === '/api/admin/applications') {
    if (!requireAdmin(req, res, false)) return;
    const applications = await readJsonSafe(APPLICATIONS_FILE, []);
    return sendJson(res, 200, { applications });
  }

  if (req.method === 'GET' && pathname === '/api/admin/applications/export') {
    if (!requireAdmin(req, res, false)) return;
    const applications = await readJsonSafe(APPLICATIONS_FILE, []);
    res.setHeader('Content-Disposition', `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.json"`);
    return sendJson(res, 200, { exportedAt: new Date().toISOString(), count: applications.length, applications });
  }

  if (pathname.startsWith('/api/admin/applications/')) {
    const rest = decodeURIComponent(pathname.slice('/api/admin/applications/'.length));

    if (req.method === 'GET' && rest.endsWith('/cv')) {
      if (!requireAdmin(req, res, false)) return;
      const appId = rest.slice(0, -3).replace(/\/$/, '');
      const applications = await readJsonSafe(APPLICATIONS_FILE, []);
      const app = applications.find((a) => a.id === appId);
      if (!app || !app.cv || !app.cv.storedName) return sendJson(res, 404, { error: 'الملف غير موجود.' });
      const fileName = path.basename(app.cv.storedName);
      const filePath = path.join(CV_DIR, fileName);
      if (!filePath.startsWith(CV_DIR)) return sendJson(res, 400, { error: 'مسار غير صالح.' });
      try {
        const stat = await fsp.stat(filePath);
        res.writeHead(200, {
          'Content-Type': app.cv.mime || 'application/octet-stream',
          'Content-Length': stat.size,
          'Content-Disposition': `attachment; filename="${encodeURIComponent(app.cv.originalName || fileName)}"`,
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff'
        });
        fs.createReadStream(filePath).pipe(res);
      } catch {
        return sendJson(res, 404, { error: 'الملف غير موجود على السيرفر.' });
      }
      return;
    }

    const appId = rest.replace(/\/$/, '');
    const applications = await readJsonSafe(APPLICATIONS_FILE, []);
    const idx = applications.findIndex((a) => a.id === appId);
    if (idx === -1) return sendJson(res, 404, { error: 'الطلب غير موجود.' });

    if (req.method === 'PATCH' || req.method === 'PUT') {
      if (!requireAdmin(req, res, true)) return;
      const body = await readRequestBody(req, 16 * 1024);
      if (['new', 'reviewed', 'shortlisted', 'rejected', 'hired'].includes(body.status)) {
        applications[idx].status = body.status;
      }
      if (typeof body.note === 'string') applications[idx].adminNote = cleanText(body.note, 1000);
      await atomicWriteJson(APPLICATIONS_FILE, applications);
      return sendJson(res, 200, { ok: true, application: applications[idx] });
    }

    if (req.method === 'DELETE') {
      if (!requireAdmin(req, res, true)) return;
      const target = applications[idx];
      applications.splice(idx, 1);
      await atomicWriteJson(APPLICATIONS_FILE, applications);
      if (target?.cv?.storedName) {
        fsp.unlink(path.join(CV_DIR, path.basename(target.cv.storedName))).catch(() => {});
      }
      return sendJson(res, 200, { ok: true });
    }
  }

    return false;
  };
};
