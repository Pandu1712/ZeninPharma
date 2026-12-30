import cron from 'node-cron';
import { query } from '../config/db.js';
import env from '../config/env.js';
import { logger } from '../utils/logger.js';
import { createBatchInventoryService } from '../services/batchInventoryService.js';
import { createAdminAnalyticsService } from '../services/adminAnalyticsService.js';

export function createScheduledJobs(dbQuery = query) {
  const batchSvc = createBatchInventoryService(dbQuery);
  const analyticsSvc = createAdminAnalyticsService(dbQuery);

  return {
    async runExpiryAlertJob() {
      const alerts = await batchSvc.getInventoryAlerts();
      logger.info('Cron: Expiry alert check completed', {
        nearExpiryCount: alerts.nearExpiry.length,
        expiredCount: alerts.expired.length,
      });
      return { nearExpiry: alerts.nearExpiry.length, expired: alerts.expired.length };
    },

    async runLowStockAlertJob() {
      const alerts = await batchSvc.getInventoryAlerts();
      logger.info('Cron: Low stock alert check completed', {
        lowStockCount: alerts.lowStock.length,
      });
      return { lowStock: alerts.lowStock.length };
    },

    async runSessionCleanupJob() {
      const res = await dbQuery(
        'DELETE FROM user_sessions WHERE is_revoked = 1 OR expires_at <= NOW()'
      );
      logger.info('Cron: Session cleanup completed', { deletedRows: res.affectedRows || 0 });
      return { deletedSessions: res.affectedRows || 0 };
    },

    async runDailySummaryReportJob() {
      const report = await analyticsSvc.getDashboardAnalytics();
      logger.info('Cron: Periodic summary report generated', report.kpis);
      return report.kpis;
    },
  };
}

const activeTasks = [];

export function startCronJobs() {
  if (!env.enableCronJobs) {
    logger.info('Cron jobs disabled (ENABLE_CRON_JOBS !== true).');
    return [];
  }

  const jobs = createScheduledJobs();

  // Daily at 08:00 AM IST: Expiry & Low Stock alerts
  activeTasks.push(cron.schedule('0 8 * * *', () => jobs.runExpiryAlertJob().catch(() => {})));
  activeTasks.push(cron.schedule('15 8 * * *', () => jobs.runLowStockAlertJob().catch(() => {})));
  // Daily at 02:00 AM: Cleanup expired/revoked sessions
  activeTasks.push(cron.schedule('0 2 * * *', () => jobs.runSessionCleanupJob().catch(() => {})));
  // Daily at 23:30: Periodic reporting snapshot
  activeTasks.push(
    cron.schedule('30 23 * * *', () => jobs.runDailySummaryReportJob().catch(() => {}))
  );

  logger.info(`Started ${activeTasks.length} scheduled cron jobs.`);
  return activeTasks;
}

export function stopCronJobs() {
  while (activeTasks.length > 0) {
    const task = activeTasks.pop();
    task.stop();
  }
}
