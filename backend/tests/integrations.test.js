import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createCloudinaryService } from '../src/services/cloudinaryService.js';
import { createEmailService } from '../src/services/emailService.js';
import { buildWhatsAppClickToChatUrl, createWhatsAppService } from '../src/services/whatsappService.js';
import { createScheduledJobs } from '../src/jobs/scheduledJobs.js';

describe('Phase 13: Third-Party Integrations & Cron Jobs', () => {
  it('fails cleanly when Cloudinary credentials are missing and supports upload/transform/delete when configured', async () => {
    const unconfigured = createCloudinaryService({ cloudName: '', apiKey: '', apiSecret: '' });
    assert.equal(unconfigured.isConfigured(), false);
    await assert.rejects(() => unconfigured.uploadImageBuffer(Buffer.from('abc')), /not configured/i);

    const mockSdk = {
      config: () => {},
      url: (publicId) => `https://res.cloudinary.com/demo/image/upload/w_800/${publicId}`,
      uploader: {
        destroy: async () => ({ result: 'ok' }),
        upload_stream: (_opts, cb) => ({
          end: () => cb(null, { secure_url: 'https://res.cloudinary.com/demo/img.jpg', public_id: 'zenin/img', width: 800, height: 800 }),
        }),
      },
    };
    const configured = createCloudinaryService(
      { cloudName: 'demo', apiKey: 'key', apiSecret: 'sec' },
      mockSdk
    );
    const uploaded = await configured.uploadImageBuffer(Buffer.from('img'));
    assert.equal(uploaded.publicId, 'zenin/img');
    assert.match(configured.getTransformedUrl('zenin/img'), /w_800/);
    const deleted = await configured.deleteImage('zenin/img');
    assert.equal(deleted.result, 'ok');
  });

  it('never fabricates email or WhatsApp delivery when credentials are unavailable', async () => {
    const emailUnconf = createEmailService({ host: '', user: '', pass: '' });
    const emailRes = await emailUnconf.sendOrderConfirmation('a@b.com', { orderNumber: 'ZN-1', totalAmount: 100 });
    assert.equal(emailRes.sent, false);
    assert.equal(emailRes.configured, false);

    const waUnconf = createWhatsAppService({ phoneNumberId: '', accessToken: '', businessNumber: '919000000000' });
    const waRes = await waUnconf.sendTemplateMessage({ toPhone: '919876543210', templateName: 'order_update' });
    assert.equal(waRes.sent, false);
    assert.equal(waRes.configured, false);

    const clickUrl = buildWhatsAppClickToChatUrl({ phone: '+91 90000-00000', message: 'Hi Zenin' });
    assert.equal(clickUrl, 'https://wa.me/919000000000?text=Hi%20Zenin');
  });

  it('runs scheduled cron jobs for expiry, low stock, session cleanup, and daily reporting', async () => {
    const mockQuery = async (sql) => {
      if (sql.includes('DELETE FROM user_sessions')) return { affectedRows: 4 };
      if (sql.includes('AS totalOrders')) return [{ totalOrders: 3, totalRevenue: 900, pendingOrders: 1, completedOrders: 2, cancelledOrders: 0 }];
      if (sql.includes('AS totalCustomers')) return [{ totalCustomers: 5 }];
      if (sql.includes('AS totalProducts')) return [{ totalProducts: 10 }];
      return [];
    };

    const jobs = createScheduledJobs(mockQuery);
    const expiry = await jobs.runExpiryAlertJob();
    assert.equal(typeof expiry.nearExpiry, 'number');

    const low = await jobs.runLowStockAlertJob();
    assert.equal(typeof low.lowStock, 'number');

    const cleanup = await jobs.runSessionCleanupJob();
    assert.equal(cleanup.deletedSessions, 4);

    const report = await jobs.runDailySummaryReportJob();
    assert.equal(report.totalOrders, 3);
  });
});
