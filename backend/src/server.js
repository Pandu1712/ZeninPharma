import http from 'node:http';
import app from './app.js';
import env from './config/env.js';
import { closePool, testConnection } from './config/db.js';
import { bootstrapDatabase } from './db/bootstrapDb.js';
import { startCronJobs, stopCronJobs } from './jobs/scheduledJobs.js';
import { logger } from './utils/logger.js';

const server = http.createServer(app);

async function startServer() {
  // Bind HTTP port immediately so Hostinger health checks never hit 503 during DB init
  server.listen(env.port, () => {
    logger.info(`Zenin Pharmaceuticals API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const dbCheck = await testConnection();
  if (dbCheck.connected) {
    logger.info('Hostinger MySQL/MariaDB connection verified.');
    await bootstrapDatabase();
  } else {
    logger.warn('Starting server without active DB connection', { reason: dbCheck.error });
  }

  startCronJobs();
}

let isShuttingDown = false;

async function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  logger.info(`${signal} received. Starting graceful shutdown...`);

  server.close(async () => {
    try {
      stopCronJobs();
      await closePool();
      logger.info('HTTP server and database pool closed cleanly.');
      process.exit(0);
    } catch (err) {
      logger.error('Error during graceful shutdown', { message: err.message });
      process.exit(1);
    }
  });

  // Force exit if shutdown hangs
  setTimeout(() => {
    logger.error('Forced exit after shutdown timeout.');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection', {
    message: reason instanceof Error ? reason.message : String(reason),
  });
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', { message: err.message });
  gracefulShutdown('uncaughtException');
});

startServer();
