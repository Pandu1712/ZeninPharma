import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { requireAuth, requireRoles } from '../middleware/authMiddleware.js';
import { complianceService } from '../services/complianceService.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const rules = await complianceService.getComplianceRules();
    return sendSuccess(res, { message: 'Compliance rules retrieved', data: rules });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  '/',
  requireAuth,
  requireRoles(ROLES.SUPER_ADMIN),
  async (req, res, next) => {
    try {
      const rules = await complianceService.updateComplianceRules(req.user, req.body, req.ip);
      return sendSuccess(res, { message: 'Compliance rules updated', data: rules });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
