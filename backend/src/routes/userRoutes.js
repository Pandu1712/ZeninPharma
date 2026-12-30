import { Router } from 'express';
import { userController } from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateAddress, validateProfileUpdate } from '../validators/authValidator.js';

const router = Router();

router.use(requireAuth);

router.patch('/profile', validateProfileUpdate, userController.updateProfile);
router.patch('/account/deactivate', userController.deactivateAccount);

router.get('/addresses', userController.listAddresses);
router.post('/addresses', validateAddress, userController.createAddress);
router.patch('/addresses/:id', validateAddress, userController.updateAddress);
router.delete('/addresses/:id', userController.deleteAddress);

export default router;
