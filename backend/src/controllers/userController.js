import { userService } from '../services/userService.js';
import { clearAuthCookies } from '../utils/authTokens.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createUserController(userSvc = userService) {
  return {
    async updateProfile(req, res, next) {
      try {
        const user = await userSvc.updateProfile(req.user.id, req.body);
        return sendSuccess(res, {
          message: 'Profile updated successfully',
          data: { user },
        });
      } catch (err) {
        return next(err);
      }
    },

    async deactivateAccount(req, res, next) {
      try {
        await userSvc.deactivateOwnAccount(req.user.id);
        clearAuthCookies(res);
        return sendSuccess(res, { message: 'Account deactivated successfully' });
      } catch (err) {
        return next(err);
      }
    },

    async listAddresses(req, res, next) {
      try {
        const addresses = await userSvc.listAddresses(req.user.id);
        return sendSuccess(res, {
          message: 'Addresses retrieved',
          data: { addresses },
        });
      } catch (err) {
        return next(err);
      }
    },

    async createAddress(req, res, next) {
      try {
        const address = await userSvc.createAddress(req.user.id, req.body);
        return sendSuccess(res, {
          statusCode: 201,
          message: 'Address added',
          data: { address },
        });
      } catch (err) {
        return next(err);
      }
    },

    async updateAddress(req, res, next) {
      try {
        const address = await userSvc.updateAddress(req.user.id, req.params.id, req.body);
        return sendSuccess(res, {
          message: 'Address updated',
          data: { address },
        });
      } catch (err) {
        return next(err);
      }
    },

    async deleteAddress(req, res, next) {
      try {
        await userSvc.deleteAddress(req.user.id, req.params.id);
        return sendSuccess(res, { message: 'Address deleted' });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const userController = createUserController();
