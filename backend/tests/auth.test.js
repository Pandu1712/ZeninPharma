import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import cookieParser from 'cookie-parser';
import http from 'node:http';
import { ROLES, hasPermission } from '../src/constants/roles.js';
import { hashPassword, sanitizeUser, signJwt, verifyJwt, verifyPassword } from '../src/utils/authTokens.js';
import { createRequireAuth, requireRoles, requirePermissions } from '../src/middleware/authMiddleware.js';
import { requireCsrf } from '../src/middleware/csrfMiddleware.js';
import { errorHandler, notFoundHandler } from '../src/middleware/errorMiddleware.js';
import { createAuthService } from '../src/services/authService.js';
import { createUserService } from '../src/services/userService.js';
import { createAuthController } from '../src/controllers/authController.js';
import { createUserController } from '../src/controllers/userController.js';
import { createAdminAuthController } from '../src/controllers/adminAuthController.js';
import {
  validateAdminCreateUser,
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
  validateStatusUpdate,
} from '../src/validators/authValidator.js';
import { createSuperAdmin } from '../src/cli/createSuperAdmin.js';

/**
 * Lightweight in-memory SQL mock for testing auth, sessions, addresses, and RBAC end-to-end.
 */
function createInMemoryDb() {
  const state = {
    users: [],
    sessions: [],
    addresses: [],
    nextUserId: 1,
    nextSessionId: 1,
    nextAddressId: 1,
  };

  async function dbQuery(sql, params = []) {
    const q = sql.trim().replace(/\s+/g, ' ');

    if (q.startsWith('SELECT id FROM users WHERE email = ?')) {
      return state.users.filter((u) => u.email === params[0]).map((u) => ({ id: u.id }));
    }
    if (q.startsWith('SELECT id FROM users WHERE role = ?')) {
      return state.users.filter((u) => u.role === params[0]).map((u) => ({ id: u.id }));
    }
    if (q.startsWith('SELECT * FROM users WHERE email = ?')) {
      return state.users.filter((u) => u.email === params[0]);
    }
    if (q.startsWith('SELECT * FROM users WHERE id = ?')) {
      return state.users.filter((u) => u.id === Number(params[0]));
    }
    if (q.startsWith('SELECT * FROM users ORDER BY')) {
      return [...state.users];
    }
    if (q.startsWith('SELECT role FROM users WHERE id = ?')) {
      return state.users.filter((u) => u.id === Number(params[0])).map((u) => ({ role: u.role }));
    }
    if (q.startsWith('SELECT id, is_active FROM users WHERE email = ?')) {
      return state.users
        .filter((u) => u.email === params[0])
        .map((u) => ({ id: u.id, is_active: u.is_active }));
    }
    if (q.startsWith('SELECT id, email_verified FROM users WHERE id = ?')) {
      return state.users
        .filter((u) => u.id === Number(params[0]))
        .map((u) => ({ id: u.id, email_verified: u.email_verified }));
    }
    if (q.startsWith('SELECT id, password_reset_expires_at FROM users WHERE password_reset_token_hash = ?')) {
      return state.users.filter((u) => u.password_reset_token_hash === params[0]);
    }
    if (q.startsWith('SELECT id, email_verification_expires_at FROM users WHERE email_verification_token_hash = ?')) {
      return state.users.filter((u) => u.email_verification_token_hash === params[0]);
    }
    if (q.startsWith('INSERT INTO users ( full_name, email, phone, password_hash, role, email_verified, email_verification_token_hash')) {
      const user = {
        id: state.nextUserId++,
        full_name: params[0],
        email: params[1],
        phone: params[2],
        password_hash: params[3],
        role: params[4],
        is_active: 1,
        email_verified: 0,
        email_verification_token_hash: params[5],
        email_verification_expires_at: params[6],
        password_reset_token_hash: null,
        password_reset_expires_at: null,
        last_login_at: null,
        created_at: new Date(),
      };
      state.users.push(user);
      return { insertId: user.id };
    }
    if (q.startsWith('INSERT INTO users (full_name, email, phone, password_hash, role, email_verified)')) {
      const user = {
        id: state.nextUserId++,
        full_name: params[0],
        email: params[1],
        phone: params[2],
        password_hash: params[3],
        role: params[4],
        is_active: 1,
        email_verified: 1,
        created_at: new Date(),
      };
      state.users.push(user);
      return { insertId: user.id };
    }
    if (q.startsWith('INSERT INTO users (full_name, email, password_hash, role, is_active, email_verified)')) {
      const user = {
        id: state.nextUserId++,
        full_name: params[0],
        email: params[1],
        phone: null,
        password_hash: params[2],
        role: params[3],
        is_active: 1,
        email_verified: 1,
        created_at: new Date(),
      };
      state.users.push(user);
      return { insertId: user.id };
    }
    if (q.startsWith('UPDATE users SET last_login_at =')) {
      const u = state.users.find((x) => x.id === Number(params[0]));
      if (u) u.last_login_at = new Date();
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET password_reset_token_hash =')) {
      const u = state.users.find((x) => x.id === Number(params[2]));
      if (u) {
        u.password_reset_token_hash = params[0];
        u.password_reset_expires_at = params[1];
      }
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET password_hash =')) {
      const u = state.users.find((x) => x.id === Number(params[1]));
      if (u) {
        u.password_hash = params[0];
        u.password_reset_token_hash = null;
        u.password_reset_expires_at = null;
      }
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET email_verified = 1')) {
      const u = state.users.find((x) => x.id === Number(params[0]));
      if (u) {
        u.email_verified = 1;
        u.email_verification_token_hash = null;
      }
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET is_active = ? WHERE id = ?')) {
      const u = state.users.find((x) => x.id === Number(params[1]));
      if (u) u.is_active = params[0];
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET is_active = 0 WHERE id = ?')) {
      const u = state.users.find((x) => x.id === Number(params[0]));
      if (u) u.is_active = 0;
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET role = ? WHERE id = ?')) {
      const u = state.users.find((x) => x.id === Number(params[1]));
      if (u) u.role = params[0];
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('UPDATE users SET full_name =') || q.startsWith('UPDATE users SET phone =')) {
      const id = Number(params[params.length - 1]);
      const u = state.users.find((x) => x.id === id);
      if (u && q.includes('full_name = ?')) u.full_name = params[0];
      if (u && q.includes('phone = ?')) u.phone = params[q.includes('full_name') ? 1 : 0];
      return { affectedRows: u ? 1 : 0 };
    }
    if (q.startsWith('INSERT INTO user_sessions')) {
      const s = {
        id: state.nextSessionId++,
        user_id: params[0],
        token_jti: params[1],
        user_agent: params[2],
        ip_address: params[3],
        is_revoked: 0,
        expires_at: params[4],
        created_at: new Date(),
      };
      state.sessions.push(s);
      return { insertId: s.id };
    }
    if (q.startsWith('UPDATE user_sessions SET is_revoked = 1 WHERE token_jti = ?')) {
      const s = state.sessions.find((x) => x.token_jti === params[0]);
      if (s) s.is_revoked = 1;
      return { affectedRows: s ? 1 : 0 };
    }
    if (q.startsWith('UPDATE user_sessions SET is_revoked = 1 WHERE user_id = ?')) {
      state.sessions.filter((x) => x.user_id === Number(params[0])).forEach((x) => (x.is_revoked = 1));
      return { affectedRows: 1 };
    }
    if (q.startsWith('SELECT id, user_agent AS userAgent')) {
      return state.sessions.filter((x) => x.user_id === Number(params[0]));
    }
    if (q.startsWith('INSERT INTO addresses')) {
      const addr = {
        id: state.nextAddressId++,
        user_id: params[0],
        label: params[1],
        recipientName: params[2],
        phone: params[3],
        line1: params[4],
        line2: params[5],
        city: params[6],
        state: params[7],
        pincode: params[8],
        country: params[9],
        isDefault: params[10],
      };
      state.addresses.push(addr);
      return { insertId: addr.id };
    }
    if (q.startsWith('UPDATE addresses SET is_default = 0')) {
      state.addresses.filter((a) => a.user_id === Number(params[0])).forEach((a) => (a.isDefault = 0));
      return { affectedRows: 1 };
    }
    if (q.startsWith('SELECT id, label, recipient_name AS recipientName')) {
      if (q.includes('WHERE user_id = ?')) {
        return state.addresses.filter((a) => a.user_id === Number(params[0]));
      }
      return state.addresses.filter((a) => a.id === Number(params[0]));
    }
    if (q.startsWith('DELETE FROM addresses WHERE id = ?')) {
      const idx = state.addresses.findIndex(
        (a) => a.id === Number(params[0]) && a.user_id === Number(params[1])
      );
      if (idx === -1) return { affectedRows: 0 };
      state.addresses.splice(idx, 1);
      return { affectedRows: 1 };
    }
    throw new Error(`Unhandled mock SQL: ${q}`);
  }

  async function loadSessionUser(userId, jti) {
    const s = state.sessions.find((x) => x.user_id === Number(userId) && x.token_jti === jti);
    const u = state.users.find((x) => x.id === Number(userId));
    if (!s || !u) return null;
    return { ...u, session_id: s.id, is_revoked: s.is_revoked, expires_at: s.expires_at };
  }

  return { state, dbQuery, loadSessionUser };
}

