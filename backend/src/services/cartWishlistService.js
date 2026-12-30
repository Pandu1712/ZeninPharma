import { query } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { checkPurchaseEligibility } from './eligibilityService.js';
import { mapProductRow } from './catalogueService.js';

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

/**
 * Pure backend cart pricing calculator. Never trusts frontend totals.
 */
export function calculateCartSummary(
  items = [],
  { coupon = null, gstPercent = 12, freeShippingThreshold = 999, deliveryChargeFlat = 79 } = {}
) {
  let mrpTotal = 0;
  let subtotal = 0;
  const stockIssues = [];

  const formattedItems = items.map((item) => {
    const qty = Number(item.quantity);
    const unitMrp = Number(item.mrp || 0);
    const unitPrice = Number(item.sellingPrice ?? 0);
    const available = Number(item.quantityAvailable ?? 0);

    if (qty > available) {
      stockIssues.push({
        productId: item.productId,
        variantId: item.variantId || null,
        name: item.name,
        requested: qty,
        available,
      });
    }

    const lineMrp = round2(unitMrp * qty);
    const lineTotal = round2(unitPrice * qty);
    mrpTotal = round2(mrpTotal + lineMrp);
    subtotal = round2(subtotal + lineTotal);

    return {
      ...item,
      price: unitPrice,
      mrp: unitMrp,
      lineTotal,
      inStock: available >= qty,
    };
  });

  const productDiscount = round2(Math.max(mrpTotal - subtotal, 0));

  let couponDiscount = 0;
  let appliedCoupon = null;

  if (coupon && subtotal >= Number(coupon.minOrderAmount || 0)) {
    if (coupon.discountType === 'percent') {
      couponDiscount = round2((subtotal * Number(coupon.discountValue)) / 100);
      if (coupon.maxDiscountAmount !== null && coupon.maxDiscountAmount !== undefined) {
        couponDiscount = Math.min(couponDiscount, Number(coupon.maxDiscountAmount));
      }
    } else {
      couponDiscount = round2(Math.min(Number(coupon.discountValue), subtotal));
    }
    appliedCoupon = {
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
    };
  }

  const taxableAmount = round2(Math.max(subtotal - couponDiscount, 0));
  const taxAmount = round2((taxableAmount * Number(gstPercent)) / 100);
  const deliveryCharge =
    formattedItems.length === 0 || taxableAmount >= Number(freeShippingThreshold)
      ? 0
      : Number(deliveryChargeFlat);
  const grandTotal = round2(taxableAmount + taxAmount + deliveryCharge);

  return {
    items: formattedItems,
    summary: {
      mrpTotal,
      subtotal,
      productDiscount,
      couponDiscount,
      appliedCoupon,
      taxableAmount,
      gstPercent: Number(gstPercent),
      taxAmount,
      deliveryCharge,
      grandTotal,
    },
    stockIssues,
    isValidForCheckout: formattedItems.length > 0 && stockIssues.length === 0,
  };
}

