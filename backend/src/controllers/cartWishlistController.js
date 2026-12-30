import { cartWishlistService } from '../services/cartWishlistService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createCartWishlistController(svc = cartWishlistService) {
  return {
    async getCart(req, res, next) {
      try {
        const cart = await svc.getCart(req.user.id);
        return sendSuccess(res, { message: 'Cart retrieved', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async addCartItem(req, res, next) {
      try {
        const cart = await svc.addToCart(
          req.user.id,
          req.body.productId,
          req.body.quantity,
          req.body.variantId || null
        );
        return sendSuccess(res, { statusCode: 201, message: 'Item added to cart', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async updateCartItem(req, res, next) {
      try {
        const cart = await svc.updateCartQuantity(
          req.user.id,
          req.params.productId,
          req.body.quantity,
          req.body.variantId || req.query.variantId || null
        );
        return sendSuccess(res, { message: 'Cart updated', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async removeCartItem(req, res, next) {
      try {
        const cart = await svc.removeFromCart(
          req.user.id,
          req.params.productId,
          req.query.variantId || null
        );
        return sendSuccess(res, { message: 'Item removed from cart', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async applyCoupon(req, res, next) {
      try {
        const cart = await svc.applyCoupon(req.user.id, req.body.code);
        return sendSuccess(res, { message: 'Coupon applied', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async removeCoupon(req, res, next) {
      try {
        const cart = await svc.removeCoupon(req.user.id);
        return sendSuccess(res, { message: 'Coupon removed', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async mergeGuestCart(req, res, next) {
      try {
        const cart = await svc.mergeGuestCart(req.user.id, req.body.items || []);
        return sendSuccess(res, { message: 'Guest cart merged', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async validateCart(req, res, next) {
      try {
        const cart = await svc.validateForCheckout(req.user.id);
        return sendSuccess(res, { message: 'Cart validated for checkout', data: cart });
      } catch (err) {
        return next(err);
      }
    },

    async getWishlist(req, res, next) {
      try {
        const items = await svc.getWishlist(req.user.id);
        return sendSuccess(res, { message: 'Wishlist retrieved', data: { items } });
      } catch (err) {
        return next(err);
      }
    },

    async addWishlistItem(req, res, next) {
      try {
        const items = await svc.addToWishlist(req.user.id, req.params.productId);
        return sendSuccess(res, { statusCode: 201, message: 'Added to wishlist', data: { items } });
      } catch (err) {
        return next(err);
      }
    },

    async removeWishlistItem(req, res, next) {
      try {
        const items = await svc.removeFromWishlist(req.user.id, req.params.productId);
        return sendSuccess(res, { message: 'Removed from wishlist', data: { items } });
      } catch (err) {
        return next(err);
      }
    },

    async moveWishlistToCart(req, res, next) {
      try {
        const result = await svc.moveWishlistToCart(
          req.user.id,
          req.params.productId,
          req.body?.variantId || null
        );
        return sendSuccess(res, { message: 'Moved item to cart', data: result });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const cartWishlistController = createCartWishlistController();
