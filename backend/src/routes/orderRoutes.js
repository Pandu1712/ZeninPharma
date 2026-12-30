import { Router } from 'express';
import { orderPublicController } from '../controllers/orderPublicController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/serviceability/:pincode', orderPublicController.checkServiceability);
router.get('/track/:orderNumber', orderPublicController.trackOrder);

router.use(requireAuth);
router.get('/', orderPublicController.listOrders);
router.get('/:orderNumber', orderPublicController.getOrder);
router.get('/:orderNumber/invoice', orderPublicController.downloadInvoice);
router.post('/', orderPublicController.createOrder);
router.post('/:orderNumber/cancel', orderPublicController.requestCancellation);
router.post('/:orderNumber/return', orderPublicController.requestReturn);

export default router;
