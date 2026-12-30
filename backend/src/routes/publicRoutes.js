import { Router } from 'express';
import { orderPublicController } from '../controllers/orderPublicController.js';

const router = Router();

router.post('/newsletter/subscribe', orderPublicController.subscribeNewsletter);
router.post('/contact', orderPublicController.submitContact);

export default router;
