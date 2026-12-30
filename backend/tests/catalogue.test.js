import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { checkPurchaseEligibility } from '../src/services/eligibilityService.js';
import { createAdminProductService, parseCsvRows } from '../src/services/adminProductService.js';
import { createCartWishlistService } from '../src/services/cartWishlistService.js';

describe('Phase 07: Product Catalogue, Regulatory Eligibility & CSV Import', () => {
  it('blocks prescription medicines, drafts, unverified prices, and expired batches from automatic purchase', () => {
    const rxProduct = {
      status: 'active',
      isActive: true,
      saleEnabled: true,
      sellingPrice: 120,
      prescriptionRequired: true,
      drugSchedule: 'H',
      requiresPharmacistReview: true,
      quantityAvailable: 25,
    };
    const rxCheck = checkPurchaseEligibility(rxProduct);
    assert.equal(rxCheck.eligible, false);
    assert.equal(rxCheck.requiresPrescription, true);

    const draftProduct = {
      status: 'draft',
      isActive: false,
      saleEnabled: false,
      sellingPrice: null,
      prescriptionRequired: false,
      drugSchedule: 'OTC',
      quantityAvailable: 10,
    };
    assert.equal(checkPurchaseEligibility(draftProduct).eligible, false);

    const expiredOtc = {
      status: 'active',
      isActive: true,
      saleEnabled: true,
      sellingPrice: 95,
      prescriptionRequired: false,
      drugSchedule: 'OTC',
      quantityAvailable: 10,
      expiryDate: '2020-01-01',
    };
    assert.equal(checkPurchaseEligibility(expiredOtc).eligible, false);

    const validOtc = {
      status: 'active',
      isActive: true,
      saleEnabled: true,
      sellingPrice: 95,
      prescriptionRequired: false,
      drugSchedule: 'OTC',
      requiresPharmacistReview: false,
      quantityAvailable: 10,
      expiryDate: '2029-12-31',
    };
    assert.equal(checkPurchaseEligibility(validOtc).eligible, true);
  });

  it('imports CSV rows strictly as draft without assuming MRP is selling price', async () => {
    const rowsStore = [];
    let nextId = 1;

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('INSERT INTO products')) {
        const record = {
          id: nextId++,
          sku: params[1],
          name: params[2],
          slug: params[3],
          composition: params[5],
          packing_info: params[9],
          mrp: params[12],
          selling_price: params[13],
          prescription_required: params[15],
          drug_schedule: params[16],
          requires_pharmacist_review: params[17],
          sale_enabled: params[18],
          status: params[24],
          is_active: params[29],
          quantity_available: 0,
        };
        rowsStore.push(record);
        return { insertId: record.id };
      }
      if (q.startsWith('INSERT INTO inventory')) {
        return { insertId: 1 };
      }
      if (q.startsWith('SELECT p.*')) {
        return rowsStore.filter((r) => r.id === Number(params[0]));
      }
      return [];
    };

    const csv = [
      'sku,name,composition,packing,mrp,drug_schedule,prescription_required',
      'ZN-101,"Sample Tablet","Paracetamol 500mg","10x10 Blister",45.00,OTC,false',
      'ZN-102,"Sample Rx Cap","Amoxicillin 500mg","10x10 Strip",110.00,H,true',
    ].join('\n');

    const parsed = parseCsvRows(csv);
    assert.equal(parsed.length, 2);

    const svc = createAdminProductService(mockQuery);
    const result = await svc.importCatalogueCsv(csv);

    assert.equal(result.importedCount, 2);
    assert.equal(result.items[0].status, 'draft');
    assert.equal(result.items[0].sellingPrice, null);
    assert.equal(result.items[0].saleEnabled, false);
    assert.equal(result.items[0].mrp, 45);
    assert.equal(result.items[1].prescriptionRequired, true);
    assert.equal(result.items[1].drugSchedule, 'H');
  });

  it('prevents adding prescription-restricted products directly to cart', async () => {
    const mockQuery = async (sql) => {
      if (sql.includes('FROM products p')) {
        return [
          {
            id: 10,
            sku: 'ZN-RX',
            name: 'Restricted Med',
            slug: 'restricted-med',
            mrp: 150,
            selling_price: 140,
            prescription_required: 1,
            drug_schedule: 'H',
            requires_pharmacist_review: 1,
            sale_enabled: 1,
            status: 'active',
            is_active: 1,
            quantity_available: 10,
          },
        ];
      }
      return [];
    };

    const cartSvc = createCartWishlistService(mockQuery);
    await assert.rejects(() => cartSvc.addToCart(1, 10, 1), /prescription|pharmacist/i);
  });
});
