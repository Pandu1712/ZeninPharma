import { Router } from 'express';
import { adminAuthController } from '../controllers/adminAuthController.js';
import { ROLES, STAFF_ROLES } from '../constants/roles.js';
import { requireAuth, requirePermissions, requireRoles } from '../middleware/authMiddleware.js';
import { loginRateLimiter } from '../middleware/rateLimiter.js';
import {
  validateAdminCreateUser,
  validateLogin,
  validateRoleUpdate,
  validateStatusUpdate,
} from '../validators/authValidator.js';

const router = Router();

// Admin / Staff login (no public admin registration)
router.post('/auth/login', loginRateLimiter, validateLogin, adminAuthController.login);
router.post('/auth/logout', requireAuth, requireRoles(...STAFF_ROLES), adminAuthController.logout);

// Protected Admin User & Session Management
router.get(
  '/users',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.CUSTOMER_SUPPORT),
  requirePermissions('users:read'),
  adminAuthController.listUsers
);

router.post(
  '/users',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  requirePermissions('users:manage_staff'),
  validateAdminCreateUser,
  adminAuthController.createUser
);

router.patch(
  '/users/:id/status',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  requirePermissions('users:manage_status'),
  validateStatusUpdate,
  adminAuthController.updateUserStatus
);

router.patch(
  '/users/:id/role',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  validateRoleUpdate,
  adminAuthController.updateUserRole
);

router.get(
  '/users/:id/sessions',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  adminAuthController.listUserSessions
);

export default router;
