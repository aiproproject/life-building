'use strict';

// Content routes - extracted from server.js handleApi with routes and
// behaviour unchanged (v25.10.0, external review item 24). Shared helpers/state arrive via ctx.
const fsp = require('node:fs/promises');
const path = require('node:path');
const net = require('node:net');

module.exports = function register(ctx) {
  const { APPLICATIONS_FILE, BACKUP_DIR, CAREERS_FILE, CONTENT_FILE, ENV_ADMIN_AUTH, INQUIRIES_FILE, MAX_ADMIN_JSON_BYTES, PERSISTENT_DATA, atomicWriteJson, readJsonSafe, readRequestBody, requireAdmin, sendJson, sendJsonPublic, setSecurityHeaders, validateSiteContent, withFileLock } = ctx;

  return async function handle(req, res, pathname, urlObj) {

  if (req.method === 'GET' && pathname === '/api/content') {
    const st = await fsp.stat(CONTENT_FILE).catch(() => null);
    const ver = st ? `${st.size}-${Math.floor(st.mtimeMs)}` : '0';
    const etag = `W/"${ver}"`;
    if (req.headers['if-none-match'] === etag) {
      setSecurityHeaders(res, true);
      res.writeHead(304, { ETag: etag, 'Cache-Control': 'public, max-age=30', 'X-Content-Version': ver });
      return res.end();
    }
    const content = await readJsonSafe(CONTENT_FILE, {});
    return sendJsonPublic(req, res, 200, content, { ETag: etag, 'X-Content-Version': ver }, 'public, max-age=30');
  }

  if (req.method === 'GET' && pathname === '/api/admin/content') {
    if (!requireAdmin(req, res, false)) return;
    const st = await fsp.stat(CONTENT_FILE).catch(() => null);
    return sendJson(res, 200, { version: st ? `${st.size}-${Math.floor(st.mtimeMs)}` : '0', persistent: PERSISTENT_DATA, envManagedAuth: Boolean(ENV_ADMIN_AUTH) });
  }

  // One-shot JSON backup of everything that matters - the safety net while no disk is attached.
  if (req.method === 'GET' && pathname === '/api/admin/backup') {
    if (!requireAdmin(req, res, false)) return;
    const [content, inquiries, applications, jobs, st] = await Promise.all([
      readJsonSafe(CONTENT_FILE, null),
      readJsonSafe(INQUIRIES_FILE, []),
      readJsonSafe(APPLICATIONS_FILE, []),
      readJsonSafe(CAREERS_FILE, []),
      fsp.stat(CONTENT_FILE).catch(() => null)
    ]);
    res.setHeader('Content-Disposition', `attachment; filename="life-building-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    return sendJson(res, 200, {
      exportedAt: new Date().toISOString(),
      contentVersion: st ? `${st.size}-${Math.floor(st.mtimeMs)}` : '0',
      persistent: PERSISTENT_DATA,
      content, inquiries, applications, jobs
    });
  }

  // 2. Public: Submit inquiry + Secure File Attachments + Google Drive Sync + Direct Email
  // ---- Careers portal ----

  if (req.method === 'PUT' && pathname === '/api/admin/content') {
    if (!requireAdmin(req, res, true)) return;
    const body = await readRequestBody(req, MAX_ADMIN_JSON_BYTES);
    // Optimistic concurrency: the tab must save on top of the version it loaded.
    const baseVersion = String(body.__baseVersion || '');
    delete body.__baseVersion;
    const st = await fsp.stat(CONTENT_FILE).catch(() => null);
    const curVer = st ? `${st.size}-${Math.floor(st.mtimeMs)}` : '0';
    if (baseVersion && baseVersion !== curVer) {
      return sendJson(res, 409, { error: 'المحتوى اتعدّل من مكان تاني من بعد ما فتحت الصفحة. اعمل تحديث للصفحة وعدّل من جديد.' });
    }
    const validationErr = validateSiteContent(body);
    if (validationErr) return sendJson(res, 400, { error: validationErr });

    await withFileLock(CONTENT_FILE, async () => {
      try {
        const current = await readJsonSafe(CONTENT_FILE, null);
        if (current) {
          await atomicWriteJson(path.join(BACKUP_DIR, 'site-content-latest.bak.json'), current);
        }
      } catch {}
      await atomicWriteJson(CONTENT_FILE, body);
    });
    const st2 = await fsp.stat(CONTENT_FILE).catch(() => null);
    return sendJson(res, 200, { ok: true, savedAt: new Date().toISOString(), version: st2 ? `${st2.size}-${Math.floor(st2.mtimeMs)}` : '0' });
  }

  // 8. Restore last backup
  if (req.method === 'POST' && pathname === '/api/admin/restore-backup') {
    if (!requireAdmin(req, res, true)) return;
    const backup = await readJsonSafe(path.join(BACKUP_DIR, 'site-content-latest.bak.json'), null);
    if (!backup) return sendJson(res, 404, { error: 'No automatic backup found.' });
    await atomicWriteJson(CONTENT_FILE, backup);
    return sendJson(res, 200, { ok: true, content: backup });
  }

  // 9. Mail & Google Drive Configuration

    return false;
  };
};
