import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { loginRateLimiter } from '../middleware/rateLimiter.js';
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
  validateVerifyEmail,
} from '../validators/authValidator.js';

const router = Router();

router.get('/csrf-token', authController.getCsrfToken);
router.post('/register', loginRateLimiter, validateRegister, authController.register);
router.post('/login', loginRateLimiter, validateLogin, authController.login);
router.post('/logout', requireAuth, authController.logout);
router.get('/me', requireAuth, authController.me);

router.post(
  '/forgot-password',
  loginRateLimiter,
  validateForgotPassword,
  authController.forgotPassword
);
router.post('/reset-password', loginRateLimiter, validateResetPassword, authController.resetPassword);
router.post('/verify-email', validateVerifyEmail, authController.verifyEmail);
router.post('/resend-verification', requireAuth, authController.resendVerification);

router.get('/sessions', requireAuth, authController.listSessions);
router.delete('/sessions/:sessionId', requireAuth, authController.revokeSession);

export default router;
