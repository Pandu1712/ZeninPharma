import { Router } from 'express';
import { cartWishlistController } from '../controllers/cartWishlistController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', cartWishlistController.getCart);
router.post('/items', cartWishlistController.addCartItem);
router.patch('/items/:productId', cartWishlistController.updateCartItem);
router.delete('/items/:productId', cartWishlistController.removeCartItem);
router.post('/coupon', cartWishlistController.applyCoupon);
router.delete('/coupon', cartWishlistController.removeCoupon);
router.post('/merge', cartWishlistController.mergeGuestCart);
router.post('/validate', cartWishlistController.validateCart);

export default router;
