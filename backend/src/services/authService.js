import { query } from '../config/db.js';
import env from '../config/env.js';
import { ROLES, STAFF_ROLES } from '../constants/roles.js';
import { AppError } from '../middleware/errorMiddleware.js';
import {
  generateRandomToken,
  hashPassword,
  hashToken,
  sanitizeUser,
  signJwt,
  verifyPassword,
} from '../utils/authTokens.js';

export function createAuthService(dbQuery = query) {
  async function createSession(user, meta = {}) {
    const jti = generateRandomToken(16);
    const expiresAt = new Date(Date.now() + env.cookie.maxAgeMs);

    await dbQuery(
      `INSERT INTO user_sessions (user_id, token_jti, user_agent, ip_address, expires_at)
       VALUES (?, ?, ?, ?, ?)`,
      [
        user.id,
        jti,
        meta.userAgent ? String(meta.userAgent).slice(0, 250) : null,
        meta.ipAddress ? String(meta.ipAddress).slice(0, 60) : null,
        expiresAt,
      ]
    );

    const token = signJwt({ userId: user.id, role: user.role, jti });
    return { token, jti, expiresAt };
  }

  return {
    async registerCustomer({ fullName, email, phone, password }, meta = {}) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const existing = await dbQuery('SELECT id FROM users WHERE email = ? LIMIT 1', [
        normalizedEmail,
      ]);
      if (existing.length > 0) {
        throw new AppError('An account with this email already exists', 409);
      }

      const passwordHash = await hashPassword(password);
      const verificationToken = generateRandomToken(24);
      const verificationHash = hashToken(verificationToken);
      const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

      const result = await dbQuery(
        `INSERT INTO users (
          full_name, email, phone, password_hash, role,
          email_verified, email_verification_token_hash, email_verification_expires_at
        ) VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
        [
          String(fullName).trim(),
          normalizedEmail,
          phone ? String(phone).trim() : null,
          passwordHash,
          ROLES.CUSTOMER,
          verificationHash,
          verificationExpires,
        ]
      );

      const rows = await dbQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [result.insertId]);
      const user = rows[0];
      const session = await createSession(user, meta);

      return {
        user: sanitizeUser(user),
        token: session.token,
        ...(env.nodeEnv !== 'production' && { verificationToken }),
      };
    },

    async loginUser({ email, password, requireStaff = false }, meta = {}) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const rows = await dbQuery('SELECT * FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
      const user = rows[0];

      if (!user) {
        throw new AppError('Invalid email or password', 401);
      }

      const validPassword = await verifyPassword(password, user.password_hash);
      if (!validPassword) {
        throw new AppError('Invalid email or password', 401);
      }

      if (!user.is_active) {
        throw new AppError('This account has been deactivated', 403);
      }

      if (requireStaff && !STAFF_ROLES.includes(user.role)) {
        throw new AppError('Access denied: staff privileges required', 403);
      }

      await dbQuery('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
      const session = await createSession(user, meta);

      return {
        user: sanitizeUser(user),
        token: session.token,
      };
    },

    async logoutSession(jti) {
      if (!jti) return;
      await dbQuery('UPDATE user_sessions SET is_revoked = 1 WHERE token_jti = ?', [jti]);
    },

    async listSessions(userId) {
      return dbQuery(
        `SELECT id, user_agent AS userAgent, ip_address AS ipAddress,
                is_revoked AS isRevoked, expires_at AS expiresAt, created_at AS createdAt
         FROM user_sessions
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
      );
    },

    async revokeSession(userId, sessionId) {
      const result = await dbQuery(
        'UPDATE user_sessions SET is_revoked = 1 WHERE id = ? AND user_id = ?',
        [sessionId, userId]
      );
      if (result.affectedRows === 0) {
        throw new AppError('Session not found', 404);
      }
    },

    async requestPasswordReset(email) {
      const normalizedEmail = String(email).trim().toLowerCase();
      const rows = await dbQuery('SELECT id, is_active FROM users WHERE email = ? LIMIT 1', [
        normalizedEmail,
      ]);

      if (rows.length === 0 || !rows[0].is_active) {
        return { sent: true };
      }

      const resetToken = generateRandomToken(24);
      const resetHash = hashToken(resetToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

      await dbQuery(
        `UPDATE users
         SET password_reset_token_hash = ?, password_reset_expires_at = ?
         WHERE id = ?`,
        [resetHash, expiresAt, rows[0].id]
      );

      return {
        sent: true,
        ...(env.nodeEnv !== 'production' && { resetToken }),
      };
    },

    async resetPassword({ token, newPassword }) {
      const tokenHash = hashToken(token);
      const rows = await dbQuery(
        `SELECT id, password_reset_expires_at
         FROM users
         WHERE password_reset_token_hash = ?
         LIMIT 1`,
        [tokenHash]
      );

      if (rows.length === 0) {
        throw new AppError('Invalid or expired password reset token', 400);
      }

      const user = rows[0];
      if (!user.password_reset_expires_at || new Date(user.password_reset_expires_at) <= new Date()) {
        throw new AppError('Password reset token has expired', 400);
      }

      const newHash = await hashPassword(newPassword);
      await dbQuery(
        `UPDATE users
         SET password_hash = ?, password_reset_token_hash = NULL, password_reset_expires_at = NULL
         WHERE id = ?`,
        [newHash, user.id]
      );
      await dbQuery('UPDATE user_sessions SET is_revoked = 1 WHERE user_id = ?', [user.id]);
    },

    async verifyEmail(token) {
      const tokenHash = hashToken(token);
      const rows = await dbQuery(
        `SELECT id, email_verification_expires_at
         FROM users
         WHERE email_verification_token_hash = ?
         LIMIT 1`,
        [tokenHash]
      );

      if (rows.length === 0) {
        throw new AppError('Invalid email verification token', 400);
      }

      const user = rows[0];
      if (
        !user.email_verification_expires_at ||
        new Date(user.email_verification_expires_at) <= new Date()
      ) {
        throw new AppError('Email verification token has expired', 400);
      }

      await dbQuery(
        `UPDATE users
         SET email_verified = 1,
             email_verification_token_hash = NULL,
             email_verification_expires_at = NULL
         WHERE id = ?`,
        [user.id]
      );
    },

    async resendEmailVerification(userId) {
      const rows = await dbQuery('SELECT id, email_verified FROM users WHERE id = ? LIMIT 1', [
        userId,
      ]);
      if (rows.length === 0) {
        throw new AppError('User not found', 404);
      }
      if (rows[0].email_verified) {
        throw new AppError('Email is already verified', 400);
      }

      const verificationToken = generateRandomToken(24);
      const verificationHash = hashToken(verificationToken);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await dbQuery(
        `UPDATE users
         SET email_verification_token_hash = ?, email_verification_expires_at = ?
         WHERE id = ?`,
        [verificationHash, expiresAt, userId]
      );

      return {
        sent: true,
        ...(env.nodeEnv !== 'production' && { verificationToken }),
      };
    },
  };
}

export const authService = createAuthService();
