import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';
import { ROLES } from '../constants/roles.js';
import { requireAuth, requireRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/create-order', requireAuth, paymentController.createOrder);
router.post('/verify', requireAuth, paymentController.verifyPayment);
router.post('/retry', requireAuth, paymentController.retryPayment);

router.post(
  '/refund',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ORDER_MANAGER),
  paymentController.refund
);

export default router;
