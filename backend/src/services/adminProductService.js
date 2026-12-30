import { query } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { mapProductRow } from './catalogueService.js';

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Parses CSV text (header row + data rows) into objects.
 */
export function parseCsvRows(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    throw new AppError('CSV must include a header row and at least one product row', 400);
  }

  const splitCsvLine = (line) => {
    const cols = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  };

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] ?? '';
    });
    return obj;
  });
}

export function createAdminProductService(dbQuery = query) {
  return {
    async listAllProducts() {
      const rows = await dbQuery(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         LEFT JOIN inventory i ON i.product_id = p.id
         ORDER BY p.created_at DESC`
      );
      return rows.map(mapProductRow);
    },

    async createProduct(data) {
      if (!data.name || !data.sku) {
        throw new AppError('Product name and SKU are required', 400);
      }
      const slug = data.slug ? slugify(data.slug) : `${slugify(data.name)}-${slugify(data.sku)}`;
      const status = ['draft', 'active', 'inactive'].includes(data.status) ? data.status : 'draft';
      const isActive = status === 'active' ? 1 : 0;

      // Prescription medicines are never automatically sale_enabled without explicit admin/pharmacist flag
      const prescriptionRequired = data.prescriptionRequired ? 1 : 0;
      const requiresPharmacistReview = data.requiresPharmacistReview || prescriptionRequired ? 1 : 0;
      const saleEnabled = data.saleEnabled && !prescriptionRequired ? 1 : 0;

      const result = await dbQuery(
        `INSERT INTO products (
          category_id, sku, name, slug, brand, composition, dosage_form, strength,
          pack_size, packing_info, manufacturer, description, mrp, selling_price,
          discount_percent, prescription_required, drug_schedule, requires_pharmacist_review,
          sale_enabled, regulatory_info, tags, seo_title, seo_description, image_url,
          status, is_featured, is_bestseller, is_new_arrival, is_herbal, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.categoryId || null,
          String(data.sku).trim(),
          String(data.name).trim(),
          slug,
          data.brand || 'Zenin Pharmaceuticals',
          data.composition || null,
          data.dosageForm || null,
          data.strength || null,
          data.packSize || null,
          data.packingInfo || null,
          data.manufacturer || 'Zenin Pharmaceuticals',
          data.description || null,
          Number(data.mrp || 0),
          data.sellingPrice !== undefined && data.sellingPrice !== null && data.sellingPrice !== ''
            ? Number(data.sellingPrice)
            : null,
          Number(data.discountPercent || 0),
          prescriptionRequired,
          data.drugSchedule || (prescriptionRequired ? 'H' : 'OTC'),
          requiresPharmacistReview,
          saleEnabled,
          data.regulatoryInfo || null,
          Array.isArray(data.tags) ? data.tags.join(', ') : data.tags || null,
          data.seoTitle || null,
          data.seoDescription || null,
          data.imageUrl || null,
          status,
          data.isFeatured ? 1 : 0,
          data.isBestseller ? 1 : 0,
          data.isNewArrival ? 1 : 0,
          data.isHerbal ? 1 : 0,
          isActive,
        ]
      );

      await dbQuery(
        `INSERT INTO inventory (product_id, batch_number, quantity_available, expiry_date)
         VALUES (?, ?, ?, ?)`,
        [
          result.insertId,
          data.batchNumber || null,
          Number(data.quantityAvailable || 0),
          data.expiryDate || null,
        ]
      );

      const rows = await dbQuery(
        `SELECT p.*, i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
         FROM products p
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE p.id = ? LIMIT 1`,
        [result.insertId]
      );
      return mapProductRow(rows[0]);
    },

    async updateProduct(id, data) {
      const existing = await dbQuery('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
      if (existing.length === 0) throw new AppError('Product not found', 404);
      const cur = existing[0];

      const status = ['draft', 'active', 'inactive'].includes(data.status)
        ? data.status
        : cur.status;
      const isActive = status === 'active' ? 1 : 0;

      await dbQuery(
        `UPDATE products
         SET name = ?, composition = ?, packing_info = ?, strength = ?, pack_size = ?,
             mrp = ?, selling_price = ?, prescription_required = ?, drug_schedule = ?,
             requires_pharmacist_review = ?, sale_enabled = ?, regulatory_info = ?,
             seo_title = ?, seo_description = ?, status = ?, is_active = ?,
             is_featured = ?, is_bestseller = ?, is_new_arrival = ?, is_herbal = ?
         WHERE id = ?`,
        [
          data.name ?? cur.name,
          data.composition !== undefined ? data.composition : cur.composition,
          data.packingInfo !== undefined ? data.packingInfo : cur.packing_info,
          data.strength !== undefined ? data.strength : cur.strength,
          data.packSize !== undefined ? data.packSize : cur.pack_size,
          data.mrp !== undefined ? Number(data.mrp) : cur.mrp,
          data.sellingPrice !== undefined
            ? data.sellingPrice === null || data.sellingPrice === ''
              ? null
              : Number(data.sellingPrice)
            : cur.selling_price,
          data.prescriptionRequired !== undefined
            ? data.prescriptionRequired
              ? 1
              : 0
            : cur.prescription_required,
          data.drugSchedule ?? cur.drug_schedule,
          data.requiresPharmacistReview !== undefined
            ? data.requiresPharmacistReview
              ? 1
              : 0
            : cur.requires_pharmacist_review,
          data.saleEnabled !== undefined ? (data.saleEnabled ? 1 : 0) : cur.sale_enabled,
          data.regulatoryInfo !== undefined ? data.regulatoryInfo : cur.regulatory_info,
          data.seoTitle !== undefined ? data.seoTitle : cur.seo_title,
          data.seoDescription !== undefined ? data.seoDescription : cur.seo_description,
          status,
          isActive,
          data.isFeatured !== undefined ? (data.isFeatured ? 1 : 0) : cur.is_featured,
          data.isBestseller !== undefined ? (data.isBestseller ? 1 : 0) : cur.is_bestseller,
          data.isNewArrival !== undefined ? (data.isNewArrival ? 1 : 0) : cur.is_new_arrival,
          data.isHerbal !== undefined ? (data.isHerbal ? 1 : 0) : cur.is_herbal,
          id,
        ]
      );

      if (data.quantityAvailable !== undefined || data.batchNumber !== undefined || data.expiryDate !== undefined) {
        await dbQuery(
          `UPDATE inventory
           SET quantity_available = COALESCE(?, quantity_available),
               batch_number = COALESCE(?, batch_number),
               expiry_date = COALESCE(?, expiry_date)
           WHERE product_id = ?`,
          [
            data.quantityAvailable !== undefined ? Number(data.quantityAvailable) : null,
            data.batchNumber !== undefined ? data.batchNumber : null,
            data.expiryDate !== undefined ? data.expiryDate : null,
            id,
          ]
        );
      }

      const rows = await dbQuery(
        `SELECT p.*, i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
         FROM products p
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE p.id = ? LIMIT 1`,
        [id]
      );
      return mapProductRow(rows[0]);
    },

    async updateProductStatus(id, status) {
      if (!['draft', 'active', 'inactive'].includes(status)) {
        throw new AppError('Status must be draft, active, or inactive', 400);
      }
      const isActive = status === 'active' ? 1 : 0;
      const res = await dbQuery('UPDATE products SET status = ?, is_active = ? WHERE id = ?', [
        status,
        isActive,
        id,
      ]);
      if (res.affectedRows === 0) throw new AppError('Product not found', 404);
      return { id: Number(id), status, isActive: Boolean(isActive) };
    },

    /**
     * Imports catalogue CSV rows strictly as `draft` with `selling_price = NULL`
     * and `sale_enabled = 0`. Never assumes MRP is the current selling price.
     */
    async importCatalogueCsv(csvText) {
      const rows = parseCsvRows(csvText);
      const imported = [];

      for (const row of rows) {
        const name = row.name || row.product_name;
        const sku = row.sku || `ZN-${slugify(name).toUpperCase().slice(0, 16)}`;
        if (!name) continue;

        const product = await this.createProduct({
          sku,
          name,
          composition: row.composition || null,
          packingInfo: row.packing || row.packing_info || null,
          packSize: row.pack_size || row.packing || null,
          dosageForm: row.dosage_form || null,
          strength: row.strength || null,
          mrp: Number(row.mrp || 0),
          sellingPrice: null, // Never assume catalogue MRP is selling price
          prescriptionRequired: String(row.prescription_required || '').toLowerCase() === 'true',
          drugSchedule: row.drug_schedule || 'OTC',
          saleEnabled: false,
          status: 'draft',
        });
        imported.push(product);
      }

      return { importedCount: imported.length, items: imported };
    },

    async exportCatalogueCsv() {
      const products = await this.listAllProducts();
      const header = [
        'sku',
        'name',
        'composition',
        'packing_info',
        'mrp',
        'selling_price',
        'status',
        'prescription_required',
        'drug_schedule',
        'sale_enabled',
        'quantity_available',
      ].join(',');

      const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = products.map((p) =>
        [
          escape(p.sku),
          escape(p.name),
          escape(p.composition),
          escape(p.packingInfo),
          p.mrp,
          p.sellingPrice ?? '',
          p.status,
          p.prescriptionRequired,
          escape(p.drugSchedule),
          p.saleEnabled,
          p.quantityAvailable,
        ].join(',')
      );

      return [header, ...lines].join('\n');
    },

    async createVariant(productId, data) {
      if (!data.variantName || !data.sku) {
        throw new AppError('Variant name and SKU are required', 400);
      }
      const res = await dbQuery(
        `INSERT INTO product_variants (
          product_id, variant_name, sku, strength, packaging, pack_size, product_type,
          mrp, selling_price, stock_quantity, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productId,
          String(data.variantName).trim(),
          String(data.sku).trim(),
          data.strength || null,
          data.packaging || null,
          data.packSize || null,
          data.productType || null,
          Number(data.mrp || 0),
          data.sellingPrice !== undefined && data.sellingPrice !== null && data.sellingPrice !== ''
            ? Number(data.sellingPrice)
            : null,
          Number(data.stockQuantity || 0),
          data.isActive !== false ? 1 : 0,
        ]
      );
      const rows = await dbQuery('SELECT * FROM product_variants WHERE id = ? LIMIT 1', [
        res.insertId,
      ]);
      return rows[0];
    },

    async updateVariant(productId, variantId, data) {
      const existing = await dbQuery(
        'SELECT * FROM product_variants WHERE id = ? AND product_id = ? LIMIT 1',
        [variantId, productId]
      );
      if (existing.length === 0) throw new AppError('Variant not found', 404);
      const cur = existing[0];

      await dbQuery(
        `UPDATE product_variants
         SET variant_name = ?, sku = ?, strength = ?, packaging = ?, pack_size = ?,
             product_type = ?, mrp = ?, selling_price = ?, stock_quantity = ?, is_active = ?
         WHERE id = ? AND product_id = ?`,
        [
          data.variantName ?? cur.variant_name,
          data.sku ?? cur.sku,
          data.strength !== undefined ? data.strength : cur.strength,
          data.packaging !== undefined ? data.packaging : cur.packaging,
          data.packSize !== undefined ? data.packSize : cur.pack_size,
          data.productType !== undefined ? data.product_type : cur.product_type,
          data.mrp !== undefined ? Number(data.mrp) : cur.mrp,
          data.sellingPrice !== undefined
            ? data.sellingPrice === null || data.sellingPrice === ''
              ? null
              : Number(data.sellingPrice)
            : cur.selling_price,
          data.stockQuantity !== undefined ? Number(data.stockQuantity) : cur.stock_quantity,
          data.isActive !== undefined ? (data.isActive ? 1 : 0) : cur.is_active,
          variantId,
          productId,
        ]
      );
      const rows = await dbQuery('SELECT * FROM product_variants WHERE id = ? LIMIT 1', [
        variantId,
      ]);
      return rows[0];
    },

    async deleteVariant(productId, variantId) {
      const res = await dbQuery(
        'DELETE FROM product_variants WHERE id = ? AND product_id = ?',
        [variantId, productId]
      );
      if (res.affectedRows === 0) throw new AppError('Variant not found', 404);
    },
  };
}

export const adminProductService = createAdminProductService();
