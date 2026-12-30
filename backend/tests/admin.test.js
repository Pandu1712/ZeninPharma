import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';
import { createAdminAnalyticsService } from '../src/services/adminAnalyticsService.js';
import { createAdminOperationsService } from '../src/services/adminOperationsService.js';

describe('Phase 11: Admin Dashboard Analytics, Inventory & Audit Logs', () => {
  it('computes dashboard analytics from SQL queries without static numbers', async () => {
    const mockQuery = async (sql) => {
      if (sql.includes('AS totalOrders')) {
        return [{ totalOrders: 14, totalRevenue: 12500, pendingOrders: 2, completedOrders: 10, cancelledOrders: 1 }];
      }
      if (sql.includes('AS totalCustomers')) return [{ totalCustomers: 9 }];
      if (sql.includes('AS totalProducts')) return [{ totalProducts: 25 }];
      return [];
    };

    const analytics = await createAdminAnalyticsService(mockQuery).getDashboardAnalytics();
    assert.equal(analytics.kpis.totalOrders, 14);
    assert.equal(analytics.kpis.totalRevenue, 12500);
    assert.equal(analytics.kpis.totalCustomers, 9);
    assert.equal(analytics.kpis.totalProducts, 25);
  });

  it('records stock in/out movements and writes audit_logs', async () => {
    const inventory = [{ product_id: 1, quantity_available: 10 }];
    const movements = [];
    const audits = [];

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT quantity_available FROM inventory')) {
        return inventory.filter((i) => i.product_id === Number(params[0]));
      }
      if (q.startsWith('UPDATE inventory')) {
        inventory[0].quantity_available = params[0];
        return { affectedRows: 1 };
      }
      if (q.startsWith('INSERT INTO inventory_movements')) {
        movements.push({ productId: params[0], type: params[2], qty: params[3], supplier: params[4] });
        return { insertId: 1 };
      }
      if (q.startsWith('INSERT INTO audit_logs')) {
        audits.push({ action: params[3], entityType: params[4], entityId: params[5] });
        return { insertId: 1 };
      }
      return [];
    };

    const ops = createAdminOperationsService(mockQuery);
    const actor = { id: 1, email: 'admin@zenin.com', role: 'SUPER_ADMIN' };

    const stockIn = await ops.recordStockMovement(actor, {
      productId: 1,
      movementType: 'STOCK_IN',
      quantity: 20,
      batchNumber: 'B-2026',
      supplierName: 'Zenin Supply',
    });
    assert.equal(stockIn.quantityAvailable, 30);
    assert.equal(movements.length, 1);
    assert.equal(audits[0].action, 'INVENTORY_STOCK_IN');

    await assert.rejects(
      () => ops.recordStockMovement(actor, { productId: 1, movementType: 'STOCK_OUT', quantity: 50 }),
      /only 30 available/i
    );
  });

  it('protects admin analytics and audit-logs endpoints from unauthenticated access', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://127.0.0.1:${server.address().port}`;

    try {
      const resAnalytics = await fetch(`${base}/api/v1/admin/analytics`);
      assert.equal(resAnalytics.status, 401);

      const resAudit = await fetch(`${base}/api/v1/admin/audit-logs`);
      assert.equal(resAudit.status, 401);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
