import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ORDER_STATUSES } from '../src/constants/orderStatuses.js';
import {
  assertShipmentEligibility,
  createShiprocketService,
  validateDeliveryArea,
} from '../src/services/shiprocketService.js';
import { buildInvoiceHtml, createAdminOrderService } from '../src/services/adminOrderService.js';

describe('Phase 10: Order Management & Shiprocket Integration', () => {
  it('enforces configurable permitted delivery areas and blocked pincodes', () => {
    assert.equal(
      validateDeliveryArea('500033', { permittedPrefixes: '50,56', blockedPincodes: '500099' })
        .serviceable,
      true
    );
    assert.throws(
      () =>
        validateDeliveryArea('500099', { permittedPrefixes: '50,56', blockedPincodes: '500099' }),
      /unavailable/i
    );
    assert.throws(
      () => validateDeliveryArea('110001', { permittedPrefixes: '50,56' }),
      /outside permitted/i
    );
  });

  it('never creates shipments for orders failing payment, prescription, or stock checks', () => {
    assert.throws(
      () =>
        assertShipmentEligibility(
          { order_status: ORDER_STATUSES.PENDING, payment_status: 'pending', prescription_status: 'not_required' },
          []
        ),
      /payment is verified/i
    );

    assert.throws(
      () =>
        assertShipmentEligibility(
          { order_status: ORDER_STATUSES.CONFIRMED, payment_status: 'paid', prescription_status: 'pending_review' },
          []
        ),
      /prescription status/i
    );

    assert.throws(
      () =>
        assertShipmentEligibility(
          { order_status: ORDER_STATUSES.CONFIRMED, payment_status: 'paid', prescription_status: 'approved' },
          [{ name_snapshot: 'Test Med', quantity: 5, quantity_available: 2 }]
        ),
      /Insufficient stock/i
    );
  });

  it('creates Shiprocket shipment, assigns AWB, generates label, schedules pickup & handles webhook', async () => {
    const orders = [
      {
        id: 1,
        order_number: 'ZN-SR-1',
        order_status: ORDER_STATUSES.CONFIRMED,
        payment_status: 'paid',
        prescription_status: 'not_required',
        total_amount: 450,
        address_snapshot_json: JSON.stringify({
          recipientName: 'Asha',
          line1: '10 Main Rd',
          city: 'Hyderabad',
          state: 'Telangana',
          pincode: '500033',
          phone: '9876543210',
        }),
        created_at: new Date(),
      },
    ];
    const shipments = [];

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT * FROM orders WHERE order_number = ?')) {
        return orders.filter((o) => o.order_number === params[0]);
      }
      if (q.startsWith('SELECT oi.*, COALESCE(i.quantity_available')) {
        return [{ name_snapshot: 'OTC Item', sku_snapshot: 'ZN-1', quantity: 1, unit_price: 450, quantity_available: 10 }];
      }
      if (q.startsWith('SELECT setting_key, setting_value FROM settings')) {
        return [];
      }
      if (q.startsWith('INSERT INTO shipments')) {
        shipments.push({
          id: 1,
          order_id: params[0],
          shiprocket_order_id: params[1],
          shipment_id: params[2],
          status: 'created',
        });
        return { insertId: 1 };
      }
      if (q.startsWith('UPDATE orders SET order_status = ? WHERE id = ?')) {
        const o = orders.find((x) => x.id === params[1]);
        if (o) o.order_status = params[0];
        return { affectedRows: 1 };
      }
      if (q.startsWith('SELECT s.*, o.order_number') || q.startsWith('SELECT s.* FROM shipments s') || q.startsWith('SELECT s.*, o.id AS orderId')) {
        return shipments.map((s) => ({ ...s, order_number: 'ZN-SR-1', orderId: 1 }));
      }
      if (q.startsWith('UPDATE shipments SET awb_code = ?')) {
        shipments[0].awb_code = params[0];
        shipments[0].courier_name = params[2];
        return { affectedRows: 1 };
      }
      if (q.startsWith('UPDATE shipments SET label_url = ?')) {
        shipments[0].label_url = params[0];
        return { affectedRows: 1 };
      }
      if (q.startsWith("UPDATE shipments SET pickup_scheduled_at =")) {
        shipments[0].status = 'pickup_scheduled';
        return { affectedRows: 1 };
      }
      if (q.startsWith('SELECT id, order_id FROM shipments WHERE awb_code = ?')) {
        return shipments.filter((s) => s.awb_code === params[0]);
      }
      if (q.startsWith('UPDATE shipments SET status = ? WHERE id = ?')) {
        shipments[0].status = params[0];
        return { affectedRows: 1 };
      }
      return [];
    };

    const mockFetch = async (url) => ({
      ok: true,
      status: 200,
      json: async () => {
        if (url.includes('/auth/login')) return { token: 'sr-mock-token' };
        if (url.includes('/orders/create/adhoc')) return { order_id: 777, shipment_id: 888 };
        if (url.includes('/courier/assign/awb')) {
          return { response: { data: { awb_code: 'AWB12345', courier_company_id: 12, courier_name: 'Delhivery' } } };
        }
        if (url.includes('/courier/generate/label')) return { label_url: 'https://sr.test/label.pdf' };
        if (url.includes('/courier/generate/pickup')) return { pickup_status: 1 };
        return {};
      },
    });

    const srSvc = createShiprocketService(mockQuery, mockFetch, {
      email: 'sr@zenin.com',
      password: 'secret',
      webhookToken: 'sr-wh-token',
      pickupPincode: '500001',
      baseUrl: 'https://apiv2.shiprocket.in',
    });

    const created = await srSvc.createShipment('ZN-SR-1');
    assert.equal(created.shipmentId, 888);
    assert.equal(orders[0].order_status, ORDER_STATUSES.PROCESSING);

    const awb = await srSvc.assignAwb('ZN-SR-1', 12);
    assert.equal(awb.awbCode, 'AWB12345');

    const label = await srSvc.generateLabel('ZN-SR-1');
    assert.equal(label.labelUrl, 'https://sr.test/label.pdf');

    const pickup = await srSvc.requestPickup('ZN-SR-1');
    assert.equal(pickup.status, 'pickup_scheduled');
    assert.equal(orders[0].order_status, ORDER_STATUSES.PACKED);

    const wh = await srSvc.handleWebhook(
      { awb: 'AWB12345', current_status: 'DELIVERED' },
      'sr-wh-token'
    );
    assert.equal(wh.handled, true);
    assert.equal(orders[0].order_status, ORDER_STATUSES.DELIVERED);
  });

  it('generates branded invoice HTML and updates admin order statuses', async () => {
    const html = buildInvoiceHtml(
      {
        order_number: 'ZN-INV-1',
        subtotal: 200,
        discount_amount: 0,
        tax_amount: 24,
        shipping_fee: 0,
        total_amount: 224,
        address_snapshot_json: { recipientName: 'Asha', line1: 'Road 1', city: 'Hyderabad', state: 'TS', pincode: '500033' },
      },
      [{ name: 'Wellness Tab', sku: 'ZN-1', quantity: 2, unitPrice: 100, lineTotal: 200 }]
    );
    assert.match(html, /Zenin Pharmaceuticals/);
    assert.match(html, /INV-ZN-INV-1/);

    const adminSvc = createAdminOrderService(async () => ({ affectedRows: 1 }));
    const res = await adminSvc.updateOrderStatus('ZN-INV-1', ORDER_STATUSES.OUT_FOR_DELIVERY);
    assert.equal(res.orderStatus, 'OUT_FOR_DELIVERY');
  });
});
