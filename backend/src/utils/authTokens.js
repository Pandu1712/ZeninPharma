import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, env.bcryptRounds);
}

export async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function signJwt({ userId, role, jti }) {
  return jwt.sign({ sub: String(userId), role, jti }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

export function verifyJwt(token) {
  return jwt.verify(token, env.jwt.secret);
}

export function setAuthCookies(res, jwtToken) {
  const csrfToken = generateRandomToken(24);

  res.cookie(env.cookie.authCookieName, jwtToken, {
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    maxAge: env.cookie.maxAgeMs,
    path: '/',
  });

  // Readable by frontend JS for double-submit CSRF header
  res.cookie(env.cookie.csrfCookieName, csrfToken, {
    httpOnly: false,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    maxAge: env.cookie.maxAgeMs,
    path: '/',
  });

  return csrfToken;
}

export function clearAuthCookies(res) {
  res.clearCookie(env.cookie.authCookieName, {
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: '/',
  });
  res.clearCookie(env.cookie.csrfCookieName, {
    httpOnly: false,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: '/',
  });
}

/**
 * Strips sensitive fields (password_hash, reset/verification token hashes) from user records.
 */
export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    phone: user.phone || null,
    role: user.role,
    isActive: Boolean(user.is_active),
    emailVerified: Boolean(user.email_verified),
    lastLoginAt: user.last_login_at || null,
    createdAt: user.created_at || null,
  };
}
