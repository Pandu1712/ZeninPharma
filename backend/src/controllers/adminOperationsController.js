import { adminAnalyticsService } from '../services/adminAnalyticsService.js';
import { adminOperationsService } from '../services/adminOperationsService.js';
import { batchInventoryService } from '../services/batchInventoryService.js';
import { auditService } from '../services/auditService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createAdminOperationsController(
  analyticsSvc = adminAnalyticsService,
  opsSvc = adminOperationsService,
  auditSvc = auditService,
  batchSvc = batchInventoryService
) {
  return {
    async getAnalytics(_req, res, next) {
      try {
        const data = await analyticsSvc.getDashboardAnalytics();
        return sendSuccess(res, { message: 'Analytics retrieved', data });
      } catch (err) {
        return next(err);
      }
    },

    async getInventory(_req, res, next) {
      try {
        const data = await opsSvc.getInventoryOverview();
        return sendSuccess(res, { message: 'Inventory retrieved', data });
      } catch (err) {
        return next(err);
      }
    },

    async recordStockMovement(req, res, next) {
      try {
        const result = await opsSvc.recordStockMovement(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Stock movement recorded', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async listCategories(_req, res, next) {
      try {
        const categories = await opsSvc.listCategories();
        return sendSuccess(res, { message: 'Categories retrieved', data: { categories } });
      } catch (err) {
        return next(err);
      }
    },

    async createCategory(req, res, next) {
      try {
        const category = await opsSvc.createCategory(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Category created', data: { category } });
      } catch (err) {
        return next(err);
      }
    },

    async listBrands(_req, res, next) {
      try {
        const brands = await opsSvc.listBrands();
        return sendSuccess(res, { message: 'Brands retrieved', data: { brands } });
      } catch (err) {
        return next(err);
      }
    },

    async createBrand(req, res, next) {
      try {
        const brand = await opsSvc.createBrand(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Brand created', data: { brand } });
      } catch (err) {
        return next(err);
      }
    },

    async listCoupons(_req, res, next) {
      try {
        const coupons = await opsSvc.listCoupons();
        return sendSuccess(res, { message: 'Coupons retrieved', data: { coupons } });
      } catch (err) {
        return next(err);
      }
    },

    async createCoupon(req, res, next) {
      try {
        const coupon = await opsSvc.createCoupon(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Coupon created', data: { coupon } });
      } catch (err) {
        return next(err);
      }
    },

    async listReviews(_req, res, next) {
      try {
        const reviews = await opsSvc.listReviews();
        return sendSuccess(res, { message: 'Reviews retrieved', data: { reviews } });
      } catch (err) {
        return next(err);
      }
    },

    async approveReview(req, res, next) {
      try {
        await opsSvc.approveReview(req.user, req.params.id, req.body.isApproved, req.ip);
        return sendSuccess(res, { message: 'Review moderated' });
      } catch (err) {
        return next(err);
      }
    },

    async listBanners(_req, res, next) {
      try {
        const banners = await opsSvc.listBanners();
        return sendSuccess(res, { message: 'Banners retrieved', data: { banners } });
      } catch (err) {
        return next(err);
      }
    },

    async createBanner(req, res, next) {
      try {
        const banner = await opsSvc.createBanner(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Banner created', data: { banner } });
      } catch (err) {
        return next(err);
      }
    },

    async listPayments(_req, res, next) {
      try {
        const payments = await opsSvc.listPayments();
        return sendSuccess(res, { message: 'Payments retrieved', data: { payments } });
      } catch (err) {
        return next(err);
      }
    },

    async listCustomers(_req, res, next) {
      try {
        const customers = await opsSvc.listCustomers();
        return sendSuccess(res, { message: 'Customers retrieved', data: { customers } });
      } catch (err) {
        return next(err);
      }
    },

    async getSettings(_req, res, next) {
      try {
        const settings = await opsSvc.getSettings();
        return sendSuccess(res, { message: 'Settings retrieved', data: { settings } });
      } catch (err) {
        return next(err);
      }
    },

    async updateSettings(req, res, next) {
      try {
        const settings = await opsSvc.updateSettings(req.user, req.body, req.ip);
        return sendSuccess(res, { message: 'Settings updated', data: { settings } });
      } catch (err) {
        return next(err);
      }
    },

    async listAuditLogs(req, res, next) {
      try {
        const logs = await auditSvc.listAuditLogs(req.query.limit);
        return sendSuccess(res, { message: 'Audit logs retrieved', data: { logs } });
      } catch (err) {
        return next(err);
      }
    },

    async listBatches(_req, res, next) {
      try {
        const batches = await batchSvc.listBatches();
        return sendSuccess(res, { message: 'Batches retrieved', data: { batches } });
      } catch (err) {
        return next(err);
      }
    },

    async adjustBatch(req, res, next) {
      try {
        const result = await batchSvc.adjustBatch(req.user, req.params.batchId, req.body, req.ip);
        return sendSuccess(res, { message: 'Batch updated', data: result });
      } catch (err) {
        return next(err);
      }
    },

    async listSuppliers(_req, res, next) {
      try {
        const suppliers = await batchSvc.listSuppliers();
        return sendSuccess(res, { message: 'Suppliers retrieved', data: { suppliers } });
      } catch (err) {
        return next(err);
      }
    },

    async createSupplier(req, res, next) {
      try {
        const supplier = await batchSvc.createSupplier(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Supplier created', data: { supplier } });
      } catch (err) {
        return next(err);
      }
    },

    async listPurchases(_req, res, next) {
      try {
        const purchases = await batchSvc.listPurchaseEntries();
        return sendSuccess(res, { message: 'Purchase entries retrieved', data: { purchases } });
      } catch (err) {
        return next(err);
      }
    },

    async createPurchase(req, res, next) {
      try {
        const entry = await batchSvc.createPurchaseEntry(req.user, req.body, req.ip);
        return sendSuccess(res, { statusCode: 201, message: 'Purchase entry recorded', data: entry });
      } catch (err) {
        return next(err);
      }
    },

    async getInventoryAlerts(_req, res, next) {
      try {
        const alerts = await batchSvc.getInventoryAlerts();
        return sendSuccess(res, { message: 'Inventory alerts retrieved', data: alerts });
      } catch (err) {
        return next(err);
      }
    },

    async getInventoryReport(_req, res, next) {
      try {
        const report = await batchSvc.getInventoryReport();
        return sendSuccess(res, { message: 'Inventory report retrieved', data: { report } });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const adminOperationsController = createAdminOperationsController();
