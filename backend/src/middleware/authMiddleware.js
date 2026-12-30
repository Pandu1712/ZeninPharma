import env from '../config/env.js';
import { query } from '../config/db.js';
import { hasPermission } from '../constants/roles.js';
import { verifyJwt } from '../utils/authTokens.js';
import { AppError } from './errorMiddleware.js';

async function defaultLoadSessionUser(userId, jti) {
  const rows = await query(
    `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.is_active, u.email_verified,
            s.id AS session_id, s.is_revoked, s.expires_at
     FROM users u
     INNER JOIN user_sessions s ON s.user_id = u.id
     WHERE u.id = ? AND s.token_jti = ?
     LIMIT 1`,
    [userId, jti]
  );
  return rows[0] || null;
}

/**
 * Factory for authentication middleware (supports dependency injection in tests).
 */
export function createRequireAuth(loadSessionUser = defaultLoadSessionUser) {
  return async (req, _res, next) => {
    try {
      const token = req.cookies?.[env.cookie.authCookieName];
      if (!token) {
        return next(new AppError('Authentication required', 401));
      }

      let payload;
      try {
        payload = verifyJwt(token);
      } catch {
        return next(new AppError('Invalid or expired authentication token', 401));
      }

      const record = await loadSessionUser(payload.sub, payload.jti);
      if (!record || record.is_revoked || new Date(record.expires_at) <= new Date()) {
        return next(new AppError('Session is invalid or revoked', 401));
      }

      if (!record.is_active) {
        return next(new AppError('Account is deactivated', 403));
      }

      req.user = {
        id: record.id,
        fullName: record.full_name,
        email: record.email,
        phone: record.phone,
        role: record.role,
        isActive: Boolean(record.is_active),
        emailVerified: Boolean(record.email_verified),
      };
      req.session = {
        id: record.session_id,
        jti: payload.jti,
      };

      return next();
    } catch (err) {
      return next(err);
    }
  };
}

export const requireAuth = createRequireAuth();

export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient role privileges', 403));
    }
    return next();
  };
}

export function requirePermissions(...requiredPermissions) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    const allowed = requiredPermissions.every((perm) => hasPermission(req.user.role, perm));
    if (!allowed) {
      return next(new AppError('Insufficient permissions', 403));
    }
    return next();
  };
}
