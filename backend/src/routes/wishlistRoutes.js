import { Router } from 'express';
import { cartWishlistController } from '../controllers/cartWishlistController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', cartWishlistController.getWishlist);
router.post('/:productId', cartWishlistController.addWishlistItem);
router.delete('/:productId', cartWishlistController.removeWishlistItem);
router.post('/:productId/move-to-cart', cartWishlistController.moveWishlistToCart);

export default router;
