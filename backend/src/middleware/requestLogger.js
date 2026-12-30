import { logger } from '../utils/logger.js';

/**
 * Logs incoming HTTP requests with method, path, status code, and latency.
 */
export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - start;
    logger.info(`${req.method} ${req.originalUrl}`, {
      statusCode: res.statusCode,
      durationMs,
    });
  });
  next();
}
