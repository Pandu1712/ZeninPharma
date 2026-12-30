import { query } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { slugify } from './adminProductService.js';
import { createAuditService } from './auditService.js';

export function createAdminOperationsService(dbQuery = query) {
  const audit = createAuditService(dbQuery);

  return {
    // --- Inventory & Batches ---
    async getInventoryOverview() {
      const items = await dbQuery(
        `SELECT i.id, i.product_id AS productId, p.sku, p.name, i.batch_number AS batchNumber,
                i.quantity_available AS quantityAvailable, i.reorder_level AS reorderLevel,
                i.expiry_date AS expiryDate, i.updated_at AS updatedAt
         FROM inventory i
         INNER JOIN products p ON p.id = i.product_id
         ORDER BY i.quantity_available ASC`
      );
      const history = await dbQuery(
        `SELECT m.id, p.sku, p.name, m.batch_number AS batchNumber, m.movement_type AS movementType,
                m.quantity, m.supplier_name AS supplierName, m.supplier_contact AS supplierContact,
                m.expiry_date AS expiryDate, m.notes, m.created_at AS createdAt
         FROM inventory_movements m
         INNER JOIN products p ON p.id = m.product_id
         ORDER BY m.created_at DESC
         LIMIT 50`
      );
      return { items, history };
    },

    async recordStockMovement(actor, data, ipAddress = null) {
      const { productId, movementType, quantity, batchNumber, supplierName, supplierContact, expiryDate, notes } = data;
      const qty = Number(quantity);
      if (!productId || !['STOCK_IN', 'STOCK_OUT', 'ADJUSTMENT'].includes(movementType) || !Number.isInteger(qty) || qty <= 0) {
        throw new AppError('Valid productId, movementType, and positive integer quantity are required', 400);
      }

      const invRows = await dbQuery('SELECT quantity_available FROM inventory WHERE product_id = ? LIMIT 1', [productId]);
      if (invRows.length === 0) throw new AppError('Inventory record not found for product', 404);

      const currentQty = Number(invRows[0].quantity_available);
      const nextQty =
        movementType === 'STOCK_IN'
          ? currentQty + qty
          : movementType === 'STOCK_OUT'
            ? currentQty - qty
            : qty;

      if (nextQty < 0) {
        throw new AppError(`Cannot stock out ${qty}; only ${currentQty} available`, 400);
      }

      await dbQuery(
        `UPDATE inventory
         SET quantity_available = ?,
             batch_number = COALESCE(?, batch_number),
             expiry_date = COALESCE(?, expiry_date)
         WHERE product_id = ?`,
        [nextQty, batchNumber || null, expiryDate || null, productId]
      );

      await dbQuery(
        `INSERT INTO inventory_movements (
          product_id, batch_number, movement_type, quantity, supplier_name, supplier_contact, expiry_date, notes, actor_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productId,
          batchNumber || null,
          movementType,
          qty,
          supplierName || null,
          supplierContact || null,
          expiryDate || null,
          notes || null,
          actor?.id || null,
        ]
      );

      await audit.recordAuditLog({
        actor,
        action: `INVENTORY_${movementType}`,
        entityType: 'product',
        entityId: productId,
        details: { quantity: qty, previousQty: currentQty, nextQty, batchNumber },
        ipAddress,
      });

      return { productId, previousQty: currentQty, quantityAvailable: nextQty };
    },

    // --- Categories & Brands ---
    async listCategories() {
      return dbQuery('SELECT * FROM categories ORDER BY sort_order ASC, name ASC');
    },
    async createCategory(actor, { name, description, sortOrder = 0 }, ipAddress = null) {
      if (!name) throw new AppError('Category name is required', 400);
      const slug = slugify(name);
      const res = await dbQuery(
        'INSERT INTO categories (name, slug, description, sort_order) VALUES (?, ?, ?, ?)',
        [String(name).trim(), slug, description || null, Number(sortOrder)]
      );
      await audit.recordAuditLog({
        actor,
        action: 'CATEGORY_CREATE',
        entityType: 'category',
        entityId: res.insertId,
        details: { name, slug },
        ipAddress,
      });
      return { id: res.insertId, name, slug };
    },

    async listBrands() {
      return dbQuery('SELECT * FROM brands ORDER BY name ASC');
    },
    async createBrand(actor, { name, description }, ipAddress = null) {
      if (!name) throw new AppError('Brand name is required', 400);
      const slug = slugify(name);
      const res = await dbQuery(
        'INSERT INTO brands (name, slug, description) VALUES (?, ?, ?)',
        [String(name).trim(), slug, description || null]
      );
      await audit.recordAuditLog({
        actor,
        action: 'BRAND_CREATE',
        entityType: 'brand',
        entityId: res.insertId,
        details: { name },
        ipAddress,
      });
      return { id: res.insertId, name, slug };
    },

    // --- Coupons ---
    async listCoupons() {
      return dbQuery('SELECT * FROM coupons ORDER BY created_at DESC');
    },
    async createCoupon(actor, data, ipAddress = null) {
      if (!data.code || !data.discountValue) {
        throw new AppError('Coupon code and discountValue are required', 400);
      }
      const code = String(data.code).trim().toUpperCase();
      const res = await dbQuery(
        `INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, max_discount_amount, is_active)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [
          code,
          data.discountType === 'flat' ? 'flat' : 'percent',
          Number(data.discountValue),
          Number(data.minOrderAmount || 0),
          data.maxDiscountAmount ? Number(data.maxDiscountAmount) : null,
        ]
      );
      await audit.recordAuditLog({
        actor,
        action: 'COUPON_CREATE',
        entityType: 'coupon',
        entityId: res.insertId,
        details: { code },
        ipAddress,
      });
      return { id: res.insertId, code };
    },

    // --- Reviews, Banners & Payments ---
    async listReviews() {
      return dbQuery(
        `SELECT r.*, p.name AS productName, u.full_name AS customerName
         FROM product_reviews r
         INNER JOIN products p ON p.id = r.product_id
         INNER JOIN users u ON u.id = r.user_id
         ORDER BY r.created_at DESC`
      );
    },
    async approveReview(actor, id, isApproved, ipAddress = null) {
      await dbQuery('UPDATE product_reviews SET is_approved = ? WHERE id = ?', [
        isApproved ? 1 : 0,
        id,
      ]);
      await audit.recordAuditLog({
        actor,
        action: 'REVIEW_MODERATE',
        entityType: 'review',
        entityId: id,
        details: { isApproved },
        ipAddress,
      });
    },

    async listBanners() {
      return dbQuery('SELECT * FROM banners ORDER BY sort_order ASC, created_at DESC');
    },
    async createBanner(actor, data, ipAddress = null) {
      if (!data.title) throw new AppError('Banner title is required', 400);
      const res = await dbQuery(
        'INSERT INTO banners (title, subtitle, image_url, link_url, sort_order) VALUES (?, ?, ?, ?, ?)',
        [data.title, data.subtitle || null, data.imageUrl || null, data.linkUrl || null, Number(data.sortOrder || 0)]
      );
      await audit.recordAuditLog({
        actor,
        action: 'BANNER_CREATE',
        entityType: 'banner',
        entityId: res.insertId,
        details: { title: data.title },
        ipAddress,
      });
      return { id: res.insertId, title: data.title };
    },

    async listPayments() {
      return dbQuery(
        `SELECT pay.id, o.order_number AS orderNumber, pay.razorpay_order_id AS razorpayOrderId,
                pay.razorpay_payment_id AS razorpayPaymentId, pay.payment_method AS paymentMethod,
                pay.amount, pay.status, pay.refund_id AS refundId, pay.refund_amount AS refundAmount,
                pay.created_at AS createdAt
         FROM payments pay
         INNER JOIN orders o ON o.id = pay.order_id
         ORDER BY pay.created_at DESC`
      );
    },

    async listCustomers() {
      return dbQuery(
        `SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.is_active AS isActive,
                u.created_at AS createdAt, COUNT(o.id) AS orderCount
         FROM users u
         LEFT JOIN orders o ON o.user_id = u.id
         WHERE u.role = 'CUSTOMER'
         GROUP BY u.id
         ORDER BY u.created_at DESC`
      );
    },

    // --- Settings (Website / SEO / Privacy) ---
    async getSettings() {
      const rows = await dbQuery('SELECT setting_key AS settingKey, setting_value AS settingValue, description FROM settings');
      return rows;
    },

    async updateSettings(actor, updates = {}, ipAddress = null) {
      for (const [key, val] of Object.entries(updates)) {
        await dbQuery(
          `INSERT INTO settings (setting_key, setting_value)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [String(key), String(val ?? '')]
        );
      }
      await audit.recordAuditLog({
        actor,
        action: 'SETTINGS_UPDATE',
        entityType: 'settings',
        details: { keys: Object.keys(updates) },
        ipAddress,
      });
      return this.getSettings();
    },
  };
}

export const adminOperationsService = createAdminOperationsService();
