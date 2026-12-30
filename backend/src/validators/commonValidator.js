import { AppError } from '../middleware/errorMiddleware.js';

/**
 * Validates that required body fields are present and non-empty.
 */
export function requireFields(fields) {
  return (req, _res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missing.length > 0) {
      return next(new AppError(`Missing required fields: ${missing.join(', ')}`, 400));
    }
    return next();
  };
}
