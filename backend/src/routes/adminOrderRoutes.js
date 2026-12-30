import { Router } from 'express';
import { adminOrderController } from '../controllers/adminOrderController.js';
import { ROLES } from '../constants/roles.js';
import { requireAuth, requireRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ORDER_MANAGER, ROLES.CUSTOMER_SUPPORT)
);

router.get('/', adminOrderController.listOrders);
router.patch('/:orderNumber/status', adminOrderController.updateStatus);
router.patch('/:orderNumber/prescription', adminOrderController.verifyPrescription);
router.patch('/:orderNumber/cancellation', adminOrderController.handleCancellation);
router.patch('/:orderNumber/return', adminOrderController.handleReturn);
router.get('/:orderNumber/invoice', adminOrderController.generateInvoice);

// Shiprocket Logistics Controls
router.get('/shiprocket/serviceability/:pincode', adminOrderController.checkServiceability);
router.post('/:orderNumber/shiprocket/create', adminOrderController.createShipment);
router.post('/:orderNumber/shiprocket/awb', adminOrderController.assignAwb);
router.post('/:orderNumber/shiprocket/label', adminOrderController.generateLabel);
router.post('/:orderNumber/shiprocket/pickup', adminOrderController.requestPickup);
router.post('/:orderNumber/shiprocket/sync', adminOrderController.syncTracking);

export default router;
