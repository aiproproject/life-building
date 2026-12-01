'use strict';

// Inquiries routes - extracted from server.js handleApi with routes and
// behaviour unchanged (v25.10.0, external review item 24). Shared helpers/state arrive via ctx.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

module.exports = function register(ctx) {
  const { ATTACHMENTS_DIR, INQUIRIES_FILE, MAX_ATTACHMENTS_COUNT, MAX_ATTACHMENT_BYTES, MAX_EMAIL_ATTACH_BYTES, MAX_INQUIRY_JSON_BYTES, MAX_STORAGE_BYTES, atomicWriteJson, cleanText, detectSafeAttachmentType, dirBytes, dispatchDirectEmail, getClientIp, inquiryRate, readJsonSafe, readRequestBody, requireAdmin, sameOriginPost, sanitizeFilenameDisplay, sanitizeSafeUrl, sendJson, syncAttachmentsToGoogleDrive, withFileLock } = ctx;

  return async function handle(req, res, pathname, urlObj) {

  if (req.method === 'POST' && pathname === '/api/inquiries') {
    if (!sameOriginPost(req)) return sendJson(res, 403, { error: 'Forbidden origin.' });
    const ip = getClientIp(req);
    const now = Date.now();
    const rate = inquiryRate.get(ip);
    if (rate && now < rate.resetAt && rate.count >= 15) {
      return sendJson(res, 429, { error: 'Too many requests. Please wait a few minutes.' });
    }
    if (!rate || now >= rate.resetAt) {
      inquiryRate.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    } else {
      rate.count += 1;
    }

    const body = await readRequestBody(req, MAX_INQUIRY_JSON_BYTES);
    if (body && typeof body.phone === 'string') body.phone = body.phone.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
    const type = body.type === 'estimator' ? 'estimator' : 'contact';
    const channel = ['direct', 'email', 'whatsapp'].includes(body.channel) ? body.channel : 'direct';
    const driveLinkRaw = cleanText(body.driveLink || '', 400);
    const safeDriveLink = driveLinkRaw ? sanitizeSafeUrl(driveLinkRaw, false) : '';

    // Validate the inquiry fields BEFORE touching the disk, so bots cannot plant orphan files.
    const needsContact = body.type !== 'estimator';
    if (needsContact && !/^\+?[0-9\s\-()]{8,18}$/.test(cleanText(body.phone, 40))) {
      return sendJson(res, 400, { error: 'Invalid phone number.' });
    }
    if (needsContact && (!cleanText(body.name, 120) || !cleanText(body.phone, 40) || !cleanText(body.message, 2000))) {
      return sendJson(res, 400, { error: 'Name, phone, and message are required.' });
    }

    // Phase 1: decode + validate every attachment fully in memory (no disk writes yet).
    const incomingFiles = Array.isArray(body.files) ? body.files.slice(0, MAX_ATTACHMENTS_COUNT) : [];
    const pendingAttachments = [];
    let totalBytes = 0;

    for (const f of incomingFiles) {
      const dataUrl = String(f?.dataUrl || '');
      const b64Idx = dataUrl.indexOf(';base64,');
      if (b64Idx === -1) continue;
      const b64Data = dataUrl.slice(b64Idx + 8);
      if (!/^[A-Za-z0-9+/=\r\n]+$/.test(b64Data)) continue;

      const buf = Buffer.from(b64Data, 'base64');
      totalBytes += buf.length;
      if (totalBytes > MAX_ATTACHMENT_BYTES) {
        return sendJson(res, 400, { error: 'Total attachment size exceeds the 12MB limit.' });
      }

      const safeName = sanitizeFilenameDisplay(f.name || 'file');
      const detected = detectSafeAttachmentType(buf, safeName);
      if (!detected) {
        return sendJson(res, 400, {
          error: 'Unsupported attachment format. Allowed: PDF, JPG, PNG, WebP, HEIC, AVIF, GIF, BMP, AutoCAD DWG, ZIP, DOCX.'
        });
      }
      pendingAttachments.push({ safeName, detected, buf });
    }

    // Global disk quota: never let visitor files fill the instance disk.
    if (pendingAttachments.length && (await dirBytes(ATTACHMENTS_DIR)) + totalBytes > MAX_STORAGE_BYTES) {
      return sendJson(res, 507, { error: 'مساحة التخزين ممتلئة مؤقتًا. ابعت الملفات على واتساب لو سمحت.' });
    }

    // Phase 2: everything validated — now write to disk.
    const savedAttachments = [];
    const memoryBuffersForDrive = [];
    for (const pa of pendingAttachments) {
      const storedName = `att_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${pa.detected.ext}`;
      await fsp.writeFile(path.join(ATTACHMENTS_DIR, storedName), pa.buf);
      savedAttachments.push({
        storedName,
        originalName: pa.safeName,
        mime: pa.detected.mime,
        size: pa.buf.length,
        driveUrl: ''
      });
      memoryBuffersForDrive.push({
        originalName: pa.safeName,
        mime: pa.detected.mime,
        buffer: pa.buf
      });
    }

    const inquiry = {
      id: `inq_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      type,
      channel,
      status: 'new',
      createdAt: new Date().toISOString(),
      name: cleanText(body.name, 120) || (type === 'estimator' ? 'Project Estimator Client' : 'Website Visitor'),
      phone: cleanText(body.phone, 40),
      email: cleanText(body.email, 120),
      sector: cleanText(body.sector, 100),
      service: cleanText(body.service, 140),
      area: cleanText(body.area, 40),
      branch: cleanText(body.branch, 100),
      message: cleanText(body.message, 2000),
      chatTranscript: Array.isArray(body.chat) ? cleanText(body.chat.slice(-12).map((m) => `${m && m.role === 'assistant' ? 'Assistant' : 'Visitor'}: ${String((m && m.text) || '').replace(/[<>]/g, '').slice(0, 300)}`).join('\n'), 3200) : '',
      driveLink: safeDriveLink,
      driveFolderUrl: '',
      attachments: savedAttachments,
      driveSynced: false,
      emailDispatched: false,
      emailError: '',
      adminNote: ''
    };

    // 1. Sync attachments to Google Drive if configured
    if (memoryBuffersForDrive.length > 0) {
      try {
        const driveRes = await syncAttachmentsToGoogleDrive(inquiry, memoryBuffersForDrive);
        inquiry.driveSynced = Boolean(driveRes.synced);
        inquiry.driveFolderUrl = driveRes.folderUrl || '';
        if (Array.isArray(driveRes.driveLinks)) {
          driveRes.driveLinks.forEach((dl, idx) => {
            if (inquiry.attachments[idx] && dl.url) {
              inquiry.attachments[idx].driveUrl = dl.url;
            }
          });
        }
      } catch (driveErr) {
        inquiry.driveSynced = false;
        inquiry.emailError = cleanText(`Drive: ${driveErr.message}`, 200);
      }
    }

    // 2. Dispatch direct server-side email
    try {
      let mailBytes = 0;
      let notMailed = 0;
      const mailAttachments = [];
      for (const f of memoryBuffersForDrive || []) {
        if (!f || !f.buffer) continue;
        if (mailBytes + f.buffer.length > MAX_EMAIL_ATTACH_BYTES) { notMailed += 1; continue; }
        mailBytes += f.buffer.length;
        mailAttachments.push({ filename: String(f.originalName || 'attachment.bin').slice(0, 140), content: f.buffer.toString('base64') });
      }
      if (notMailed) inquiry.adminNote = cleanText(`${notMailed} file(s) were too large to attach to the email. They are saved in the admin Inquiries panel${inquiry.driveFolderUrl ? ' and Drive' : ''}.`, 400);
      const mailResult = await dispatchDirectEmail(inquiry, null, mailAttachments);
      inquiry.emailDispatched = Boolean(mailResult.sent);
      if (mailResult.to) inquiry.emailTo = mailResult.to;
      if (mailResult.cc) inquiry.emailCc = mailResult.cc;
    } catch (mailErr) {
      inquiry.emailDispatched = false;
      inquiry.emailError = cleanText(mailErr.message, 300);
    }
    memoryBuffersForDrive.length = 0; // release the decoded buffers before persisting
    pendingAttachments.length = 0;

    await withFileLock(INQUIRIES_FILE, async () => {
      const inquiries = await readJsonSafe(INQUIRIES_FILE, []);
      inquiries.unshift(inquiry);
      if (inquiries.length > 1000) console.warn('[warn] inquiries.json trimmed to 1000 entries — export older ones from the admin panel to keep history.');
      await atomicWriteJson(INQUIRIES_FILE, inquiries.slice(0, 1000));
    });

    // Optional durable copy: if INQUIRY_WEBHOOK_URL is set (e.g. a Google Apps Script
    // endpoint writing to a Google Sheet), every inquiry is also pushed there so a
    // redeploy or a Render spin-down cannot lose it.
    if (process.env.INQUIRY_WEBHOOK_URL) {
      try {
        const hookUrl = sanitizeSafeUrl(process.env.INQUIRY_WEBHOOK_URL, false);
        if (hookUrl) {
          fetch(hookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...inquiry, files: undefined }),
            signal: AbortSignal.timeout(6000)
          }).catch(() => {});
        }
      } catch {}
    }

    return sendJson(res, 201, {
      ok: true,
      id: inquiry.id,
      attachmentsCount: savedAttachments.length,
      driveSynced: inquiry.driveSynced,
      emailDispatched: inquiry.emailDispatched
    });
  }

  // 3. Auth: Check session

  if (req.method === 'GET' && pathname === '/api/admin/inquiries/export') {
    if (!requireAdmin(req, res, false)) return;
    const inquiries = await readJsonSafe(INQUIRIES_FILE, []);
    res.setHeader('Content-Disposition', `attachment; filename="inquiries-${new Date().toISOString().slice(0, 10)}.json"`);
    return sendJson(res, 200, { exportedAt: new Date().toISOString(), count: inquiries.length, inquiries });
  }

  if (req.method === 'POST' && pathname === '/api/admin/inquiries/import') {
    if (!requireAdmin(req, res, true)) return;
    const body = await readRequestBody(req, 5 * 1024 * 1024);
    const incoming = Array.isArray(body) ? body : Array.isArray(body?.inquiries) ? body.inquiries : [];
    if (!incoming.length) return sendJson(res, 400, { error: 'لا توجد بيانات للاستيراد.' });
    const existing = await readJsonSafe(INQUIRIES_FILE, []);
    const byId = new Map(existing.map((item) => [item.id, item]));
    let added = 0;
    for (const item of incoming) {
      if (!item || typeof item !== 'object') continue;
      const id = cleanText(item.id, 120) || `inq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      if (byId.has(id)) continue;
      const cleanItem = { ...item, id };
      if (!['new', 'contacted', 'archived'].includes(cleanItem.status)) cleanItem.status = 'new';
      byId.set(id, cleanItem);
      added += 1;
    }
    const merged = [...byId.values()]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 1000);
    await atomicWriteJson(INQUIRIES_FILE, merged);
    return sendJson(res, 200, { ok: true, added, total: merged.length });
  }

  if (req.method === 'GET' && pathname === '/api/admin/inquiries') {
    if (!requireAdmin(req, res, false)) return;
    const inquiries = await readJsonSafe(INQUIRIES_FILE, []);
    return sendJson(res, 200, { inquiries });
  }

  if (pathname.startsWith('/api/admin/inquiries/')) {
    const id = decodeURIComponent(pathname.slice('/api/admin/inquiries/'.length));
    if (req.method === 'PATCH') {
      if (!requireAdmin(req, res, true)) return;
      const body = await readRequestBody(req, 32 * 1024);
      const inquiries = await readJsonSafe(INQUIRIES_FILE, []);
      const idx = inquiries.findIndex((item) => item.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Inquiry not found.' });

      const allowedStatuses = new Set(['new', 'contacted', 'archived']);
      if (body.status && allowedStatuses.has(body.status)) {
        inquiries[idx].status = body.status;
      }
      if (typeof body.adminNote === 'string') {
        inquiries[idx].adminNote = cleanText(body.adminNote, 1000);
      }
      await atomicWriteJson(INQUIRIES_FILE, inquiries);
      return sendJson(res, 200, { ok: true, inquiry: inquiries[idx] });
    }

    if (req.method === 'DELETE') {
      if (!requireAdmin(req, res, true)) return;
      const inquiries = await readJsonSafe(INQUIRIES_FILE, []);
      const target = inquiries.find((item) => item.id === id);
      if (target && Array.isArray(target.attachments)) {
        for (const att of target.attachments) {
          if (att.storedName) {
            const p = path.join(ATTACHMENTS_DIR, path.basename(att.storedName));
            if (fs.existsSync(p)) await fsp.unlink(p).catch(() => {});
          }
        }
      }
      const next = inquiries.filter((item) => item.id !== id);
      await atomicWriteJson(INQUIRIES_FILE, next);
      return sendJson(res, 200, { ok: true });
    }
  }

  // 13. Change Admin Username, Password & Personal Recovery Key

    return false;
  };
};