export function createCartWishlistService(dbQuery = query) {
  async function getOrCreateCart(userId) {
    const rows = await dbQuery('SELECT id, coupon_code FROM carts WHERE user_id = ? LIMIT 1', [
      userId,
    ]);
    if (rows.length > 0) return rows[0];
    const res = await dbQuery('INSERT INTO carts (user_id) VALUES (?)', [userId]);
    return { id: res.insertId, coupon_code: null };
  }

  async function getActiveCoupon(code) {
    if (!code) return null;
    const rows = await dbQuery(
      `SELECT code, discount_type AS discountType, discount_value AS discountValue,
              min_order_amount AS minOrderAmount, max_discount_amount AS maxDiscountAmount,
              starts_at AS startsAt, expires_at AS expiresAt
       FROM coupons
       WHERE code = ? AND is_active = 1
       LIMIT 1`,
      [String(code).trim().toUpperCase()]
    );
    if (rows.length === 0) return null;
    const c = rows[0];
    const now = new Date();
    if (c.startsAt && new Date(c.startsAt) > now) return null;
    if (c.expiresAt && new Date(c.expiresAt) <= now) return null;
    return c;
  }

  async function getStorePricingSettings() {
    const rows = await dbQuery(
      "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('gst_percent', 'free_shipping_threshold', 'delivery_charge')"
    );
    const map = {};
    for (const r of rows) map[r.setting_key] = Number(r.setting_value);
    return {
      gstPercent: map.gst_percent ?? 12,
      freeShippingThreshold: map.free_shipping_threshold ?? 999,
      deliveryChargeFlat: map.delivery_charge ?? 79,
    };
  }

  async function loadProductForCart(productId, variantId = null) {
    const rows = await dbQuery(
      `SELECT p.*, i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
       FROM products p
       LEFT JOIN inventory i ON i.product_id = p.id
       WHERE p.id = ? LIMIT 1`,
      [productId]
    );
    if (rows.length === 0) throw new AppError('Product not found', 404);

    const product = mapProductRow(rows[0]);
    if (variantId) {
      const vRows = await dbQuery(
        `SELECT * FROM product_variants WHERE id = ? AND product_id = ? AND is_active = 1 LIMIT 1`,
        [variantId, productId]
      );
      if (vRows.length === 0) throw new AppError('Selected variant not found', 404);
      const v = vRows[0];
      product.sellingPrice = v.selling_price !== null ? Number(v.selling_price) : product.sellingPrice;
      product.mrp = Number(v.mrp || product.mrp);
      product.quantityAvailable = Number(v.stock_quantity ?? 0);
      product.variant = v;
    }

    const eligibility = checkPurchaseEligibility(product);
    if (!eligibility.eligible) {
      throw new AppError(eligibility.reasons[0] || 'Product is not eligible for purchase', 403);
    }
    return product;
  }

  return {
    async getCart(userId) {
      const cart = await getOrCreateCart(userId);
      const rows = await dbQuery(
        `SELECT ci.id AS itemId, ci.product_id AS productId, ci.variant_id AS variantId, ci.quantity,
                p.sku, p.name, p.slug, p.image_url AS imageUrl,
                p.prescription_required AS prescriptionRequired,
                COALESCE(v.selling_price, p.selling_price) AS sellingPrice,
                COALESCE(v.mrp, p.mrp) AS mrp,
                COALESCE(v.pack_size, p.pack_size) AS packSize,
                v.variant_name AS variantName, v.strength AS variantStrength,
                v.packaging AS variantPackaging, v.product_type AS variantProductType,
                CASE WHEN ci.variant_id IS NOT NULL THEN COALESCE(v.stock_quantity, 0)
                     ELSE COALESCE(i.quantity_available, 0) END AS quantityAvailable
         FROM cart_items ci
         INNER JOIN products p ON p.id = ci.product_id
         LEFT JOIN product_variants v ON v.id = ci.variant_id
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE ci.cart_id = ? AND p.status = 'active' AND p.is_active = 1`,
        [cart.id]
      );

      const coupon = await getActiveCoupon(cart.coupon_code);
      const settings = await getStorePricingSettings();
      return calculateCartSummary(rows, { coupon, ...settings });
    },

    async addToCart(userId, productId, quantity = 1, variantId = null) {
      const qty = Math.max(Number(quantity) || 1, 1);
      const product = await loadProductForCart(productId, variantId);

      const cart = await getOrCreateCart(userId);
      const existing = await dbQuery(
        `SELECT id, quantity FROM cart_items
         WHERE cart_id = ? AND product_id = ? AND (variant_id <=> ?)
         LIMIT 1`,
        [cart.id, productId, variantId || null]
      );

      const nextQty = (existing[0]?.quantity || 0) + qty;
      if (nextQty > product.quantityAvailable) {
        throw new AppError(
          `Only ${product.quantityAvailable} unit(s) available in stock`,
          400
        );
      }

      if (existing.length > 0) {
        await dbQuery('UPDATE cart_items SET quantity = ? WHERE id = ?', [nextQty, existing[0].id]);
      } else {
        await dbQuery(
          'INSERT INTO cart_items (cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
          [cart.id, productId, variantId || null, qty]
        );
      }

      return this.getCart(userId);
    },

    async updateCartQuantity(userId, productId, quantity, variantId = null) {
      const qty = Number(quantity);
      if (!Number.isInteger(qty) || qty < 0) {
        throw new AppError('Quantity must be a non-negative integer', 400);
      }

      const cart = await getOrCreateCart(userId);
      if (qty === 0) {
        await dbQuery(
          'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ? AND (variant_id <=> ?)',
          [cart.id, productId, variantId || null]
        );
      } else {
        const product = await loadProductForCart(productId, variantId);
        if (qty > product.quantityAvailable) {
          throw new AppError(
            `Only ${product.quantityAvailable} unit(s) available in stock`,
            400
          );
        }
        await dbQuery(
          'UPDATE cart_items SET quantity = ? WHERE cart_id = ? AND product_id = ? AND (variant_id <=> ?)',
          [qty, cart.id, productId, variantId || null]
        );
      }
      return this.getCart(userId);
    },

    async removeFromCart(userId, productId, variantId = null) {
      const cart = await getOrCreateCart(userId);
      await dbQuery(
        'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ? AND (variant_id <=> ?)',
        [cart.id, productId, variantId || null]
      );
      return this.getCart(userId);
    },

    async applyCoupon(userId, code) {
      const coupon = await getActiveCoupon(code);
      if (!coupon) {
        throw new AppError('Invalid or expired coupon code', 400);
      }
      const cart = await getOrCreateCart(userId);
      const current = await this.getCart(userId);
      if (current.summary.subtotal < Number(coupon.minOrderAmount || 0)) {
        throw new AppError(
          `Minimum order subtotal of ₹${Number(coupon.minOrderAmount).toFixed(2)} required for this coupon`,
          400
        );
      }
      await dbQuery('UPDATE carts SET coupon_code = ? WHERE id = ?', [coupon.code, cart.id]);
      return this.getCart(userId);
    },

    async removeCoupon(userId) {
      const cart = await getOrCreateCart(userId);
      await dbQuery('UPDATE carts SET coupon_code = NULL WHERE id = ?', [cart.id]);
      return this.getCart(userId);
    },

    async mergeGuestCart(userId, guestItems = []) {
      const merged = [];
      const skipped = [];
      for (const item of guestItems) {
        try {
          await this.addToCart(userId, item.productId, item.quantity || 1, item.variantId || null);
          merged.push(item.productId);
        } catch (err) {
          skipped.push({ productId: item.productId, reason: err.message });
        }
      }
      const cart = await this.getCart(userId);
      return { ...cart, mergeReport: { merged, skipped } };
    },

    async validateForCheckout(userId) {
      const cart = await this.getCart(userId);
      if (!cart.isValidForCheckout) {
        throw new AppError(
          cart.stockIssues.length > 0
            ? `Insufficient stock for ${cart.stockIssues[0].name}`
            : 'Your cart is empty',
          400
        );
      }
      return cart;
    },

    async getWishlist(userId) {
      const rows = await dbQuery(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
         FROM wishlist_items w
         INNER JOIN products p ON p.id = w.product_id
         LEFT JOIN categories c ON c.id = p.category_id
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE w.user_id = ? AND p.status = 'active' AND p.is_active = 1
         ORDER BY w.created_at DESC`,
        [userId]
      );
      return rows.map(mapProductRow);
    },

    async addToWishlist(userId, productId) {
      await dbQuery(
        'INSERT IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)',
        [userId, productId]
      );
      return this.getWishlist(userId);
    },

    async removeFromWishlist(userId, productId) {
      await dbQuery('DELETE FROM wishlist_items WHERE user_id = ? AND product_id = ?', [
        userId,
        productId,
      ]);
      return this.getWishlist(userId);
    },

    async moveWishlistToCart(userId, productId, variantId = null) {
      const cart = await this.addToCart(userId, productId, 1, variantId);
      const wishlist = await this.removeFromWishlist(userId, productId);
      return { cart, wishlist };
    },
  };
}

export const cartWishlistService = createCartWishlistService();
