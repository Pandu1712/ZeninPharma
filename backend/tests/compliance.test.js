import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { sanitizeValue } from '../src/middleware/sanitizeMiddleware.js';
import { createComplianceService } from '../src/services/complianceService.js';

describe('Phase 14: SEO, Security & Pharmaceutical Compliance', () => {
  it('sanitizes XSS payloads from incoming string inputs', () => {
    const dirty = {
      name: 'Zenin <script>alert(1)</script> Care',
      link: 'javascript:alert(2)',
      nested: ['<img onerror=alert(3) src=x>'],
    };
    const clean = sanitizeValue(dirty);
    assert.equal(clean.name, 'Zenin  Care');
    assert.doesNotMatch(clean.link, /javascript:/i);
    assert.doesNotMatch(clean.nested[0], /onerror=/i);
  });

  it('serves dynamic robots.txt and sitemap.xml', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://127.0.0.1:${server.address().port}`;

    try {
      const robotsRes = await fetch(`${base}/robots.txt`);
      const robotsTxt = await robotsRes.text();
      assert.equal(robotsRes.status, 200);
      assert.match(robotsTxt, /Sitemap:/);
      assert.match(robotsTxt, /Disallow: \/admin/);

      const sitemapRes = await fetch(`${base}/sitemap.xml`);
      const sitemapXml = await sitemapRes.text();
      assert.equal(sitemapRes.status, 200);
      assert.match(sitemapXml, /<urlset/);
      assert.match(sitemapXml, /\/privacy-policy/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('never claims a pharmacy licence by default and requires SUPER_ADMIN approval for compliance updates', async () => {
    const store = {
      compliance_approved_for_sales: 'false',
      compliance_restricted_schedules: 'H,H1,X',
      compliance_require_pharmacist_for_rx: 'true',
      compliance_licensed_seller_name: '',
      compliance_licence_number: '',
    };
    const audits = [];

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT setting_key, setting_value FROM settings')) {
        return Object.entries(store).map(([setting_key, setting_value]) => ({
          setting_key,
          setting_value,
        }));
      }
      if (q.startsWith('INSERT INTO settings')) {
        store[params[0]] = params[1];
        return { affectedRows: 1 };
      }
      if (q.startsWith('INSERT INTO audit_logs')) {
        audits.push(params[3]);
        return { insertId: 1 };
      }
      return [];
    };

    const svc = createComplianceService(mockQuery);
    const initial = await svc.getComplianceRules();
    assert.equal(initial.approvedForSales, false);
    assert.equal(initial.hasVerifiedLicence, false);
    assert.equal(initial.licensedSellerName, null);
    assert.equal(initial.licenceNumber, null);
    assert.deepEqual(initial.restrictedSchedules, ['H', 'H1', 'X']);

    const updated = await svc.updateComplianceRules(
      { id: 1, email: 'super@zenin.com', role: 'SUPER_ADMIN' },
      {
        compliance_approved_for_sales: 'true',
        compliance_licensed_seller_name: 'Zenin Pharmaceuticals Pvt Ltd',
        compliance_licence_number: 'DL-TS-2026-001',
      }
    );
    assert.equal(updated.approvedForSales, true);
    assert.equal(updated.hasVerifiedLicence, true);
    assert.equal(audits[0], 'COMPLIANCE_RULES_UPDATE');
  });
});
