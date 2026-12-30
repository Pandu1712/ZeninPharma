import { Router } from 'express';
import { adminProductController } from '../controllers/adminProductController.js';
import { ROLES } from '../constants/roles.js';
import { requireAuth, requirePermissions, requireRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRODUCT_MANAGER),
  requirePermissions('products:manage')
);

router.get('/', adminProductController.list);
router.post('/', adminProductController.create);
router.patch('/:id', adminProductController.update);
router.patch('/:id/status', adminProductController.updateStatus);
router.post('/import', adminProductController.importCsv);
router.get('/export', adminProductController.exportCsv);
router.post('/:productId/variants', adminProductController.createVariant);
router.patch('/:productId/variants/:variantId', adminProductController.updateVariant);
router.delete('/:productId/variants/:variantId', adminProductController.deleteVariant);

export default router;
