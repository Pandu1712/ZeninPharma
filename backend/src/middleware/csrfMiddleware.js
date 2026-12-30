import crypto from 'node:crypto';
import env from '../config/env.js';
import { AppError } from './errorMiddleware.js';
import { generateRandomToken } from '../utils/authTokens.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Issues a fresh double-submit CSRF token cookie when requested by the client.
 */
export function issueCsrfCookie(req, res) {
  const existing = req.cookies?.[env.cookie.csrfCookieName];
  const token = existing || generateRandomToken(24);
  if (!existing) {
    res.cookie(env.cookie.csrfCookieName, token, {
      httpOnly: false,
      secure: env.cookie.secure,
      sameSite: env.cookie.sameSite,
      maxAge: env.cookie.maxAgeMs,
      path: '/',
    });
  }
  return token;
}

/**
 * Validates double-submit CSRF token on cookie-authenticated state-changing requests.
 */
export function requireCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const hasAuthCookie = Boolean(req.cookies?.[env.cookie.authCookieName]);
  if (!hasAuthCookie) {
    return next();
  }

  const cookieToken = req.cookies?.[env.cookie.csrfCookieName];
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken) {
    return next(new AppError('CSRF token missing', 403));
  }

  const cookieBuf = Buffer.from(String(cookieToken));
  const headerBuf = Buffer.from(String(headerToken));
  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    return next(new AppError('Invalid CSRF token', 403));
  }

  return next();
}
