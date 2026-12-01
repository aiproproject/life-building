'use strict';

// Auth routes - extracted from server.js handleApi with routes and
// behaviour unchanged (v25.10.0, external review item 24). Shared helpers/state arrive via ctx.
const crypto = require('node:crypto');

module.exports = function register(ctx) {
  const { ADMIN_SECTIONS, AUTH_FILE, DEFAULT_ROLES, ENV_ADMIN_AUTH, MAIL_CONFIG_FILE, SESSION_COOKIE, SESSION_TTL_MS, USERS_FILE, adminContext, atomicWriteJson, cleanText, dispatchDirectEmail, getActiveSession, getClientIp, hashPassword, loginAttempts, loginGlobal, persistRevokedSessions, readJsonSafe, readRequestBody, recoveryCodes, recoveryRate, requireAdmin, revokedSessions, safeEqualStr, sendJson, sessions, setSecurityHeaders, signStatelessSession, verifyPassword } = ctx;
  const SHARED = ctx.apiShared;

  return async function handle(req, res, pathname, urlObj) {

  if (pathname === '/api/admin/users' || pathname.startsWith('/api/admin/users/') || pathname === '/api/admin/roles' || pathname === '/api/admin/users-export' || pathname === '/api/admin/users-import' || pathname === '/api/admin/me/password') {
    const sess = requireAdmin(req, res, req.method !== 'GET');
    if (!sess) return;
    const saveUsers = () => atomicWriteJson(USERS_FILE, SHARED.adminUsers);
    const genPw = () => crypto.randomBytes(9).toString('base64url');
    const mkHash = (pw) => hashPassword(pw); // async
    if (pathname === '/api/admin/me/password' && req.method === 'POST') {
      const b = await readRequestBody(req, 4096);
      const u = SHARED.adminUsers.users.find((x) => x.username === sess.username);
      if (!u) return sendJson(res, 400, { error: 'Owner changes the password from the security tab.' });
      if (!(await verifyPassword(String(b.currentPassword || ''), u.salt, u.hash))) return sendJson(res, 401, { error: 'Current password is wrong.' });
      const np = String(b.newPassword || '');
      if (np.length < 8) return sendJson(res, 400, { error: 'Password must be at least 8 characters.' });
      Object.assign(u, await mkHash(np)); await saveUsers();
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === '/api/admin/users' && req.method === 'GET') {
      return sendJson(res, 200, { users: SHARED.adminUsers.users.map((u) => ({ id: u.id, username: u.username, roleId: u.roleId, disabled: Boolean(u.disabled) })), roles: SHARED.adminUsers.roles, sections: ADMIN_SECTIONS });
    }
    if (pathname === '/api/admin/users' && req.method === 'POST') {
      const b = await readRequestBody(req, 4096);
      const username = String(b.username || '').trim();
      if (!/^[A-Za-z0-9_.-]{3,40}$/.test(username)) return sendJson(res, 400, { error: 'Username: 3-40 letters, digits, dot, dash or underscore.' });
      if ((SHARED.cachedAuthSnapshot && SHARED.cachedAuthSnapshot.username === username) || SHARED.adminUsers.users.some((x) => x.username === username)) return sendJson(res, 409, { error: 'Username already exists.' });
      if (!SHARED.adminUsers.roles.some((r) => r.id === b.roleId)) return sendJson(res, 400, { error: 'Pick a role.' });
      const given = String(b.password || '');
      const pw = given.length >= 8 ? given : genPw();
      const u = { id: crypto.randomBytes(6).toString('hex'), username, roleId: b.roleId, disabled: false, ...(await mkHash(pw)) };
      SHARED.adminUsers.users.push(u); await saveUsers();
      return sendJson(res, 200, { ok: true, id: u.id, tempPassword: given.length >= 8 ? undefined : pw });
    }
    const um = pathname.match(/^\/api\/admin\/users\/([a-f0-9]{12})$/);
    if (um && req.method === 'PATCH') {
      const u = SHARED.adminUsers.users.find((x) => x.id === um[1]);
      if (!u) return sendJson(res, 404, { error: 'Not found' });
      const b = await readRequestBody(req, 4096);
      if (typeof b.disabled === 'boolean') u.disabled = b.disabled;
      if (b.roleId && SHARED.adminUsers.roles.some((r) => r.id === b.roleId)) u.roleId = b.roleId;
      let temp;
      if (b.resetPassword) { temp = genPw(); Object.assign(u, await mkHash(temp)); }
      else if (String(b.password || '').length >= 8) Object.assign(u, await mkHash(String(b.password)));
      await saveUsers();
      return sendJson(res, 200, { ok: true, tempPassword: temp });
    }
    if (um && req.method === 'DELETE') {
      SHARED.adminUsers.users = SHARED.adminUsers.users.filter((x) => x.id !== um[1]); await saveUsers();
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === '/api/admin/roles' && req.method === 'PUT') {
      const b = await readRequestBody(req, 16 * 1024);
      const roles = (Array.isArray(b.roles) ? b.roles : []).slice(0, 20).map((r) => ({
        id: String(r.id || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 30) || crypto.randomBytes(4).toString('hex'),
        name: cleanText(String(r.name || ''), 60) || 'Role',
        perms: Object.fromEntries(ADMIN_SECTIONS.map((k) => [k, ['none', 'view', 'edit'].includes(r.perms && r.perms[k]) ? r.perms[k] : 'none']))
      }));
      if (!roles.length) return sendJson(res, 400, { error: 'At least one role.' });
      SHARED.adminUsers.roles = roles;
      SHARED.adminUsers.users.forEach((u) => { if (!roles.some((r) => r.id === u.roleId)) u.disabled = true; });
      await saveUsers();
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === '/api/admin/users-export' && req.method === 'GET') return sendJson(res, 200, SHARED.adminUsers);
    if (pathname === '/api/admin/users-import' && req.method === 'POST') {
      const b = await readRequestBody(req, 256 * 1024);
      if (!Array.isArray(b.users)) return sendJson(res, 400, { error: 'Bad file' });
      SHARED.adminUsers = { users: b.users.filter((u) => u && u.username && u.salt && u.hash).slice(0, 100), roles: Array.isArray(b.roles) && b.roles.length ? b.roles : DEFAULT_ROLES };
      await saveUsers();
      return sendJson(res, 200, { ok: true, users: SHARED.adminUsers.users.length });
    }
    return sendJson(res, 404, { error: 'Not found' });
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    const session = getActiveSession(req);
    if (!session) return sendJson(res, 200, { authenticated: false });
    return sendJson(res, 200, {
      authenticated: true,
      username: session.username,
      csrfToken: session.csrfToken,
      owner: Boolean((adminContext(session) || {}).owner),
      perms: (adminContext(session) || {}).perms || {},
      role: (adminContext(session) || {}).role || ''
    });
  }

  // 4. Auth: Login
  if (req.method === 'POST' && pathname === '/api/auth/login') {
    const ip = getClientIp(req);
    const now = Date.now();
    const body = await readRequestBody(req, 16 * 1024);
    const username = cleanText(body.username, 80);
    const password = String(body.password ?? '');
    // lockout is per IP + username with a progressive delay (never a global account lock)
    const lkey = ip + '|' + username.toLowerCase();
    const record = loginAttempts.get(lkey);
    if (record && now < record.lockedUntil) {
      const waitSec = Math.ceil((record.lockedUntil - now) / 1000);
      res.setHeader('Retry-After', String(waitSec));
      return sendJson(res, 429, { error: `Too many attempts. Try again in ${waitSec}s. / محاولات كتير، جرّب بعد ${waitSec} ثانية.` });
    }
    loginGlobal.n = (now - loginGlobal.t > 60000 ? 0 : loginGlobal.n); loginGlobal.t = now - loginGlobal.t > 60000 ? now : loginGlobal.t;
    if (loginGlobal.n > 20) await new Promise((r) => setTimeout(r, 1200));

    const auth = await readJsonSafe(AUTH_FILE, null);
    const loginAuth = auth && ENV_ADMIN_AUTH ? { ...auth, salt: ENV_ADMIN_AUTH.salt, hash: ENV_ADMIN_AUTH.hash } : auth;
    let loginName = null;
    if (loginAuth && safeEqualStr(username, loginAuth.username) && (await verifyPassword(password, loginAuth.salt, loginAuth.hash))) loginName = loginAuth.username;
    else { const u = SHARED.adminUsers.users.find((x) => safeEqualStr(x.username, username)); if (u && !u.disabled && (await verifyPassword(password, u.salt, u.hash))) loginName = u.username; }

    if (!loginName) {
      loginGlobal.n += 1;
      const rec = record && now < record.resetAt ? record : { count: 0, resetAt: now + 15 * 60 * 1000, lockedUntil: 0 };
      rec.count += 1;
      if (rec.count >= 5) rec.lockedUntil = now + Math.min(15 * 60 * 1000, 30000 * 2 ** (rec.count - 5));
      loginAttempts.set(lkey, rec);
      return sendJson(res, 401, { error: 'Invalid username or password / اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    loginAttempts.delete(lkey);
    SHARED.cachedAuthSnapshot = auth;
    const csrfToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = now + SESSION_TTL_MS;
    const sid = signStatelessSession(loginName, csrfToken, expiresAt);
    sessions.set(sid, {
      username: loginName,
      csrfToken,
      expiresAt
    });

    const isSecure = req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
    const cookieParts = [
      `${SESSION_COOKIE}=${sid}`,
      'HttpOnly',
      'SameSite=Lax',
      'Path=/',
      `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
    ];
    if (isSecure) cookieParts.push('Secure');

    setSecurityHeaders(res, true);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': cookieParts.join('; ')
    });
    return res.end(JSON.stringify({ ok: true, username: loginName, csrfToken }));
  }

  // 5. Auth: Logout
  if (req.method === 'POST' && pathname === '/api/auth/logout') {
    const session = getActiveSession(req);
    if (session) {
      sessions.delete(session.sid);
      revokedSessions.set(session.sid, session.expiresAt || Date.now() + SESSION_TTL_MS);
      persistRevokedSessions();
    }
    const isSecure = req.headers['x-forwarded-proto'] === 'https' || process.env.NODE_ENV === 'production';
    const clearCookie = [`${SESSION_COOKIE}=`, 'HttpOnly', 'SameSite=Lax', 'Path=/', 'Max-Age=0'];
    if (isSecure) clearCookie.push('Secure');
    setSecurityHeaders(res, true);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': clearCookie.join('; ')
    });
    return res.end(JSON.stringify({ ok: true }));
  }

  // 5b. Public (Rate-Limited): Request 6-digit recovery code sent to company email
  if (req.method === 'POST' && pathname === '/api/auth/request-recovery') {
    const ip = getClientIp(req);
    const now = Date.now();
    const recRate = recoveryRate.get(ip);
    SHARED.recoveryGlobal = SHARED.recoveryGlobal.filter((x) => now - x < 3600000);
    if (SHARED.recoveryGlobal.length >= 6) return sendJson(res, 200, { ok: true, generic: true });
    SHARED.recoveryGlobal.push(now);
    if (recRate && now < recRate.resetAt && recRate.count >= 4) {
      return sendJson(res, 429, { error: 'محاولات كثيرة. يرجى الانتظار 15 دقيقة.' });
    }
    recoveryRate.set(ip, {
      count: recRate && now < recRate.resetAt ? recRate.count + 1 : 1,
      resetAt: recRate && now < recRate.resetAt ? recRate.resetAt : now + 15 * 60 * 1000
    });

    const mailCfg = await readJsonSafe(MAIL_CONFIG_FILE, {});
    const auth = await readJsonSafe(AUTH_FILE, { username: 'admin' });
    if (!mailCfg.enabled || !mailCfg.receiverEmail) {
      return sendJson(res, 200, { ok: true, generic: true });
    }

    const code = String(crypto.randomInt(10000000, 100000000)); // 8 digits + per-code attempt counter + expiry
    recoveryCodes.set('active', { code, expiresAt: now + 15 * 60 * 1000, tries: 0 });

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;direction:rtl;text-align:right;padding:20px;background:#f8fafc;">
        <h2 style="color:#A61C20;">استرداد حساب لوحة تحكم لايف بيلدنج</h2>
        <p>اسم المستخدم الحالي: <strong dir="ltr">${auth.username || 'admin'}</strong></p>
        <p>رمز الاسترداد المؤقت (صالح لمدة 15 دقيقة):</p>
        <div style="font-size:28px;font-weight:900;letter-spacing:6px;padding:12px 20px;background:#182329;color:#fff;display:inline-block;border-radius:8px;" dir="ltr">${code}</div>
        <p style="color:#64748b;margin-top:16px;font-size:13px;">إذا لم تطلب هذا الرمز، تجاهل هذه الرسالة.</p>
      </div>`;

    try {
      await dispatchDirectEmail({
        name: 'Admin Recovery',
        phone: '-',
        email: mailCfg.receiverEmail,
        message: `Admin Username: ${auth.username || 'admin'} | Recovery Code: ${code}`,
        type: 'recovery',
        customSubject: 'رمز استرداد لوحة تحكم لايف بيلدنج',
        customHtml: htmlBody
      });
      const masked = mailCfg.receiverEmail.replace(/^(.{2})(.*)(@.*)$/, (_, a, b, c) => `${a}${'*'.repeat(Math.min(6, b.length))}${c}`);
      return sendJson(res, 200, { ok: true, generic: true });
    } catch (err) {
      return sendJson(res, 500, { error: 'تعذّر إرسال رمز البريد. استخدم «رمز الاسترداد الشخصي».' });
    }
  }

  // 5c. Public (Rate-Limited): Reset Username & Password using Email Code OR Recovery Key
  if (req.method === 'POST' && pathname === '/api/auth/reset-credentials') {
    const ip = getClientIp(req);
    const now = Date.now();
    const recRate = recoveryRate.get(ip);
    if (recRate && now < recRate.resetAt && recRate.count >= 6) {
      return sendJson(res, 429, { error: 'محاولات كثيرة. يرجى الانتظار 15 دقيقة.' });
    }
    recoveryRate.set(ip, {
      count: recRate && now < recRate.resetAt ? recRate.count + 1 : 1,
      resetAt: recRate && now < recRate.resetAt ? recRate.resetAt : now + 15 * 60 * 1000
    });

    const body = await readRequestBody(req, 16 * 1024);
    const token = String(body.recoveryToken || '').trim();
    const newUsername = cleanText(body.newUsername, 60);
    const newPassword = String(body.newPassword || '');

    if (!token || !newUsername || newPassword.length < 8) {
      return sendJson(res, 400, { error: 'يرجى إدخال رمز الاسترداد واسم المستخدم وكلمة مرور (8 أحرف على الأقل).' });
    }

    const auth = await readJsonSafe(AUTH_FILE, {});
    const activeEmailCode = recoveryCodes.get('active');
    const matchesEmailCode = !!(activeEmailCode && now < activeEmailCode.expiresAt && safeEqualStr(token, activeEmailCode.code));
    if (activeEmailCode && now < activeEmailCode.expiresAt && !matchesEmailCode && !auth.recoveryHash && !process.env.ADMIN_RECOVERY_KEY) {
      activeEmailCode.tries = (activeEmailCode.tries || 0) + 1;
      if (activeEmailCode.tries >= 5) recoveryCodes.delete('active'); // brute-forcing the code kills it
    }
    const matchesPersonalKey = !!(auth.recoverySalt && auth.recoveryHash && (await verifyPassword(token, auth.recoverySalt, auth.recoveryHash)));
    const envRecoveryKey = process.env.ADMIN_RECOVERY_KEY ? String(process.env.ADMIN_RECOVERY_KEY) : '';
    const matchesEnvKey = !!(envRecoveryKey && safeEqualStr(token, envRecoveryKey));

    if (!matchesEmailCode && !matchesPersonalKey && !matchesEnvKey) {
      return sendJson(res, 401, { error: 'رمز الاسترداد غير صحيح أو منتهي الصلاحية.' });
    }

    const { salt, hash } = await hashPassword(newPassword);
    SHARED.authVersion += 1; // every session token minted before this reset dies instantly, even a stolen one
    await atomicWriteJson(AUTH_FILE, {
      ...auth,
      username: newUsername,
      salt,
      hash,
      authVer: SHARED.authVersion,
      updatedAt: new Date().toISOString()
    });
    recoveryCodes.delete('active');
    for (const [sid, sess] of sessions.entries()) {
      revokedSessions.set(sid, sess.expiresAt || Date.now() + SESSION_TTL_MS);
    }
    sessions.clear();
    loginAttempts.clear();
    persistRevokedSessions();

    return sendJson(res, 200, { ok: true, username: newUsername });
  }

  // --- Admin Protected Endpoints ---

  // 6. Secure Admin-Only Attachment Download

  if (req.method === 'POST' && pathname === '/api/admin/change-password') {
    const session = requireAdmin(req, res, true);
    if (!session) return;

    const body = await readRequestBody(req, 16 * 1024);
    const currentPassword = String(body.currentPassword || '');
    const newUsername = cleanText(body.newUsername, 60) || session.username;
    const newPassword = String(body.newPassword || '');
    const newRecoveryKey = String(body.recoveryKey || '').trim();

    if (newPassword && newPassword.length < 8) {
      return sendJson(res, 400, { error: 'كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.' });
    }
    if (newRecoveryKey && newRecoveryKey.length < 6) {
      return sendJson(res, 400, { error: 'رمز الاسترداد الشخصي يجب أن يكون 6 أحرف على الأقل.' });
    }

    const auth = await readJsonSafe(AUTH_FILE, null);
    const checkAuth = auth && ENV_ADMIN_AUTH ? { ...auth, salt: ENV_ADMIN_AUTH.salt, hash: ENV_ADMIN_AUTH.hash } : auth;
    if (!checkAuth || !(await verifyPassword(currentPassword, checkAuth.salt, checkAuth.hash))) {
      return sendJson(res, 401, { error: 'كلمة المرور الحالية غير صحيحة.' });
    }

    const updatedAuth = {
      ...auth,
      username: newUsername,
      updatedAt: new Date().toISOString()
    };

    if (newPassword) {
      const { salt, hash } = await hashPassword(newPassword);
      updatedAuth.salt = salt;
      updatedAuth.hash = hash;
    }

    if (newRecoveryKey) {
      const rec = await hashPassword(newRecoveryKey);
      updatedAuth.recoverySalt = rec.salt;
      updatedAuth.recoveryHash = rec.hash;
    }

    SHARED.authVersion += 1;
    updatedAuth.authVer = SHARED.authVersion;
    await atomicWriteJson(AUTH_FILE, updatedAuth);
    SHARED.cachedAuthSnapshot = updatedAuth;

    const currentSessionData = sessions.get(session.sid);
    for (const [sid, sess] of sessions.entries()) {
      if (sid !== session.sid) revokedSessions.set(sid, sess.expiresAt || Date.now() + SESSION_TTL_MS);
    }
    sessions.clear();
    persistRevokedSessions();
    if (currentSessionData) {
      currentSessionData.username = newUsername;
      sessions.set(session.sid, currentSessionData);
    }

    return sendJson(res, 200, { ok: true, username: newUsername, hasRecoveryKey: !!(updatedAuth.recoveryHash) });
  }

    return false;
  };
};
