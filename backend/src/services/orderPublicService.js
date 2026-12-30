import crypto from 'node:crypto';
import { query, withTransaction } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { checkPurchaseEligibility } from './eligibilityService.js';
import { mapProductRow } from './catalogueService.js';
import { createCartWishlistService } from './cartWishlistService.js';
import { createBatchInventoryService } from './batchInventoryService.js';
import { ORDER_STATUSES } from '../constants/orderStatuses.js';
import { buildInvoiceHtml } from './adminOrderService.js';

export function checkPincodeServiceability(pincode) {
  const clean = String(pincode || '').trim();
  if (!/^[1-9]\d{5}$/.test(clean)) {
    throw new AppError('Please enter a valid 6-digit Indian pincode', 400);
  }
  // Standard pan-India serviceable check (expandable via courier/DB rules)
  return {
    pincode: clean,
    serviceable: true,
    estimatedDays: clean.startsWith('50') ? '1–2 business days' : '3–5 business days',
  };
}

export function createOrderPublicService(dbQuery = query, runTx = withTransaction) {
  const cartSvc = createCartWishlistService(dbQuery);
  const batchSvc = createBatchInventoryService(dbQuery, runTx);

  return {
    checkDeliveryAvailability(pincode) {
      return checkPincodeServiceability(pincode);
    },

    async listUserOrders(userId) {
      return dbQuery(
        `SELECT id, order_number AS orderNumber, subtotal, discount_amount AS discountAmount,
                tax_amount AS taxAmount, shipping_fee AS shippingFee,
                total_amount AS totalAmount, order_status AS orderStatus,
                payment_status AS paymentStatus, prescription_status AS prescriptionStatus,
                created_at AS createdAt
         FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
      );
    },

    async getOrderByNumber(userId, orderNumber) {
      const rows = await dbQuery(
        `SELECT id, order_number AS orderNumber, address_snapshot_json AS addressSnapshot,
                billing_address_snapshot_json AS billingAddressSnapshot,
                subtotal, discount_amount AS discountAmount, tax_amount AS taxAmount,
                shipping_fee AS shippingFee, total_amount AS totalAmount,
                coupon_code AS couponCode, prescription_status AS prescriptionStatus,
                order_status AS orderStatus, payment_status AS paymentStatus, created_at AS createdAt
         FROM orders
         WHERE user_id = ? AND order_number = ?
         LIMIT 1`,
        [userId, orderNumber]
      );
      if (rows.length === 0) throw new AppError('Order not found', 404);

      const items = await dbQuery(
        `SELECT sku_snapshot AS sku, name_snapshot AS name, unit_price AS unitPrice,
                quantity, line_total AS lineTotal
         FROM order_items
         WHERE order_id = ?`,
        [rows[0].id]
      );
      return { ...rows[0], items };
    },

    async trackOrder(orderNumber) {
      const rows = await dbQuery(
        `SELECT o.order_number AS orderNumber, o.order_status AS orderStatus,
                o.payment_status AS paymentStatus, o.created_at AS createdAt,
                s.courier_name AS courierName, s.awb_code AS awbCode,
                s.tracking_url AS trackingUrl, s.status AS shipmentStatus
         FROM orders o
         LEFT JOIN shipments s ON s.order_id = o.id
         WHERE o.order_number = ?
         LIMIT 1`,
        [String(orderNumber).trim()]
      );
      if (rows.length === 0) throw new AppError('No order found with that order number', 404);
      return rows[0];
    },

    async createOrderFromCart(
      userId,
      { addressId, billingAddressId = null, prescriptionReference = null }
    ) {
      const shippingRows = await dbQuery(
        'SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
        [addressId, userId]
      );
      if (shippingRows.length === 0) throw new AppError('Valid shipping address is required', 400);
      const shippingAddress = shippingRows[0];

      // Validate delivery pincode availability
      checkPincodeServiceability(shippingAddress.pincode);

      let billingAddress = shippingAddress;
      if (billingAddressId && String(billingAddressId) !== String(addressId)) {
        const billingRows = await dbQuery(
          'SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
          [billingAddressId, userId]
        );
        if (billingRows.length === 0) throw new AppError('Valid billing address is required', 400);
        billingAddress = billingRows[0];
      }

      // Revalidate cart, stock, coupons, and backend totals
      const cartData = await cartSvc.validateForCheckout(userId);
      const cartRecord = await dbQuery('SELECT id FROM carts WHERE user_id = ? LIMIT 1', [userId]);

      const rawItems = await dbQuery(
        `SELECT ci.product_id, ci.variant_id, ci.quantity, p.*, i.batch_number, i.expiry_date,
                COALESCE(v.stock_quantity, i.quantity_available, 0) AS quantity_available
         FROM cart_items ci
         INNER JOIN products p ON p.id = ci.product_id
         LEFT JOIN product_variants v ON v.id = ci.variant_id
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE ci.cart_id = ?`,
        [cartRecord[0].id]
      );

      let requiresRx = false;
      for (const raw of rawItems) {
        const mapped = mapProductRow(raw);
        const eligibility = checkPurchaseEligibility(mapped);
        if (eligibility.requiresPrescription) requiresRx = true;
        if (!eligibility.eligible) {
          throw new AppError(
            `${mapped.name}: ${eligibility.reasons[0] || 'Not eligible for checkout'}`,
            403
          );
        }
      }

      const prescriptionStatus = requiresRx ? 'pending_review' : 'not_required';
      const initialOrderStatus = requiresRx
        ? ORDER_STATUSES.PRESCRIPTION_REVIEW
        : ORDER_STATUSES.PENDING;
      const { summary } = cartData;
      const orderNumber = `ZN-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      const orderRes = await runTx(async (txQuery) => {
        const res = await txQuery(
          `INSERT INTO orders (
            order_number, user_id, address_snapshot_json, billing_address_snapshot_json,
            subtotal, discount_amount, tax_amount, shipping_fee, total_amount,
            coupon_code, prescription_status, prescription_reference, order_status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderNumber,
            userId,
            JSON.stringify(shippingAddress),
            JSON.stringify(billingAddress),
            summary.subtotal,
            summary.couponDiscount,
            summary.taxAmount,
            summary.deliveryCharge,
            summary.grandTotal,
            summary.appliedCoupon?.code || null,
            prescriptionStatus,
            prescriptionReference || null,
            initialOrderStatus,
          ]
        );

        for (const item of cartData.items) {
          await txQuery(
            `INSERT INTO order_items (order_id, product_id, sku_snapshot, name_snapshot, unit_price, quantity, line_total)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              res.insertId,
              item.productId,
              item.sku,
              item.name,
              item.price,
              item.quantity,
              item.lineTotal,
            ]
          );
        }

        // Reserve FEFO batches transactionally with FOR UPDATE row locks
        await batchSvc.reserveStockForOrder(txQuery, res.insertId, cartData.items);

        await txQuery('DELETE FROM cart_items WHERE cart_id = ?', [cartRecord[0].id]);
        await txQuery('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cartRecord[0].id]);
        return res;
      });

      return {
        orderId: orderRes.insertId,
        orderNumber,
        subtotal: summary.subtotal,
        discountAmount: summary.couponDiscount,
        taxAmount: summary.taxAmount,
        shippingFee: summary.deliveryCharge,
        totalAmount: summary.grandTotal,
        prescriptionStatus,
        orderStatus: initialOrderStatus,
        paymentStatus: 'pending',
      };
    },

    async requestCancellation(userId, orderNumber, reason = '') {
      const rows = await dbQuery(
        'SELECT id, order_status FROM orders WHERE user_id = ? AND order_number = ? LIMIT 1',
        [userId, orderNumber]
      );
      if (rows.length === 0) throw new AppError('Order not found', 404);
      const nonCancellable = [
        ORDER_STATUSES.SHIPPED,
        ORDER_STATUSES.OUT_FOR_DELIVERY,
        ORDER_STATUSES.DELIVERED,
        ORDER_STATUSES.CANCELLED,
      ];
      if (nonCancellable.includes(rows[0].order_status)) {
        throw new AppError(`Cannot request cancellation for ${rows[0].order_status} order`, 400);
      }
      await dbQuery(
        "UPDATE orders SET cancellation_status = 'requested', cancellation_reason = ? WHERE id = ?",
        [String(reason || 'Customer requested cancellation').slice(0, 250), rows[0].id]
      );
      return { orderNumber, cancellationStatus: 'requested' };
    },

    async requestReturn(userId, orderNumber, reason = '') {
      const rows = await dbQuery(
        'SELECT id, order_status FROM orders WHERE user_id = ? AND order_number = ? LIMIT 1',
        [userId, orderNumber]
      );
      if (rows.length === 0) throw new AppError('Order not found', 404);
      if (rows[0].order_status !== ORDER_STATUSES.DELIVERED) {
        throw new AppError('Return requests are only permitted for DELIVERED orders', 400);
      }
      await dbQuery(
        "UPDATE orders SET return_status = 'requested', return_reason = ? WHERE id = ?",
        [String(reason || 'Customer requested return').slice(0, 250), rows[0].id]
      );
      return { orderNumber, returnStatus: 'requested' };
    },

    async getCustomerInvoice(userId, orderNumber) {
      const rows = await dbQuery(
        'SELECT * FROM orders WHERE user_id = ? AND order_number = ? LIMIT 1',
        [userId, orderNumber]
      );
      if (rows.length === 0) throw new AppError('Order not found', 404);
      const items = await dbQuery('SELECT * FROM order_items WHERE order_id = ?', [rows[0].id]);
      return {
        invoiceNumber: rows[0].invoice_number || `INV-${orderNumber}`,
        html: buildInvoiceHtml(rows[0], items),
      };
    },

    async subscribeNewsletter(email) {
      const normalized = String(email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        throw new AppError('Please enter a valid email address', 400);
      }
      await dbQuery('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [normalized]);
      return { email: normalized };
    },

    async submitContactInquiry({ name, email, subject, message }) {
      if (!name || !email || !message) {
        throw new AppError('Name, email, and message are required', 400);
      }
      await dbQuery(
        'INSERT INTO contact_inquiries (name, email, subject, message) VALUES (?, ?, ?, ?)',
        [
          String(name).trim(),
          String(email).trim().toLowerCase(),
          subject ? String(subject).trim() : null,
          String(message).trim(),
        ]
      );
    },
  };
}

export const orderPublicService = createOrderPublicService();
