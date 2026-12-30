import env from '../config/env.js';
import { query } from '../config/db.js';
import { ORDER_STATUSES } from '../constants/orderStatuses.js';
import { AppError } from '../middleware/errorMiddleware.js';

/**
 * Checks configurable delivery area rules (permitted prefixes and blocked pincodes).
 */
export function validateDeliveryArea(pincode, { permittedPrefixes = '', blockedPincodes = '' } = {}) {
  const clean = String(pincode || '').trim();
  if (!/^[1-9]\d{5}$/.test(clean)) {
    throw new AppError('Please enter a valid 6-digit Indian pincode', 400);
  }

  const blocked = String(blockedPincodes)
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (blocked.includes(clean)) {
    throw new AppError(`Delivery is currently unavailable for pincode ${clean}`, 400);
  }

  const permitted = String(permittedPrefixes)
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);
  if (permitted.length > 0 && !permitted.some((prefix) => clean.startsWith(prefix))) {
    throw new AppError(`Delivery is outside permitted service zones for pincode ${clean}`, 400);
  }

  return { pincode: clean, serviceable: true };
}

/**
 * Enforces legal, prescription, payment, and stock checks before creating any shipment.
 */
export function assertShipmentEligibility(order, orderItems = []) {
  if (!order) throw new AppError('Order not found', 404);

  if (
    [ORDER_STATUSES.CANCELLED, ORDER_STATUSES.RETURNED, ORDER_STATUSES.REFUNDED].includes(
      order.order_status
    )
  ) {
    throw new AppError(`Cannot ship an order in ${order.order_status} status`, 400);
  }

  if (order.payment_status !== 'paid') {
    throw new AppError('Cannot create shipment before payment is verified', 400);
  }

  if (order.prescription_status === 'pending_review' || order.prescription_status === 'rejected') {
    throw new AppError(
      `Cannot create shipment: prescription status is ${order.prescription_status}`,
      403
    );
  }

  for (const item of orderItems) {
    if (Number(item.quantity) > Number(item.quantity_available ?? 0)) {
      throw new AppError(
        `Insufficient stock for ${item.name_snapshot || item.sku_snapshot} before shipment`,
        400
      );
    }
  }
}

