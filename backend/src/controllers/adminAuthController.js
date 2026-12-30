import { authService } from '../services/authService.js';
import { userService } from '../services/userService.js';
import { clearAuthCookies, setAuthCookies } from '../utils/authTokens.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createAdminAuthController(authSvc = authService, userSvc = userService) {
  return {
    async login(req, res, next) {
      try {
        const result = await authSvc.loginUser(
          { email: req.body.email, password: req.body.password, requireStaff: true },
          { userAgent: req.get('user-agent'), ipAddress: req.ip }
        );
        const csrfToken = setAuthCookies(res, result.token);
        return sendSuccess(res, {
          message: 'Admin login successful',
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
        return sendSuccess(res, { message: 'Admin logged out successfully' });
      } catch (err) {
        return next(err);
      }
    },

    async listUsers(_req, res, next) {
      try {
        const users = await userSvc.adminListUsers();
        return sendSuccess(res, {
          message: 'Users retrieved',
          data: { users },
        });
      } catch (err) {
        return next(err);
      }
    },

    async createUser(req, res, next) {
      try {
        const user = await userSvc.adminCreateUser(req.user.role, req.body);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Staff/User account created',
          data: { user },
        });
      } catch (err) {
        return next(err);
      }
    },

    async updateUserStatus(req, res, next) {
      try {
        const user = await userSvc.adminUpdateUserStatus(
          req.user.id,
          req.params.id,
          req.body.isActive
        );
        return sendSuccess(res, {
          message: `Account ${req.body.isActive ? 'activated' : 'deactivated'}`,
          data: { user },
        });
      } catch (err) {
        return next(err);
      }
    },

    async updateUserRole(req, res, next) {
      try {
        const user = await userSvc.adminUpdateUserRole(
          req.user.id,
          req.user.role,
          req.params.id,
          req.body.role
        );
        return sendSuccess(res, {
          message: 'User role updated',
          data: { user },
        });
      } catch (err) {
        return next(err);
      }
    },

    async listUserSessions(req, res, next) {
      try {
        const sessions = await authSvc.listSessions(req.params.id);
        return sendSuccess(res, {
          message: 'User sessions retrieved',
          data: { sessions },
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const adminAuthController = createAdminAuthController();