function buildTestApp(db) {
  const authSvc = createAuthService(db.dbQuery);
  const userSvc = createUserService(db.dbQuery);
  const authCtrl = createAuthController(authSvc, userSvc);
  const userCtrl = createUserController(userSvc);
  const adminCtrl = createAdminAuthController(authSvc, userSvc);
  const requireAuth = createRequireAuth(db.loadSessionUser);

  const testApp = express();
  testApp.use(express.json());
  testApp.use(cookieParser());
  testApp.use('/api', requireCsrf);

  testApp.post('/api/v1/auth/register', validateRegister, authCtrl.register);
  testApp.post('/api/v1/auth/login', validateLogin, authCtrl.login);
  testApp.post('/api/v1/auth/logout', requireAuth, authCtrl.logout);
  testApp.get('/api/v1/auth/me', requireAuth, authCtrl.me);
  testApp.post('/api/v1/auth/forgot-password', validateForgotPassword, authCtrl.forgotPassword);
  testApp.post('/api/v1/auth/reset-password', validateResetPassword, authCtrl.resetPassword);
  testApp.post('/api/v1/auth/verify-email', authCtrl.verifyEmail);

  testApp.patch('/api/v1/users/profile', requireAuth, userCtrl.updateProfile);
  testApp.patch('/api/v1/users/account/deactivate', requireAuth, userCtrl.deactivateAccount);
  testApp.get('/api/v1/users/addresses', requireAuth, userCtrl.listAddresses);
  testApp.post('/api/v1/users/addresses', requireAuth, userCtrl.createAddress);
  testApp.delete('/api/v1/users/addresses/:id', requireAuth, userCtrl.deleteAddress);

  testApp.post('/api/v1/admin/auth/login', validateLogin, adminCtrl.login);
  testApp.post(
    '/api/v1/admin/users',
    requireAuth,
    requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
    requirePermissions('users:manage_staff'),
    validateAdminCreateUser,
    adminCtrl.createUser
  );
  testApp.patch(
    '/api/v1/admin/users/:id/status',
    requireAuth,
    requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
    validateStatusUpdate,
    adminCtrl.updateUserStatus
  );

  testApp.use(notFoundHandler);
  testApp.use(errorHandler);
  return testApp;
}

