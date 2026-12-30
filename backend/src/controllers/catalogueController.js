import { catalogueService } from '../services/catalogueService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createCatalogueController(svc = catalogueService) {
  return {
    async listCategories(_req, res, next) {
      try {
        const categories = await svc.listCategories();
        return sendSuccess(res, {
          message: 'Categories retrieved',
          data: { categories },
        });
      } catch (err) {
        return next(err);
      }
    },

    async getCategory(req, res, next) {
      try {
        const category = await svc.getCategoryBySlug(req.params.slug);
        return sendSuccess(res, {
          message: 'Category retrieved',
          data: { category },
        });
      } catch (err) {
        return next(err);
      }
    },

    async listProducts(req, res, next) {
      try {
        const result = await svc.listProducts({
          q: req.query.q,
          category: req.query.category,
          form: req.query.form,
          minPrice: req.query.minPrice,
          maxPrice: req.query.maxPrice,
          featured: req.query.featured === 'true',
          bestseller: req.query.bestseller === 'true',
          newArrival: req.query.newArrival === 'true',
          herbal: req.query.herbal === 'true',
          sort: req.query.sort,
          page: req.query.page,
          limit: req.query.limit,
        });
        return sendSuccess(res, {
          message: 'Products retrieved',
          data: result,
        });
      } catch (err) {
        return next(err);
      }
    },

    async getProduct(req, res, next) {
      try {
        const product = await svc.getProductBySlug(req.params.slug);
        return sendSuccess(res, {
          message: 'Product retrieved',
          data: { product },
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const catalogueController = createCatalogueController();
