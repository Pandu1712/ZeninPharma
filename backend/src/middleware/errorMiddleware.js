import { logger } from '../utils/logger.js';
import { sendError } from '../utils/apiResponse.js';
import env from '../config/env.js';

/**
 * Custom application error with HTTP status code.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  logger.error(err.message, {
    statusCode,
    method: req.method,
    path: req.originalUrl,
  });

  return sendError(res, {
    statusCode,
    message: err.isOperational ? err.message : 'Internal server error',
    errors:
      err.errors ||
      (env.nodeEnv === 'development' && !err.isOperational ? { stack: err.stack } : null),
  });
};
