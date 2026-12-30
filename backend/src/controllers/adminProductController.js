import { adminProductService } from '../services/adminProductService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createAdminProductController(svc = adminProductService) {
  return {
    async list(_req, res, next) {
      try {
        const products = await svc.listAllProducts();
        return sendSuccess(res, { message: 'Admin products retrieved', data: { products } });
      } catch (err) {
        return next(err);
      }
    },

    async create(req, res, next) {
      try {
        const product = await svc.createProduct(req.body);
        return sendSuccess(res, { statusCode: 201, message: 'Product created', data: { product } });
      } catch (err) {
        return next(err);
      }
    },

    async update(req, res, next) {
      try {
        const product = await svc.updateProduct(req.params.id, req.body);
        return sendSuccess(res, { message: 'Product updated', data: { product } });
      } catch (err) {
        return next(err);
      }
    },

    async updateStatus(req, res, next) {
      try {
        const result = await svc.updateProductStatus(req.params.id, req.body.status);
        return sendSuccess(res, { message: 'Product status updated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async importCsv(req, res, next) {
      try {
        const result = await svc.importCatalogueCsv(req.body.csv);
        return sendSuccess(res, {
          statusCode: 201,
          message: `Imported ${result.importedCount} draft products`,
          data: result,
        });
      } catch (err) {
        return next(err);
      }
    },

    async exportCsv(_req, res, next) {
      try {
        const csv = await svc.exportCatalogueCsv();
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="zenin-products.csv"');
        return res.status(200).send(csv);
      } catch (err) {
        return next(err);
      }
    },

    async createVariant(req, res, next) {
      try {
        const variant = await svc.createVariant(req.params.productId, req.body);
        return sendSuccess(res, { statusCode: 201, message: 'Variant created', data: { variant } });
      } catch (err) {
        return next(err);
      }
    },

    async updateVariant(req, res, next) {
      try {
        const variant = await svc.updateVariant(
          req.params.productId,
          req.params.variantId,
          req.body
        );
        return sendSuccess(res, { message: 'Variant updated', data: { variant } });
      } catch (err) {
        return next(err);
      }
    },

    async deleteVariant(req, res, next) {
      try {
        await svc.deleteVariant(req.params.productId, req.params.variantId);
        return sendSuccess(res, { message: 'Variant deleted' });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const adminProductController = createAdminProductController();
