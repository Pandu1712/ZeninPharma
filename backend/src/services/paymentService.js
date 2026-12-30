import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import env from '../config/env.js';
import { query } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';

/**
 * Verifies Razorpay Checkout payment signature using HMAC-SHA256.
 */
export function verifyRazorpaySignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  keySecret = env.razorpay.keySecret,
}) {
  if (!keySecret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(String(razorpaySignature), 'utf8');
  return expectedBuf.length === providedBuf.length && crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Verifies Razorpay Webhook signature using raw request body.
 */
export function verifyWebhookSignature(
  rawBody,
  signatureHeader,
  webhookSecret = env.razorpay.webhookSecret
) {
  if (!webhookSecret || !rawBody || !signatureHeader) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(String(signatureHeader), 'utf8');
  return expectedBuf.length === providedBuf.length && crypto.timingSafeEqual(expectedBuf, providedBuf);
}

function getDefaultRazorpayClient() {
  if (!env.razorpay.keyId || !env.razorpay.keySecret) {
    throw new AppError('Razorpay sandbox/production keys are not configured in environment', 503);
  }
  return new Razorpay({
    key_id: env.razorpay.keyId,
    key_secret: env.razorpay.keySecret,
  });
}

export function createPaymentService(
  dbQuery = query,
  getRzpClient = getDefaultRazorpayClient,
  razorpayConfig = env.razorpay
) {
  return {
    async createPaymentOrder(userId, orderNumber) {
      const orders = await dbQuery(
        `SELECT id, order_number, total_amount, payment_status, prescription_status
         FROM orders
         WHERE order_number = ? AND user_id = ?
         LIMIT 1`,
        [orderNumber, userId]
      );
      if (orders.length === 0) throw new AppError('Order not found', 404);

      const order = orders[0];
      if (order.payment_status === 'paid') {
        throw new AppError('Order has already been paid', 400);
      }
      if (order.prescription_status === 'pending_review') {
        throw new AppError('Order is awaiting pharmacist prescription verification', 403);
      }

      const amountPaise = Math.round(Number(order.total_amount) * 100);
      if (amountPaise <= 0) {
        throw new AppError('Invalid order amount for payment', 400);
      }

      const rzp = getRzpClient();
      const rzpOrder = await rzp.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: order.order_number,
      });

      await dbQuery(
        `INSERT INTO payments (order_id, provider, razorpay_order_id, amount, currency, status)
         VALUES (?, 'razorpay', ?, ?, 'INR', 'created')`,
        [order.id, rzpOrder.id, Number(order.total_amount)]
      );

      return {
        orderNumber: order.order_number,
        razorpayOrderId: rzpOrder.id,
        amountPaise,
        currency: 'INR',
        keyId: razorpayConfig.keyId,
      };
    },

    async verifyAndCapturePayment({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      paymentMethod = null,
    }) {
      const valid = verifyRazorpaySignature({
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        keySecret: razorpayConfig.keySecret,
      });
      if (!valid) {
        throw new AppError('Invalid Razorpay payment signature', 400);
      }

      // Prevent duplicate payment processing
      const existingByPayment = await dbQuery(
        'SELECT id, order_id, status FROM payments WHERE razorpay_payment_id = ? LIMIT 1',
        [razorpayPaymentId]
      );
      if (existingByPayment.length > 0 && existingByPayment[0].status === 'verified') {
        return { verified: true, duplicate: true, orderId: existingByPayment[0].order_id };
      }

      const paymentRows = await dbQuery(
        'SELECT id, order_id, status FROM payments WHERE razorpay_order_id = ? LIMIT 1',
        [razorpayOrderId]
      );
      if (paymentRows.length === 0) {
        throw new AppError('Payment order record not found', 404);
      }

      const payment = paymentRows[0];
      if (payment.status === 'verified') {
        return { verified: true, duplicate: true, orderId: payment.order_id };
      }

      await dbQuery(
        `UPDATE payments
         SET razorpay_payment_id = ?, razorpay_signature = ?, payment_method = ?,
             status = 'verified', verified_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [razorpayPaymentId, razorpaySignature, paymentMethod, payment.id]
      );

      await dbQuery(
        `UPDATE orders
         SET payment_status = 'paid', order_status = 'CONFIRMED'
         WHERE id = ?`,
        [payment.order_id]
      );

      return { verified: true, duplicate: false, orderId: payment.order_id };
    },

    async handleWebhook(rawBody, signatureHeader) {
      const valid = verifyWebhookSignature(rawBody, signatureHeader, razorpayConfig.webhookSecret);
      if (!valid) {
        throw new AppError('Invalid webhook signature', 400);
      }

      const event = JSON.parse(rawBody.toString('utf8'));
      const entity = event?.payload?.payment?.entity;
      if (!entity) return { handled: false };

      if (event.event === 'payment.captured') {
        const paymentRows = await dbQuery(
          'SELECT id, order_id, status FROM payments WHERE razorpay_order_id = ? LIMIT 1',
          [entity.order_id]
        );
        if (paymentRows.length > 0 && paymentRows[0].status !== 'verified') {
          await dbQuery(
            `UPDATE payments
             SET razorpay_payment_id = ?, payment_method = ?, status = 'verified',
                 verified_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [entity.id, entity.method || null, paymentRows[0].id]
          );
          await dbQuery(
            "UPDATE orders SET payment_status = 'paid', order_status = 'CONFIRMED' WHERE id = ?",
            [paymentRows[0].order_id]
          );
        }
        return { handled: true, event: 'payment.captured' };
      }

      if (event.event === 'payment.failed') {
        const paymentRows = await dbQuery(
          'SELECT id, order_id FROM payments WHERE razorpay_order_id = ? LIMIT 1',
          [entity.order_id]
        );
        if (paymentRows.length > 0) {
          await dbQuery(
            `UPDATE payments
             SET status = 'failed', failure_reason = ?
             WHERE id = ? AND status != 'verified'`,
            [entity.error_description || 'Payment failed', paymentRows[0].id]
          );
          await dbQuery(
            "UPDATE orders SET payment_status = 'failed' WHERE id = ? AND payment_status != 'paid'",
            [paymentRows[0].order_id]
          );
        }
        return { handled: true, event: 'payment.failed' };
      }

      return { handled: false, event: event.event };
    },

    async retryPayment(userId, orderNumber) {
      return this.createPaymentOrder(userId, orderNumber);
    },

    async refundPayment({ orderNumber, amount = null, reason = 'Admin initiated refund' }) {
      const orders = await dbQuery(
        'SELECT id, total_amount, payment_status FROM orders WHERE order_number = ? LIMIT 1',
        [orderNumber]
      );
      if (orders.length === 0) throw new AppError('Order not found', 404);
      const order = orders[0];
      if (order.payment_status !== 'paid') {
        throw new AppError('Only paid orders can be refunded', 400);
      }

      const payments = await dbQuery(
        "SELECT id, razorpay_payment_id, amount FROM payments WHERE order_id = ? AND status = 'verified' LIMIT 1",
        [order.id]
      );
      if (payments.length === 0 || !payments[0].razorpay_payment_id) {
        throw new AppError('Verified Razorpay payment record not found', 404);
      }

      const refundAmountInr = amount ? Number(amount) : Number(payments[0].amount);
      const rzp = getRzpClient();
      const refund = await rzp.payments.refund(payments[0].razorpay_payment_id, {
        amount: Math.round(refundAmountInr * 100),
        notes: { reason },
      });

      await dbQuery(
        `UPDATE payments
         SET status = 'refunded', refund_id = ?, refund_amount = ?
         WHERE id = ?`,
        [refund.id, refundAmountInr, payments[0].id]
      );
      await dbQuery(
        "UPDATE orders SET payment_status = 'refunded', order_status = 'REFUNDED' WHERE id = ?",
        [order.id]
      );

      return { orderNumber, refundId: refund.id, refundAmount: refundAmountInr };
    },
  };
}

export const paymentService = createPaymentService();
