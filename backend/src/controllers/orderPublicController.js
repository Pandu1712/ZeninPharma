import { orderPublicService } from '../services/orderPublicService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createOrderPublicController(svc = orderPublicService) {
  return {
    checkServiceability(req, res, next) {
      try {
        const result = svc.checkDeliveryAvailability(req.params.pincode);
        return sendSuccess(res, { message: 'Serviceability checked', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async listOrders(req, res, next) {
      try {
        const orders = await svc.listUserOrders(req.user.id);
        return sendSuccess(res, { message: 'Orders retrieved', data: { orders } });
      } catch (err) {
        return next(err);
      }
    },

    async getOrder(req, res, next) {
      try {
        const order = await svc.getOrderByNumber(req.user.id, req.params.orderNumber);
        return sendSuccess(res, { message: 'Order retrieved', data: { order } });
      } catch (err) {
        return next(err);
      }
    },

    async trackOrder(req, res, next) {
      try {
        const tracking = await svc.trackOrder(req.params.orderNumber);
        return sendSuccess(res, { message: 'Order tracking retrieved', data: { tracking } });
      } catch (err) {
        return next(err);
      }
    },

    async createOrder(req, res, next) {
      try {
        const order = await svc.createOrderFromCart(req.user.id, {
          addressId: req.body.addressId,
          billingAddressId: req.body.billingAddressId || null,
          prescriptionReference: req.body.prescriptionReference || null,
        });
        return sendSuccess(res, { statusCode: 201, message: 'Order placed', data: { order } });
      } catch (err) {
        return next(err);
      }
    },

    async requestCancellation(req, res, next) {
      try {
        const result = await svc.requestCancellation(
          req.user.id,
          req.params.orderNumber,
          req.body.reason
        );
        return sendSuccess(res, { message: 'Cancellation requested', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async requestReturn(req, res, next) {
      try {
        const result = await svc.requestReturn(
          req.user.id,
          req.params.orderNumber,
          req.body.reason
        );
        return sendSuccess(res, { message: 'Return requested', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async downloadInvoice(req, res, next) {
      try {
        const { invoiceNumber, html } = await svc.getCustomerInvoice(
          req.user.id,
          req.params.orderNumber
        );
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${invoiceNumber}.html"`);
        return res.status(200).send(html);
      } catch (err) {
        return next(err);
      }
    },

    async subscribeNewsletter(req, res, next) {
      try {
        const result = await svc.subscribeNewsletter(req.body.email);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Subscribed to Zenin Pharmaceuticals updates',
          data: result,
        });
      } catch (err) {
        return next(err);
      }
    },

    async submitContact(req, res, next) {
      try {
        await svc.submitContactInquiry(req.body);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Your inquiry has been received. Our team will respond shortly.',
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const orderPublicController = createOrderPublicController();
