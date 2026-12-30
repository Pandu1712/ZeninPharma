import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  createPaymentService,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from '../src/services/paymentService.js';
import { checkPincodeServiceability } from '../src/services/orderPublicService.js';

describe('Phase 09: Checkout & Razorpay Payment Verification', () => {
  it('validates Indian pincodes for delivery availability', () => {
    const ok = checkPincodeServiceability('500033');
    assert.equal(ok.serviceable, true);
    assert.equal(ok.pincode, '500033');

    assert.throws(() => checkPincodeServiceability('00012'), /valid 6-digit/i);
  });

  it('verifies Razorpay payment and webhook HMAC-SHA256 signatures', () => {
    const secret = 'rzp_test_secret_12345';
    const orderId = 'order_RzpTest1';
    const paymentId = 'pay_RzpTest1';

    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
        keySecret: secret,
      }),
      true
    );
    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: 'tampered_sig',
        keySecret: secret,
      }),
      false
    );

    const webhookSecret = 'whsec_test_123';
    const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
    const whSig = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    assert.equal(verifyWebhookSignature(rawBody, whSig, webhookSecret), true);
    assert.equal(verifyWebhookSignature(rawBody, 'bad_sig', webhookSecret), false);
  });

  it('creates server-side Razorpay order, prevents duplicate capture, handles retry & refund', async () => {
    const orders = [
      {
        id: 101,
        order_number: 'ZN-TEST-101',
        user_id: 1,
        total_amount: 583,
        payment_status: 'pending',
        order_status: 'pending',
        prescription_status: 'not_required',
      },
    ];
    const payments = [];
    let nextPayId = 1;

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT id, order_number, total_amount')) {
        return orders.filter((o) => o.order_number === params[0] && o.user_id === params[1]);
      }
      if (q.startsWith('SELECT id, total_amount, payment_status FROM orders')) {
        return orders.filter((o) => o.order_number === params[0]);
      }
      if (q.startsWith('INSERT INTO payments')) {
        const p = {
          id: nextPayId++,
          order_id: params[0],
          razorpay_order_id: params[1],
          razorpay_payment_id: null,
          amount: params[2],
          status: 'created',
        };
        payments.push(p);
        return { insertId: p.id };
      }
      if (q.startsWith('SELECT id, order_id, status FROM payments WHERE razorpay_payment_id = ?')) {
        return payments.filter((p) => p.razorpay_payment_id === params[0]);
      }
      if (q.startsWith('SELECT id, order_id, status FROM payments WHERE razorpay_order_id = ?')) {
        return payments.filter((p) => p.razorpay_order_id === params[0]);
      }
      if (q.startsWith('UPDATE payments SET razorpay_payment_id = ?')) {
        const p = payments.find((x) => x.id === params[3]);
        if (p) {
          p.razorpay_payment_id = params[0];
          p.razorpay_signature = params[1];
          p.payment_method = params[2];
          p.status = 'verified';
        }
        return { affectedRows: 1 };
      }
      if (q.startsWith("UPDATE orders SET payment_status = 'paid'")) {
        const o = orders.find((x) => x.id === params[0]);
        if (o) {
          o.payment_status = 'paid';
          o.order_status = 'confirmed';
        }
        return { affectedRows: 1 };
      }
      if (q.startsWith("SELECT id, razorpay_payment_id, amount FROM payments WHERE order_id = ? AND status = 'verified'")) {
        return payments.filter((p) => p.order_id === params[0] && p.status === 'verified');
      }
      if (q.startsWith("UPDATE payments SET status = 'refunded'")) {
        const p = payments.find((x) => x.id === params[2]);
        if (p) {
          p.status = 'refunded';
          p.refund_id = params[0];
          p.refund_amount = params[1];
        }
        return { affectedRows: 1 };
      }
      if (q.startsWith("UPDATE orders SET payment_status = 'refunded'")) {
        const o = orders.find((x) => x.id === params[0]);
        if (o) o.payment_status = 'refunded';
        return { affectedRows: 1 };
      }
      return [];
    };

    const rzpConfig = {
      keyId: 'rzp_test_key',
      keySecret: 'rzp_test_secret',
      webhookSecret: 'whsec_test',
    };

    const mockRzpClient = () => ({
      orders: {
        create: async ({ amount, receipt }) => ({
          id: `order_mock_${receipt}`,
          amount,
        }),
      },
      payments: {
        refund: async (payId, { amount }) => ({
          id: `rfnd_mock_${payId}`,
          amount,
        }),
      },
    });

    const svc = createPaymentService(mockQuery, mockRzpClient, rzpConfig);

    // 1. Create Razorpay order with server-calculated paise
    const created = await svc.createPaymentOrder(1, 'ZN-TEST-101');
    assert.equal(created.amountPaise, 58300);
    assert.equal(created.keyId, 'rzp_test_key');

    // 2. Verify payment signature
    const sig = crypto
      .createHmac('sha256', rzpConfig.keySecret)
      .update(`${created.razorpayOrderId}|pay_mock_1`)
      .digest('hex');

    const firstVerify = await svc.verifyAndCapturePayment({
      razorpayOrderId: created.razorpayOrderId,
      razorpayPaymentId: 'pay_mock_1',
      razorpaySignature: sig,
      paymentMethod: 'upi',
    });
    assert.equal(firstVerify.verified, true);
    assert.equal(firstVerify.duplicate, false);
    assert.equal(orders[0].payment_status, 'paid');

    // 3. Duplicate verification must be idempotent
    const secondVerify = await svc.verifyAndCapturePayment({
      razorpayOrderId: created.razorpayOrderId,
      razorpayPaymentId: 'pay_mock_1',
      razorpaySignature: sig,
    });
    assert.equal(secondVerify.verified, true);
    assert.equal(secondVerify.duplicate, true);

    // 4. Refund workflow
    const refund = await svc.refundPayment({ orderNumber: 'ZN-TEST-101', reason: 'Customer request' });
    assert.equal(refund.refundAmount, 583);
    assert.equal(orders[0].payment_status, 'refunded');
  });
});
