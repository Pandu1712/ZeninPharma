import { ALL_ROLES } from '../constants/roles.js';
import { AppError } from '../middleware/errorMiddleware.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/;

function assertEmail(email) {
  if (!email || !EMAIL_REGEX.test(String(email).trim())) {
    throw new AppError('Please provide a valid email address', 400);
  }
}

function assertStrongPassword(password, label = 'Password') {
  if (!password || !PASSWORD_REGEX.test(String(password))) {
    throw new AppError(
      `${label} must be 8–72 characters and include at least one letter and one number`,
      400
    );
  }
}

export function validateRegister(req, _res, next) {
  try {
    if (req.body?.role !== undefined) {
      throw new AppError('Role cannot be specified during public registration', 403);
    }
    const { fullName, email, password } = req.body || {};
    if (!fullName || String(fullName).trim().length < 2) {
      throw new AppError('Full name must be at least 2 characters', 400);
    }
    assertEmail(email);
    assertStrongPassword(password);
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateLogin(req, _res, next) {
  try {
    const { email, password } = req.body || {};
    assertEmail(email);
    if (!password || String(password).length < 1) {
      throw new AppError('Password is required', 400);
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateForgotPassword(req, _res, next) {
  try {
    assertEmail(req.body?.email);
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateResetPassword(req, _res, next) {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || String(token).trim().length < 16) {
      throw new AppError('Valid reset token is required', 400);
    }
    assertStrongPassword(newPassword, 'New password');
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateVerifyEmail(req, _res, next) {
  try {
    const { token } = req.body || {};
    if (!token || String(token).trim().length < 16) {
      throw new AppError('Valid verification token is required', 400);
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateProfileUpdate(req, _res, next) {
  try {
    const { fullName, phone } = req.body || {};
    if (req.body?.role !== undefined || req.body?.isActive !== undefined) {
      throw new AppError('Cannot modify role or account status from profile endpoint', 403);
    }
    if (fullName !== undefined && String(fullName).trim().length < 2) {
      throw new AppError('Full name must be at least 2 characters', 400);
    }
    if (phone !== undefined && String(phone).trim().length > 20) {
      throw new AppError('Phone number is too long', 400);
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateAddress(req, _res, next) {
  try {
    const { recipientName, phone, line1, city, state, pincode } = req.body || {};
    const required = [
      ['recipientName', recipientName],
      ['phone', phone],
      ['line1', line1],
      ['city', city],
      ['state', state],
      ['pincode', pincode],
    ].filter(([, val]) => !val || String(val).trim() === '');

    if (required.length > 0) {
      throw new AppError(
        `Missing required address fields: ${required.map(([k]) => k).join(', ')}`,
        400
      );
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateAdminCreateUser(req, _res, next) {
  try {
    const { fullName, email, password, role } = req.body || {};
    if (!fullName || String(fullName).trim().length < 2) {
      throw new AppError('Full name must be at least 2 characters', 400);
    }
    assertEmail(email);
    assertStrongPassword(password);
    if (!role || !ALL_ROLES.includes(role)) {
      throw new AppError(`Invalid role. Allowed roles: ${ALL_ROLES.join(', ')}`, 400);
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateRoleUpdate(req, _res, next) {
  try {
    const { role } = req.body || {};
    if (!role || !ALL_ROLES.includes(role)) {
      throw new AppError(`Invalid role. Allowed roles: ${ALL_ROLES.join(', ')}`, 400);
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export function validateStatusUpdate(req, _res, next) {
  try {
    if (typeof req.body?.isActive !== 'boolean') {
      throw new AppError('isActive must be a boolean', 400);
    }
    return next();
  } catch (err) {
    return next(err);
  }
}
