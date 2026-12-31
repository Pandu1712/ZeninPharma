import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, query } from '../config/db.js';
import { slugify } from '../services/adminProductService.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function loadCatalogue2025Data() {
  const dataPath = path.join(__dirname, 'data', 'zenin_catalogue_2025.json');
  const raw = await fs.readFile(dataPath, 'utf8');
  return JSON.parse(raw);
}

/**
 * Idempotently seeds all 16 categories, 2 brands, and 150 products from
 * the Zenin Pharmaceuticals 2025 PDF as `draft` records (`selling_price = NULL`, `sale_enabled = 0`).
 */
export async function seedCatalogue2025(dbQuery = query) {
  const catalogue = await loadCatalogue2025Data();
  const categoryIdBySlug = new Map();

  for (const cat of catalogue.categories) {
    await dbQuery(
      `INSERT INTO categories (name, slug, sort_order, is_active)
       VALUES (?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE name = VALUES(name), sort_order = VALUES(sort_order)`,
      [cat.name, cat.slug, cat.sortOrder]
    );
    const rows = await dbQuery('SELECT id FROM categories WHERE slug = ? LIMIT 1', [cat.slug]);
    if (rows[0]) categoryIdBySlug.set(cat.slug, rows[0].id);
  }

  for (const brandName of ['Zenin Pharmaceuticals', 'Inward Research Sciences']) {
    await dbQuery(
      `INSERT INTO brands (name, slug, is_active)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [brandName, slugify(brandName)]
    );
  }

  let seededCount = 0;
  for (const item of catalogue.products) {
    const categoryId = categoryIdBySlug.get(item.categorySlug) || null;
    const slug = `${slugify(item.name)}-${slugify(item.sku)}`;
    const rx = item.prescriptionRequired ? 1 : 0;
    const schedule = item.drugSchedule || (rx ? 'H' : 'OTC');

    await dbQuery(
      `INSERT INTO products (
        category_id, sku, name, slug, brand, composition, dosage_form,
        pack_size, packing_info, manufacturer, mrp, selling_price,
        prescription_required, drug_schedule, requires_pharmacist_review,
        sale_enabled, tags, image_url, status, is_herbal, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, ?, ?, 'draft', ?, 0)
      ON DUPLICATE KEY UPDATE
        category_id = VALUES(category_id),
        name = VALUES(name),
        brand = VALUES(brand),
        composition = VALUES(composition),
        dosage_form = VALUES(dosage_form),
        pack_size = VALUES(pack_size),
        packing_info = VALUES(packing_info),
        mrp = VALUES(mrp),
        prescription_required = VALUES(prescription_required),
        drug_schedule = VALUES(drug_schedule),
        image_url = COALESCE(NULLIF(image_url, ''), VALUES(image_url)),
        is_herbal = VALUES(is_herbal)`,
      [
        categoryId,
        item.sku,
        item.name,
        slug,
        item.brand || 'Zenin Pharmaceuticals',
        item.composition || null,
        item.dosageForm || null,
        item.packing || null,
        item.packing || null,
        'Zenin Pharmaceuticals',
        Number(item.mrp || 0),
        rx,
        schedule,
        rx,
        item.tags || null,
        item.imageUrl || null,
        item.isHerbal ? 1 : 0,
      ]
    );

    const pRows = await dbQuery('SELECT id FROM products WHERE sku = ? LIMIT 1', [item.sku]);
    if (pRows[0]) {
      await dbQuery(
        `INSERT IGNORE INTO inventory (product_id, quantity_available, reorder_level)
         VALUES (?, 0, 10)`,
        [pRows[0].id]
      );
    }
    seededCount += 1;
  }

  return {
    categoriesCount: catalogue.categories.length,
    productsCount: seededCount,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  seedCatalogue2025()
    .then((res) => {
      logger.info('Zenin 2025 catalogue seeded as draft records', res);
      return closePool();
    })
    .then(() => process.exit(0))
    .catch(async (err) => {
      logger.error(`Catalogue seed failed: ${err.message}`);
      await closePool();
      process.exit(1);
    });
}