function extractCookies(setCookieHeaders = []) {
  const jar = {};
  for (const header of setCookieHeaders) {
    const [pair] = header.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx > 0) {
      jar[pair.slice(0, eqIdx).trim()] = pair.slice(eqIdx + 1).trim();
    }
  }
  return jar;
}

function cookieHeaderFromJar(jar) {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

describe('Phase 04: Customer & Admin Authentication, RBAC & Security', () => {
  it('hashes passwords with bcrypt, signs JWTs, and sanitizes user output', async () => {
    const hash = await hashPassword('ZeninPass123');
    assert.notEqual(hash, 'ZeninPass123');
    assert.equal(await verifyPassword('ZeninPass123', hash), true);
    assert.equal(await verifyPassword('WrongPass123', hash), false);

    const token = signJwt({ userId: 7, role: ROLES.CUSTOMER, jti: 'jti-123' });
    const decoded = verifyJwt(token);
    assert.equal(decoded.sub, '7');
    assert.equal(decoded.role, ROLES.CUSTOMER);

    const safe = sanitizeUser({
      id: 7,
      full_name: 'Asha Rao',
      email: 'asha@example.com',
      password_hash: hash,
      role: ROLES.CUSTOMER,
      is_active: 1,
      email_verified: 0,
    });
    assert.equal(safe.password_hash, undefined);
    assert.equal(safe.email, 'asha@example.com');
  });

  it('prevents privilege escalation on public registration and supports full customer lifecycle', async () => {
    const db = createInMemoryDb();
    const server = http.createServer(buildTestApp(db));
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://127.0.0.1:${server.address().port}`;

    try {
      // 1. Public registration with role must be rejected
      const escalatedRes = await fetch(`${base}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Hacker',
          email: 'hacker@example.com',
          password: 'Password123',
          role: 'SUPER_ADMIN',
        }),
      });
      assert.equal(escalatedRes.status, 403);

      // 2. Valid customer registration
      const regRes = await fetch(`${base}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Priya Sharma',
          email: 'priya@example.com',
          password: 'Password123',
        }),
      });
      const regBody = await regRes.json();
      assert.equal(regRes.status, 201);
      assert.equal(regBody.data.user.role, ROLES.CUSTOMER);
      assert.equal(regBody.data.user.password_hash, undefined);

      const jar = extractCookies(regRes.headers.getSetCookie());
      assert.ok(jar.zenin_token);
      assert.ok(jar.zenin_csrf);

      // 3. Verify email
      const verifyRes = await fetch(`${base}/api/v1/auth/verify-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeaderFromJar(jar),
          'x-csrf-token': jar.zenin_csrf,
        },
        body: JSON.stringify({ token: regBody.data.verificationToken }),
      });
      assert.equal(verifyRes.status, 200);

      // 4. CSRF protection blocks state-changing request without x-csrf-token
      const csrfFail = await fetch(`${base}/api/v1/users/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeaderFromJar(jar),
        },
        body: JSON.stringify({ fullName: 'Priya S.' }),
      });
      assert.equal(csrfFail.status, 403);

      // 5. Profile update succeeds with valid x-csrf-token
      const profileRes = await fetch(`${base}/api/v1/users/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeaderFromJar(jar),
          'x-csrf-token': jar.zenin_csrf,
        },
        body: JSON.stringify({ fullName: 'Priya S.' }),
      });
      const profileBody = await profileRes.json();
      assert.equal(profileRes.status, 200);
      assert.equal(profileBody.data.user.fullName, 'Priya S.');

      // 6. Address management
      const addrRes = await fetch(`${base}/api/v1/users/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeaderFromJar(jar),
          'x-csrf-token': jar.zenin_csrf,
        },
        body: JSON.stringify({
          recipientName: 'Priya S.',
          phone: '9876543210',
          line1: '12 Jubilee Hills',
          city: 'Hyderabad',
          state: 'Telangana',
          pincode: '500033',
          isDefault: true,
        }),
      });
      assert.equal(addrRes.status, 201);

      // 7. Forgot + Reset password revokes existing sessions
      const forgotRes = await fetch(`${base}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'priya@example.com' }),
      });
      const forgotBody = await forgotRes.json();
      assert.equal(forgotRes.status, 200);
      assert.ok(forgotBody.data.resetToken);

      const resetRes = await fetch(`${base}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: forgotBody.data.resetToken,
          newPassword: 'NewPassword456',
        }),
      });
      assert.equal(resetRes.status, 200);

      // Old session should now be revoked
      const meAfterReset = await fetch(`${base}/api/v1/auth/me`, {
        headers: { Cookie: cookieHeaderFromJar(jar) },
      });
      assert.equal(meAfterReset.status, 401);

      // Customer cannot log into admin endpoint
      const customerAdminLogin = await fetch(`${base}/api/v1/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'priya@example.com', password: 'NewPassword456' }),
      });
      assert.equal(customerAdminLogin.status, 403);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('supports Super Admin CLI creation, admin login, and role-based access control', async () => {
    const db = createInMemoryDb();

    // Create first SUPER_ADMIN via CLI helper
    const superAdmin = await createSuperAdmin({
      fullName: 'Zenin Super Admin',
      email: 'super@zeninpharma.com',
      password: 'SuperPassword123',
      dbQuery: db.dbQuery,
    });
    assert.equal(superAdmin.role, ROLES.SUPER_ADMIN);

    // Second SUPER_ADMIN via CLI must fail
    await assert.rejects(() =>
      createSuperAdmin({
        fullName: 'Second Super',
        email: 'second@zeninpharma.com',
        password: 'SuperPassword123',
        dbQuery: db.dbQuery,
      })
    );

    assert.equal(hasPermission(ROLES.PRODUCT_MANAGER, 'products:manage'), true);
    assert.equal(hasPermission(ROLES.CUSTOMER_SUPPORT, 'users:manage_staff'), false);

    const server = http.createServer(buildTestApp(db));
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://127.0.0.1:${server.address().port}`;

    try {
      // Admin login
      const loginRes = await fetch(`${base}/api/v1/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'super@zeninpharma.com',
          password: 'SuperPassword123',
        }),
      });
      assert.equal(loginRes.status, 200);
      const jar = extractCookies(loginRes.headers.getSetCookie());

      // Create an ADMIN user as SUPER_ADMIN
      const createAdminRes = await fetch(`${base}/api/v1/admin/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: cookieHeaderFromJar(jar),
          'x-csrf-token': jar.zenin_csrf,
        },
        body: JSON.stringify({
          fullName: 'Ops Admin',
          email: 'ops@zeninpharma.com',
          password: 'OpsPassword123',
          role: ROLES.ADMIN,
        }),
      });
      const createdAdmin = await createAdminRes.json();
      assert.equal(createAdminRes.status, 201);
      assert.equal(createdAdmin.data.user.role, ROLES.ADMIN);

      // Deactivate the created ADMIN user
      const deactivateRes = await fetch(
        `${base}/api/v1/admin/users/${createdAdmin.data.user.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookieHeaderFromJar(jar),
            'x-csrf-token': jar.zenin_csrf,
          },
          body: JSON.stringify({ isActive: false }),
        }
      );
      const deactivated = await deactivateRes.json();
      assert.equal(deactivateRes.status, 200);
      assert.equal(deactivated.data.user.isActive, false);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
