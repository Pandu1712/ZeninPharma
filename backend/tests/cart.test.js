import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCartSummary, createCartWishlistService } from '../src/services/cartWishlistService.js';

describe('Phase 08: Cart Pricing Engine, Coupons, Guest Merge & Wishlist', () => {
  it('calculates subtotal, MRP discount, coupon discount, GST tax, delivery charges, and grand total on backend', () => {
    const items = [
      {
        productId: 1,
        variantId: 10,
        name: 'Zenin Wellness Tab',
        quantity: 2,
        mrp: 300,
        sellingPrice: 250,
        quantityAvailable: 10,
      },
    ];

    const result = calculateCartSummary(items, {
      coupon: {
        code: 'ZENIN10',
        discountType: 'percent',
        discountValue: 10,
        minOrderAmount: 200,
        maxDiscountAmount: 100,
      },
      gstPercent: 12,
      freeShippingThreshold: 999,
      deliveryChargeFlat: 79,
    });

    // mrpTotal = 600, subtotal = 500, productDiscount = 100
    assert.equal(result.summary.mrpTotal, 600);
    assert.equal(result.summary.subtotal, 500);
    assert.equal(result.summary.productDiscount, 100);
    // 10% of 500 = 50
    assert.equal(result.summary.couponDiscount, 50);
    // taxable = 450, 12% GST = 54, delivery = 79 (450 < 999)
    assert.equal(result.summary.taxableAmount, 450);
    assert.equal(result.summary.taxAmount, 54);
    assert.equal(result.summary.deliveryCharge, 79);
    assert.equal(result.summary.grandTotal, 583);
    assert.equal(result.isValidForCheckout, true);
  });

  it('flags stock issues when requested quantity exceeds available stock', () => {
    const items = [
      {
        productId: 2,
        name: 'Limited Pack',
        quantity: 5,
        mrp: 100,
        sellingPrice: 90,
        quantityAvailable: 2,
      },
    ];

    const result = calculateCartSummary(items);
    assert.equal(result.isValidForCheckout, false);
    assert.equal(result.stockIssues.length, 1);
    assert.equal(result.stockIssues[0].available, 2);
  });

  it('merges guest cart items and moves wishlist items to cart with eligibility validation', async () => {
    const cartRows = [];
    const wishlistRows = [{ user_id: 1, product_id: 5 }];
    let nextCartItemId = 1;

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT id, coupon_code FROM carts')) {
        return [{ id: 1, coupon_code: null }];
      }
      if (q.startsWith('SELECT p.*, i.batch_number')) {
        const pid = Number(params[0]);
        if (pid === 5) {
          return [
            {
              id: 5,
              sku: 'ZN-5',
              name: 'Valid OTC Item',
              slug: 'valid-otc',
              mrp: 200,
              selling_price: 180,
              prescription_required: 0,
              drug_schedule: 'OTC',
              requires_pharmacist_review: 0,
              sale_enabled: 1,
              status: 'active',
              is_active: 1,
              quantity_available: 15,
            },
          ];
        }
        return [
          {
            id: pid,
            sku: 'ZN-RX',
            name: 'Rx Item',
            slug: 'rx-item',
            mrp: 200,
            selling_price: 180,
            prescription_required: 1,
            drug_schedule: 'H',
            requires_pharmacist_review: 1,
            sale_enabled: 1,
            status: 'active',
            is_active: 1,
            quantity_available: 15,
          },
        ];
      }
      if (q.startsWith('SELECT id, quantity FROM cart_items')) {
        return cartRows.filter((c) => c.productId === params[1]);
      }
      if (q.startsWith('INSERT INTO cart_items')) {
        cartRows.push({
          itemId: nextCartItemId++,
          productId: params[1],
          variantId: params[2],
          quantity: params[3],
          name: 'Valid OTC Item',
          mrp: 200,
          sellingPrice: 180,
          quantityAvailable: 15,
        });
        return { insertId: nextCartItemId };
      }
      if (q.startsWith('UPDATE cart_items SET quantity = ?')) {
        const item = cartRows.find((c) => c.id === params[1]);
        if (item) item.quantity = params[0];
        return { affectedRows: 1 };
      }
      if (q.startsWith('SELECT ci.id AS itemId')) {
        return cartRows;
      }
      if (q.startsWith('SELECT setting_key, setting_value FROM settings')) {
        return [];
      }
      if (q.startsWith('DELETE FROM wishlist_items')) {
        const idx = wishlistRows.findIndex((w) => w.product_id === Number(params[1]));
        if (idx >= 0) wishlistRows.splice(idx, 1);
        return { affectedRows: 1 };
      }
      if (q.startsWith('SELECT p.*, c.name AS category_name')) {
        return [];
      }
      return [];
    };

    const svc = createCartWishlistService(mockQuery);

    // Guest merge: product 5 succeeds, product 99 (Rx) is skipped
    const mergeRes = await svc.mergeGuestCart(1, [
      { productId: 5, quantity: 1 },
      { productId: 99, quantity: 1 },
    ]);
    assert.deepEqual(mergeRes.mergeReport.merged, [5]);
    assert.equal(mergeRes.mergeReport.skipped.length, 1);

    // Move wishlist item 5 to cart removes it from wishlist
    const moveRes = await svc.moveWishlistToCart(1, 5);
    assert.equal(moveRes.wishlist.length, 0);
  });
});
