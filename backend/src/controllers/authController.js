import { authService } from '../services/authService.js';
import { userService } from '../services/userService.js';
import { clearAuthCookies, setAuthCookies } from '../utils/authTokens.js';
import { issueCsrfCookie } from '../middleware/csrfMiddleware.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createAuthController(authSvc = authService, userSvc = userService) {
  return {
    getCsrfToken(req, res) {
      const csrfToken = issueCsrfCookie(req, res);
      return sendSuccess(res, {
        message: 'CSRF token issued',
        data: { csrfToken },
      });
    },

    async register(req, res, next) {
      try {
        const result = await authSvc.registerCustomer(req.body, {
          userAgent: req.get('user-agent'),
          ipAddress: req.ip,
        });
        const csrfToken = setAuthCookies(res, result.token);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Registration successful',
          data: {
            user: result.user,
            csrfToken,
            ...(result.verificationToken && { verificationToken: result.verificationToken }),
          },
        });
      } catch (err) {
        return next(err);
      }
    },

    async login(req, res, next) {
      try {
        const result = await authSvc.loginUser(
          { email: req.body.email, password: req.body.password, requireStaff: false },
          { userAgent: req.get('user-agent'), ipAddress: req.ip }
        );
        const csrfToken = setAuthCookies(res, result.token);
        return sendSuccess(res, {
          message: 'Login successful',
          data: { user: result.user, csrfToken },
        });
      } catch (err) {
        return next(err);
      }
    },

    async logout(req, res, next) {
      try {
        await authSvc.logoutSession(req.session?.jti);
        clearAuthCookies(res);
        return sendSuccess(res, { message: 'Logged out successfully' });
      } catch (err) {
        return next(err);
      }
    },

    async me(req, res, next) {
      try {
        const user = await userSvc.getProfile(req.user.id);
        return sendSuccess(res, {
          message: 'Current user fetched',
          data: { user },
        });
      } catch (err) {
        return next(err);
      }
    },

    async forgotPassword(req, res, next) {
      try {
        const result = await authSvc.requestPasswordReset(req.body.email);
        return sendSuccess(res, {
          message: 'If an active account exists for that email, a reset link has been sent.',
          data: result.resetToken ? { resetToken: result.resetToken } : null,
        });
      } catch (err) {
        return next(err);
      }
    },

    async resetPassword(req, res, next) {
      try {
        await authSvc.resetPassword({
          token: req.body.token,
          newPassword: req.body.newPassword,
        });
        clearAuthCookies(res);
        return sendSuccess(res, { message: 'Password reset successful. Please log in again.' });
      } catch (err) {
        return next(err);
      }
    },

    async verifyEmail(req, res, next) {
      try {
        await authSvc.verifyEmail(req.body.token);
        return sendSuccess(res, { message: 'Email verified successfully' });
      } catch (err) {
        return next(err);
      }
    },

    async resendVerification(req, res, next) {
      try {
        const result = await authSvc.resendEmailVerification(req.user.id);
        return sendSuccess(res, {
          message: 'Verification token generated',
          data: result.verificationToken ? { verificationToken: result.verificationToken } : null,
        });
      } catch (err) {
        return next(err);
      }
    },

    async listSessions(req, res, next) {
      try {
        const sessions = await authSvc.listSessions(req.user.id);
        return sendSuccess(res, {
          message: 'Sessions retrieved',
          data: { sessions },
        });
      } catch (err) {
        return next(err);
      }
    },

    async revokeSession(req, res, next) {
      try {
        await authSvc.revokeSession(req.user.id, req.params.sessionId);
        return sendSuccess(res, { message: 'Session revoked' });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const authController = createAuthController();
