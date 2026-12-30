import { paymentService } from '../services/paymentService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createPaymentController(svc = paymentService) {
  return {
    async createOrder(req, res, next) {
      try {
        const result = await svc.createPaymentOrder(req.user.id, req.body.orderNumber);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Razorpay payment order created',
          data: result,
        });
      } catch (err) {
        return next(err);
      }
    },

    async verifyPayment(req, res, next) {
      try {
        const result = await svc.verifyAndCapturePayment({
          razorpayOrderId: req.body.razorpay_order_id,
          razorpayPaymentId: req.body.razorpay_payment_id,
          razorpaySignature: req.body.razorpay_signature,
          paymentMethod: req.body.paymentMethod || null,
        });
        return sendSuccess(res, {
          message: 'Payment verified and confirmed',
          data: result,
        });
      } catch (err) {
        return next(err);
      }
    },

    async retryPayment(req, res, next) {
      try {
        const result = await svc.retryPayment(req.user.id, req.body.orderNumber);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Payment retry order created',
          data: result,
        });
      } catch (err) {
        return next(err);
      }
    },

    async webhook(req, res, next) {
      try {
        const rawBody = Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body);
        const signature = req.get('x-razorpay-signature');
        const result = await svc.handleWebhook(rawBody, signature);
        return sendSuccess(res, { message: 'Webhook processed', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async refund(req, res, next) {
      try {
        const result = await svc.refundPayment({
          orderNumber: req.body.orderNumber,
          amount: req.body.amount || null,
          reason: req.body.reason || 'Admin initiated refund',
        });
        return sendSuccess(res, { message: 'Refund processed', data: result });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const paymentController = createPaymentController();
