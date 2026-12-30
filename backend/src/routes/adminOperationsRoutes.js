import { Router } from 'express';
import { adminOperationsController } from '../controllers/adminOperationsController.js';
import { ROLES, STAFF_ROLES } from '../constants/roles.js';
import { requireAuth, requirePermissions, requireRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireRoles(...STAFF_ROLES));

router.get('/analytics', adminOperationsController.getAnalytics);

router.get(
  '/inventory',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER, ROLES.PRODUCT_MANAGER),
  requirePermissions('inventory:manage'),
  adminOperationsController.getInventory
);
router.post(
  '/inventory/movements',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  requirePermissions('inventory:manage'),
  adminOperationsController.recordStockMovement
);

router.get(
  '/batches',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER, ROLES.PRODUCT_MANAGER),
  adminOperationsController.listBatches
);
router.post(
  '/batches/:batchId/adjust',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  requirePermissions('inventory:manage'),
  adminOperationsController.adjustBatch
);
router.get(
  '/suppliers',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  adminOperationsController.listSuppliers
);
router.post(
  '/suppliers',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  adminOperationsController.createSupplier
);
router.get(
  '/purchases',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  adminOperationsController.listPurchases
);
router.post(
  '/purchases',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  adminOperationsController.createPurchase
);
router.get(
  '/inventory/alerts',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  adminOperationsController.getInventoryAlerts
);
router.get(
  '/inventory/report',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.INVENTORY_MANAGER),
  adminOperationsController.getInventoryReport
);

router.get('/categories', adminOperationsController.listCategories);
router.post(
  '/categories',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRODUCT_MANAGER),
  adminOperationsController.createCategory
);

router.get('/brands', adminOperationsController.listBrands);
router.post(
  '/brands',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRODUCT_MANAGER),
  adminOperationsController.createBrand
);

router.get('/coupons', adminOperationsController.listCoupons);
router.post(
  '/coupons',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  adminOperationsController.createCoupon
);

router.get('/reviews', adminOperationsController.listReviews);
router.patch(
  '/reviews/:id',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CUSTOMER_SUPPORT),
  adminOperationsController.approveReview
);

router.get('/banners', adminOperationsController.listBanners);
router.post(
  '/banners',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.PRODUCT_MANAGER),
  adminOperationsController.createBanner
);

router.get(
  '/payments',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.ORDER_MANAGER),
  adminOperationsController.listPayments
);

router.get(
  '/customers',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CUSTOMER_SUPPORT),
  requirePermissions('users:read'),
  adminOperationsController.listCustomers
);

router.get(
  '/settings',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  adminOperationsController.getSettings
);
router.patch(
  '/settings',
  requireRoles(ROLES.SUPER_ADMIN),
  adminOperationsController.updateSettings
);

router.get(
  '/audit-logs',
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  adminOperationsController.listAuditLogs
);

export default router;
