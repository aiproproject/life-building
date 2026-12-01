'use strict';

// Mail routes - extracted from server.js handleApi with routes and
// behaviour unchanged (v25.10.0, external review item 24). Shared helpers/state arrive via ctx.

module.exports = function register(ctx) {
  const { DEFAULT_CC_EMAILS, MAIL_CONFIG_FILE, atomicWriteJson, cleanText, dispatchDirectEmail, normalizeEmailList, readJsonSafe, readRequestBody, requireAdmin, sendJson, syncAttachmentsToGoogleDrive } = ctx;

  return async function handle(req, res, pathname, urlObj) {

  if (req.method === 'GET' && pathname === '/api/admin/mail-config') {
    if (!requireAdmin(req, res, false)) return;
    const cfg = await readJsonSafe(MAIL_CONFIG_FILE, {});
    return sendJson(res, 200, {
      enabled: Boolean(cfg.enabled),
      provider: cfg.provider || 'smtp',
      receiverEmail: cfg.receiverEmail || '',
      // Show the stored list verbatim so the admin UI tells the truth (empty means no CC).
      ccEmails: Array.isArray(cfg.ccEmails) ? cfg.ccEmails : DEFAULT_CC_EMAILS,
      senderName: cfg.senderName || 'Life Building Website',
      smtpHost: cfg.smtpHost || 'smtp.gmail.com',
      smtpPort: Number(cfg.smtpPort) || 465,
      smtpSecure: cfg.smtpSecure !== false,
      smtpUser: cfg.smtpUser || '',
      hasSmtpPass: Boolean(cfg.smtpPass),
      resendFrom: cfg.resendFrom || 'onboarding@resend.dev',
      hasResendKey: Boolean(cfg.resendApiKey),
      hasWeb3formsKey: Boolean(cfg.web3formsKey),
      gdriveEnabled: Boolean(cfg.gdriveEnabled),
      gdriveMode: cfg.gdriveMode || 'webhook',
      gdriveWebhookUrl: cfg.gdriveWebhookUrl || '',
      hasGdriveSecret: Boolean(cfg.gdriveWebhookSecret),
      gdriveFolderId: cfg.gdriveFolderId || '',
      hasGdriveToken: Boolean(cfg.gdriveAccessToken)
    });
  }

  if (req.method === 'PUT' && pathname === '/api/admin/mail-config') {
    if (!requireAdmin(req, res, true)) return;
    const body = await readRequestBody(req, 32 * 1024);
    const existing = await readJsonSafe(MAIL_CONFIG_FILE, {});

    const updated = {
      enabled: Boolean(body.enabled),
      provider: ['smtp', 'resend', 'web3forms'].includes(body.provider) ? body.provider : 'smtp',
      receiverEmail: cleanText(body.receiverEmail, 150) || existing.receiverEmail || 'lifebuilding@consultant.com',
      ccEmails:
        body.ccEmails !== undefined
          ? normalizeEmailList(body.ccEmails)
          : Array.isArray(existing.ccEmails) && existing.ccEmails.length
            ? existing.ccEmails
            : DEFAULT_CC_EMAILS,
      senderName: cleanText(body.senderName, 100) || 'Life Building Website',
      smtpHost: cleanText(body.smtpHost, 120) || 'smtp.gmail.com',
      smtpPort: Number(body.smtpPort) || 465,
      smtpSecure: Boolean(body.smtpSecure),
      smtpUser: cleanText(body.smtpUser, 150),
      smtpPass: body.smtpPass ? String(body.smtpPass) : existing.smtpPass || '',
      resendFrom: cleanText(body.resendFrom, 150) || 'onboarding@resend.dev',
      resendApiKey: body.resendApiKey ? String(body.resendApiKey).trim() : existing.resendApiKey || '',
      web3formsKey: body.web3formsKey ? String(body.web3formsKey).trim() : existing.web3formsKey || '',
      gdriveEnabled: Boolean(body.gdriveEnabled),
      gdriveMode: body.gdriveMode === 'oauth' ? 'oauth' : 'webhook',
      gdriveWebhookUrl: cleanText(body.gdriveWebhookUrl, 400),
      gdriveWebhookSecret: body.gdriveWebhookSecret ? String(body.gdriveWebhookSecret).trim() : existing.gdriveWebhookSecret || '',
      gdriveFolderId: cleanText(body.gdriveFolderId, 120),
      gdriveAccessToken: body.gdriveAccessToken ? String(body.gdriveAccessToken).trim() : existing.gdriveAccessToken || ''
    };

    await atomicWriteJson(MAIL_CONFIG_FILE, updated);
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'POST' && pathname === '/api/admin/test-email') {
    if (!requireAdmin(req, res, true)) return;
    const cfg = await readJsonSafe(MAIL_CONFIG_FILE, {});
    const testCfg = { ...cfg, enabled: true };
    try {
      await dispatchDirectEmail(
        {
          type: 'contact',
          createdAt: new Date().toISOString(),
          name: 'Life Building Direct Email Test',
          phone: '01065188153',
          email: cfg.receiverEmail || 'lifebuilding@consultant.com',
          message: 'اختبار ناجح لنظام البريد المباشر من لوحة تحكم لايف بيلدنج / Direct email test succeeded!'
        },
        testCfg
      );
      return sendJson(res, 200, {
        ok: true,
        message: `Test email sent to ${testCfg.receiverEmail}${(normalizeEmailList(testCfg.ccEmails).length ? ` (CC: ${normalizeEmailList(testCfg.ccEmails).join(', ')})` : '')}`
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Test email failed.' });
    }
  }

  if (req.method === 'POST' && pathname === '/api/admin/test-gdrive') {
    if (!requireAdmin(req, res, true)) return;
    const cfg = await readJsonSafe(MAIL_CONFIG_FILE, {});
    const testCfg = { ...cfg, gdriveEnabled: true };
    try {
      const sampleBuf = Buffer.from('%PDF-1.4\n%Life Building Google Drive Sync Test\n%%EOF', 'utf8');
      const driveRes = await syncAttachmentsToGoogleDrive(
        { id: 'test_drive', name: 'اختبار ربط جوجل درايف', phone: '01065188153' },
        [{ originalName: 'lifebuilding-drive-test.pdf', mime: 'application/pdf', buffer: sampleBuf }],
        testCfg
      );
      if (!driveRes.synced) {
        return sendJson(res, 400, { error: 'لم يتم الربط — تأكد من إدخال رابط Apps Script أو رمز الوصول.' });
      }
      return sendJson(res, 200, { ok: true, folderUrl: driveRes.folderUrl, files: driveRes.driveLinks });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Google Drive test failed.' });
    }
  }

  // 10. Upload image (Admin Media & Favicon)

    return false;
  };
};
