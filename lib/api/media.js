'use strict';

// Media routes - extracted from server.js handleApi with routes and
// behaviour unchanged (v25.10.0, external review item 24). Shared helpers/state arrive via ctx.
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

module.exports = function register(ctx) {
  const { ATTACHMENTS_DIR, MAX_ADMIN_JSON_BYTES, MAX_IMAGE_BYTES, MIME_TYPES, REPO_UPLOADS_DIR, ROOT_DIR, UPLOADS_DIR, detectImageExtension, listMediaFiles, readRequestBody, requireAdmin, sendJson, setSecurityHeaders } = ctx;

  return async function handle(req, res, pathname, urlObj) {

  if (req.method === 'GET' && pathname.startsWith('/api/admin/attachments/')) {
    if (!requireAdmin(req, res, false)) return;
    const requested = path.basename(decodeURIComponent(pathname.slice('/api/admin/attachments/'.length)));
    if (!/^att_\d+_[a-f0-9]+\.[a-z0-9]+$/i.test(requested)) {
      return sendJson(res, 400, { error: 'Invalid attachment identifier.' });
    }
    const fullPath = path.join(ATTACHMENTS_DIR, requested);
    if (!fs.existsSync(fullPath)) {
      return sendJson(res, 404, { error: 'Attachment file not found.' });
    }

    const ext = path.extname(requested).toLowerCase();
    const isInline = urlObj.searchParams.get('inline') === '1';
    setSecurityHeaders(res, true);
    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Disposition': `${isInline ? 'inline' : 'attachment'}; filename="${requested}"`,
      'Cache-Control': 'private, no-store'
    };
    if (isInline) {
      headers['X-Frame-Options'] = 'SAMEORIGIN';
    }
    res.writeHead(200, headers);
    return fs.createReadStream(fullPath).pipe(res);
  }

  // 7. Save full site content

  if (req.method === 'POST' && pathname === '/api/admin/upload') {
    if (!requireAdmin(req, res, true)) return;
    const body = await readRequestBody(req, MAX_ADMIN_JSON_BYTES);
    const dataUrl = String(body.dataUrl || '');
    const match = dataUrl.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return sendJson(res, 400, { error: 'Unsupported format. Please upload JPG, PNG, WebP, or ICO.' });
    }

    const buffer = Buffer.from(match[1], 'base64');
    if (buffer.length > MAX_IMAGE_BYTES) {
      return sendJson(res, 400, { error: 'Image size exceeds 8MB limit.' });
    }

    const ext = detectImageExtension(buffer);
    if (!ext) {
      return sendJson(res, 400, { error: 'Security magic-byte check failed (only real JPG, PNG, WebP, ICO allowed).' });
    }

    const filename = `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
    const targetPath = path.join(UPLOADS_DIR, filename);
    await fsp.writeFile(targetPath, buffer);

    return sendJson(res, 201, {
      ok: true,
      url: `assets/images/uploads/${filename}`,
      name: filename,
      size: buffer.length
    });
  }

  // 11. Media Library
  if (req.method === 'GET' && pathname === '/api/admin/media') {
    if (!requireAdmin(req, res, false)) return;
    const files = await listMediaFiles();
    return sendJson(res, 200, { files });
  }

  if (req.method === 'DELETE' && pathname === '/api/admin/media') {
    if (!requireAdmin(req, res, true)) return;
    const body = await readRequestBody(req, 16 * 1024);
    const relUrl = String(body.url || '');
    const allowedDirs = ['assets/images/uploads/', 'assets/images/real/', 'assets/images/'];
    const matchedDir = allowedDirs.find((d) => relUrl.startsWith(d));
    if (!matchedDir) {
      return sendJson(res, 400, { error: 'مسار الملف غير مسموح بحذفه.' });
    }
    const baseName = path.basename(relUrl);
    let fullPath = path.resolve(ROOT_DIR, matchedDir, baseName);
    if (matchedDir === 'assets/images/uploads/' && UPLOADS_DIR !== REPO_UPLOADS_DIR) {
      const diskPath = path.join(UPLOADS_DIR, baseName);
      if (fs.existsSync(diskPath)) fullPath = diskPath;
    }
    if (!fullPath.startsWith(path.join(ROOT_DIR, 'assets', 'images')) && !fullPath.startsWith(UPLOADS_DIR)) {
      return sendJson(res, 403, { error: 'Forbidden path.' });
    }
    if (fs.existsSync(fullPath)) {
      await fsp.unlink(fullPath);
    }
    return sendJson(res, 200, { ok: true });
  }

  // 12. Inquiries management
  // ---- Admin: manage job openings (portal content) ----

    return false;
  };
};
