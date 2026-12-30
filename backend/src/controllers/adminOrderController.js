import { adminOrderService } from '../services/adminOrderService.js';
import { shiprocketService } from '../services/shiprocketService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createAdminOrderController(
  orderSvc = adminOrderService,
  srSvc = shiprocketService
) {
  return {
    async listOrders(req, res, next) {
      try {
        const orders = await orderSvc.listOrders({
          orderNumber: req.query.orderNumber,
          paymentStatus: req.query.paymentStatus,
          orderStatus: req.query.orderStatus,
          startDate: req.query.startDate,
          endDate: req.query.endDate,
        });
        return sendSuccess(res, { message: 'Orders retrieved', data: { orders } });
      } catch (err) {
        return next(err);
      }
    },

    async updateStatus(req, res, next) {
      try {
        const result = await orderSvc.updateOrderStatus(req.params.orderNumber, req.body.status);
        return sendSuccess(res, { message: 'Order status updated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async verifyPrescription(req, res, next) {
      try {
        const result = await orderSvc.verifyPrescription(
          req.params.orderNumber,
          req.body.decision
        );
        return sendSuccess(res, { message: 'Prescription verification updated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async handleCancellation(req, res, next) {
      try {
        const result = await orderSvc.handleCancellation(
          req.params.orderNumber,
          req.body.decision
        );
        return sendSuccess(res, { message: 'Cancellation request updated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async handleReturn(req, res, next) {
      try {
        const result = await orderSvc.handleReturn(req.params.orderNumber, req.body.decision);
        return sendSuccess(res, { message: 'Return request updated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async generateInvoice(req, res, next) {
      try {
        const { invoiceNumber, html } = await orderSvc.generateInvoice(req.params.orderNumber);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${invoiceNumber}.html"`);
        return res.status(200).send(html);
      } catch (err) {
        return next(err);
      }
    },

    async checkServiceability(req, res, next) {
      try {
        const result = await srSvc.checkServiceability({
          deliveryPincode: req.params.pincode,
          weightKg: req.query.weight || 0.5,
        });
        return sendSuccess(res, { message: 'Shiprocket serviceability checked', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async createShipment(req, res, next) {
      try {
        const result = await srSvc.createShipment(req.params.orderNumber);
        return sendSuccess(res, { statusCode: 201, message: 'Shipment created', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async assignAwb(req, res, next) {
      try {
        const result = await srSvc.assignAwb(req.params.orderNumber, req.body.courierCompanyId);
        return sendSuccess(res, { message: 'AWB assigned', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async generateLabel(req, res, next) {
      try {
        const result = await srSvc.generateLabel(req.params.orderNumber);
        return sendSuccess(res, { message: 'Shipping label generated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async requestPickup(req, res, next) {
      try {
        const result = await srSvc.requestPickup(req.params.orderNumber);
        return sendSuccess(res, { message: 'Pickup scheduled', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async syncTracking(req, res, next) {
      try {
        const result = await srSvc.trackShipment(req.params.orderNumber);
        return sendSuccess(res, { message: 'Tracking synced', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async shiprocketWebhook(req, res, next) {
      try {
        const token = req.get('x-api-key');
        const result = await srSvc.handleWebhook(req.body, token);
        return sendSuccess(res, { message: 'Shiprocket webhook processed', data: result });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const adminOrderController = createAdminOrderController();