export function createShiprocketService(
  dbQuery = query,
  fetchImpl = fetch,
  srConfig = env.shiprocket
) {
  let cachedToken = null;
  let tokenExpiresAt = 0;

  async function getToken() {
    if (cachedToken && Date.now() < tokenExpiresAt) {
      return cachedToken;
    }
    if (!srConfig.email || !srConfig.password) {
      throw new AppError('Shiprocket API credentials are not configured', 503);
    }

    const res = await fetchImpl(`${srConfig.baseUrl}/v1/external/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: srConfig.email, password: srConfig.password }),
    });
    const body = await res.json();
    if (!res.ok || !body.token) {
      throw new AppError('Shiprocket authentication failed', 502);
    }
    cachedToken = body.token;
    tokenExpiresAt = Date.now() + 8 * 24 * 60 * 60 * 1000;
    return cachedToken;
  }

  async function srRequest(path, { method = 'GET', body = null } = {}) {
    const token = await getToken();
    const res = await fetchImpl(`${srConfig.baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      ...(body && { body: JSON.stringify(body) }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new AppError(data?.message || `Shiprocket API error (${res.status})`, 502);
    }
    return data;
  }

  async function getShippingZoneSettings() {
    const rows = await dbQuery(
      "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('permitted_pincode_prefixes', 'blocked_pincodes')"
    );
    const map = {};
    for (const r of rows) map[r.setting_key] = r.setting_value;
    return {
      permittedPrefixes: map.permitted_pincode_prefixes || '',
      blockedPincodes: map.blocked_pincodes || '',
    };
  }

  return {
    async checkServiceability({ deliveryPincode, weightKg = 0.5 }) {
      const zoneSettings = await getShippingZoneSettings();
      validateDeliveryArea(deliveryPincode, zoneSettings);

      if (!srConfig.email || !srConfig.password) {
        return {
          pincode: deliveryPincode,
          serviceable: true,
          couriers: [],
          source: 'zone-rules',
        };
      }

      const qs = new URLSearchParams({
        pickup_postcode: srConfig.pickupPincode,
        delivery_postcode: String(deliveryPincode),
        weight: String(weightKg),
        cod: '0',
      });
      const data = await srRequest(`/v1/external/courier/serviceability/?${qs.toString()}`);
      const couriers = data?.data?.available_courier_companies || [];
      return {
        pincode: deliveryPincode,
        serviceable: couriers.length > 0,
        couriers: couriers.map((c) => ({
          courierCompanyId: c.courier_company_id,
          courierName: c.courier_name,
          rate: c.rate,
          etd: c.etd,
        })),
        source: 'shiprocket',
      };
    },

    async createShipment(orderNumber) {
      const orders = await dbQuery('SELECT * FROM orders WHERE order_number = ? LIMIT 1', [
        orderNumber,
      ]);
      const order = orders[0];

      const items = order
        ? await dbQuery(
            `SELECT oi.*, COALESCE(i.quantity_available, 0) AS quantity_available
             FROM order_items oi
             LEFT JOIN inventory i ON i.product_id = oi.product_id
             WHERE oi.order_id = ?`,
            [order.id]
          )
        : [];

      assertShipmentEligibility(order, items);

      const addr =
        typeof order.address_snapshot_json === 'string'
          ? JSON.parse(order.address_snapshot_json)
          : order.address_snapshot_json;

      const zoneSettings = await getShippingZoneSettings();
      validateDeliveryArea(addr.pincode, zoneSettings);

      const payload = {
        order_id: order.order_number,
        order_date: new Date(order.created_at || Date.now()).toISOString().slice(0, 16).replace('T', ' '),
        pickup_location: 'Primary',
        billing_customer_name: addr.recipient_name || addr.recipientName,
        billing_last_name: '',
        billing_address: addr.line1,
        billing_city: addr.city,
        billing_pincode: addr.pincode,
        billing_state: addr.state,
        billing_country: addr.country || 'India',
        billing_email: 'orders@zeninpharma.com',
        billing_phone: addr.phone,
        shipping_is_billing: true,
        order_items: items.map((i) => ({
          name: i.name_snapshot,
          sku: i.sku_snapshot,
          units: i.quantity,
          selling_price: Number(i.unit_price),
        })),
        payment_method: 'Prepaid',
        sub_total: Number(order.total_amount),
        length: 15,
        breadth: 12,
        height: 8,
        weight: 0.5,
      };

      const srRes = await srRequest('/v1/external/orders/create/adhoc', {
        method: 'POST',
        body: payload,
      });

      await dbQuery(
        `INSERT INTO shipments (order_id, provider, shiprocket_order_id, shipment_id, status)
         VALUES (?, 'shiprocket', ?, ?, 'created')
         ON DUPLICATE KEY UPDATE
           shiprocket_order_id = VALUES(shiprocket_order_id),
           shipment_id = VALUES(shipment_id),
           status = 'created'`,
        [order.id, String(srRes.order_id || ''), String(srRes.shipment_id || '')]
      );

      await dbQuery('UPDATE orders SET order_status = ? WHERE id = ?', [
        ORDER_STATUSES.PROCESSING,
        order.id,
      ]);

      return {
        orderNumber: order.order_number,
        shiprocketOrderId: srRes.order_id,
        shipmentId: srRes.shipment_id,
      };
    },

    async assignAwb(orderNumber, courierCompanyId = null) {
      const rows = await dbQuery(
        `SELECT s.*, o.order_number
         FROM shipments s
         INNER JOIN orders o ON o.id = s.order_id
         WHERE o.order_number = ? LIMIT 1`,
        [orderNumber]
      );
      if (rows.length === 0 || !rows[0].shipment_id) {
        throw new AppError('Shipment must be created before assigning AWB', 400);
      }
      const srRes = await srRequest('/v1/external/courier/assign/awb', {
        method: 'POST',
        body: {
          shipment_id: rows[0].shipment_id,
          ...(courierCompanyId && { courier_id: courierCompanyId }),
        },
      });
      const awbData = srRes?.response?.data || {};
      await dbQuery(
        `UPDATE shipments
         SET awb_code = ?, courier_company_id = ?, courier_name = ?, status = 'awb_assigned'
         WHERE id = ?`,
        [
          awbData.awb_code || null,
          awbData.courier_company_id || courierCompanyId || null,
          awbData.courier_name || null,
          rows[0].id,
        ]
      );
      return {
        orderNumber,
        awbCode: awbData.awb_code,
        courierName: awbData.courier_name,
      };
    },

    async generateLabel(orderNumber) {
      const rows = await dbQuery(
        `SELECT s.* FROM shipments s
         INNER JOIN orders o ON o.id = s.order_id
         WHERE o.order_number = ? LIMIT 1`,
        [orderNumber]
      );
      if (rows.length === 0 || !rows[0].shipment_id) {
        throw new AppError('Shipment not found', 404);
      }
      const srRes = await srRequest('/v1/external/courier/generate/label', {
        method: 'POST',
        body: { shipment_id: [rows[0].shipment_id] },
      });
      const labelUrl = srRes?.label_url || null;
      await dbQuery('UPDATE shipments SET label_url = ? WHERE id = ?', [labelUrl, rows[0].id]);
      return { orderNumber, labelUrl };
    },

    async requestPickup(orderNumber) {
      const rows = await dbQuery(
        `SELECT s.*, o.id AS orderId FROM shipments s
         INNER JOIN orders o ON o.id = s.order_id
         WHERE o.order_number = ? LIMIT 1`,
        [orderNumber]
      );
      if (rows.length === 0 || !rows[0].shipment_id) {
        throw new AppError('Shipment not found', 404);
      }
      await srRequest('/v1/external/courier/generate/pickup', {
        method: 'POST',
        body: { shipment_id: [rows[0].shipment_id] },
      });
      await dbQuery(
        "UPDATE shipments SET pickup_scheduled_at = CURRENT_TIMESTAMP, status = 'pickup_scheduled' WHERE id = ?",
        [rows[0].id]
      );
      await dbQuery('UPDATE orders SET order_status = ? WHERE id = ?', [
        ORDER_STATUSES.PACKED,
        rows[0].orderId,
      ]);
      return { orderNumber, status: 'pickup_scheduled' };
    },

    async trackShipment(orderNumber) {
      const rows = await dbQuery(
        `SELECT s.* FROM shipments s
         INNER JOIN orders o ON o.id = s.order_id
         WHERE o.order_number = ? LIMIT 1`,
        [orderNumber]
      );
      if (rows.length === 0 || !rows[0].awb_code) {
        throw new AppError('AWB code not assigned yet for this order', 404);
      }
      const srRes = await srRequest(`/v1/external/courier/track/awb/${rows[0].awb_code}`);
      const trackStatus = srRes?.tracking_data?.shipment_track?.[0]?.current_status || rows[0].status;
      await dbQuery('UPDATE shipments SET status = ? WHERE id = ?', [trackStatus, rows[0].id]);
      return { orderNumber, awbCode: rows[0].awb_code, status: trackStatus, raw: srRes?.tracking_data };
    },

    async handleWebhook(payload, tokenHeader) {
      if (srConfig.webhookToken && tokenHeader !== srConfig.webhookToken) {
        throw new AppError('Invalid Shiprocket webhook token', 403);
      }

      const awb = payload?.awb;
      const currentStatus = String(payload?.current_status || '').toUpperCase();
      if (!awb) return { handled: false };

      const shipments = await dbQuery('SELECT id, order_id FROM shipments WHERE awb_code = ? LIMIT 1', [
        awb,
      ]);
      if (shipments.length === 0) return { handled: false };

      await dbQuery('UPDATE shipments SET status = ? WHERE id = ?', [currentStatus, shipments[0].id]);

      const statusMap = {
        SHIPPED: ORDER_STATUSES.SHIPPED,
        'IN TRANSIT': ORDER_STATUSES.SHIPPED,
        'OUT FOR DELIVERY': ORDER_STATUSES.OUT_FOR_DELIVERY,
        DELIVERED: ORDER_STATUSES.DELIVERED,
        CANCELLED: ORDER_STATUSES.CANCELLED,
        RTO: ORDER_STATUSES.RETURNED,
      };
      const mappedOrderStatus = statusMap[currentStatus];
      if (mappedOrderStatus) {
        await dbQuery('UPDATE orders SET order_status = ? WHERE id = ?', [
          mappedOrderStatus,
          shipments[0].order_id,
        ]);
      }

      return { handled: true, awb, mappedOrderStatus: mappedOrderStatus || null };
    },
  };
}

export const shiprocketService = createShiprocketService();
