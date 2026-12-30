import { Router } from 'express';
import { catalogueController } from '../controllers/catalogueController.js';

const router = Router();

router.get('/categories', catalogueController.listCategories);
router.get('/categories/:slug', catalogueController.getCategory);
router.get('/products', catalogueController.listProducts);
router.get('/products/:slug', catalogueController.getProduct);

export default router;
