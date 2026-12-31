import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { loadCatalogue2025Data, seedCatalogue2025 } from '../src/db/seedCatalogue2025.js';

describe('Zenin Pharmaceuticals 2025 PDF Catalogue Seeder', () => {
  it('contains all 16 categories and unique SKUs extracted from the 2025 PDF', async () => {
    const data = await loadCatalogue2025Data();
    assert.equal(data.categories.length, 16);
    assert.ok(data.products.length >= 145);

    const skus = new Set(data.products.map((p) => p.sku));
    assert.equal(skus.size, data.products.length, 'Every product must have a unique SKU');
  });

  it('seeds all 2025 PDF products strictly as draft with selling_price = NULL and sale_enabled = 0', async () => {
    const insertedProducts = [];
    let nextId = 1;

    const mockQuery = async (sql, params = []) => {
      const q = sql.trim().replace(/\s+/g, ' ');
      if (q.startsWith('SELECT id FROM categories')) return [{ id: 1 }];
      if (q.startsWith('INSERT INTO products')) {
        assert.match(sql, /NULL, \?, \?, \?, 0, \?, \?, 'draft', \?, 0\)/);
        insertedProducts.push({ sku: params[1], name: params[2], mrp: params[10] });
        return { insertId: nextId++ };
      }
      if (q.startsWith('SELECT id FROM products')) return [{ id: nextId }];
      return { affectedRows: 1 };
    };

    const res = await seedCatalogue2025(mockQuery);
    assert.equal(res.categoriesCount, 16);
    assert.equal(res.productsCount, insertedProducts.length);
  });
});
