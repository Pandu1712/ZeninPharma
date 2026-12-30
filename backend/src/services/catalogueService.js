import env from '../config/env.js';
import { query } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { checkPurchaseEligibility } from './eligibilityService.js';

function isDbConfigured() {
  return Boolean(env.db.databaseUrl || (env.db.user && env.db.database));
}

export function mapProductRow(row) {
  const sellingPrice = row.selling_price !== null && row.selling_price !== undefined
    ? Number(row.selling_price)
    : null;
  const mrp = Number(row.mrp || 0);
  const discountPercent =
    row.discount_percent !== undefined && row.discount_percent !== null
      ? Number(row.discount_percent)
      : sellingPrice !== null && mrp > sellingPrice
        ? Math.round(((mrp - sellingPrice) / mrp) * 100)
        : 0;

  const mapped = {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.category_name || null,
    categorySlug: row.category_slug || null,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    brand: row.brand || 'Zenin Pharmaceuticals',
    composition: row.composition || null,
    dosageForm: row.dosage_form || null,
    strength: row.strength || null,
    packSize: row.pack_size || null,
    packingInfo: row.packing_info || null,
    manufacturer: row.manufacturer || 'Zenin Pharmaceuticals',
    description: row.description || null,
    mrp,
    sellingPrice,
    price: sellingPrice !== null ? sellingPrice : mrp,
    discountPercent,
    prescriptionRequired: Boolean(row.prescription_required),
    requiresPrescription: Boolean(row.prescription_required),
    drugSchedule: row.drug_schedule || 'OTC',
    requiresPharmacistReview: Boolean(row.requires_pharmacist_review),
    saleEnabled: Boolean(row.sale_enabled),
    regulatoryInfo: row.regulatory_info || null,
    tags: row.tags ? String(row.tags).split(',').map((t) => t.trim()).filter(Boolean) : [],
    seoTitle: row.seo_title || row.name,
    seoDescription: row.seo_description || row.composition || row.description || null,
    imageUrl: row.image_url || null,
    status: row.status || 'draft',
    isActive: Boolean(row.is_active),
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isNewArrival: Boolean(row.is_new_arrival),
    isHerbal: Boolean(row.is_herbal),
    batchNumber: row.batch_number || null,
    expiryDate: row.expiry_date || null,
    quantityAvailable: Number(row.quantity_available ?? 0),
  };

  mapped.eligibility = checkPurchaseEligibility(mapped);
  return mapped;
}

export function createCatalogueService(dbQuery = query) {
  return {
    async listCategories() {
      if (!isDbConfigured()) {
        return [];
      }
      return dbQuery(
        `SELECT id, name, slug, description, image_url AS imageUrl, sort_order AS sortOrder
         FROM categories
         WHERE is_active = 1
         ORDER BY sort_order ASC, name ASC`
      );
    },

    async getCategoryBySlug(slug) {
      const rows = await dbQuery(
        `SELECT id, name, slug, description, image_url AS imageUrl
         FROM categories
         WHERE slug = ? AND is_active = 1
         LIMIT 1`,
        [slug]
      );
      if (rows.length === 0) throw new AppError('Category not found', 404);
      return rows[0];
    },

    async listProducts({
      q = '',
      category = '',
      form = '',
      minPrice = '',
      maxPrice = '',
      featured = false,
      bestseller = false,
      newArrival = false,
      herbal = false,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = {}) {
      const conditions = ["p.status = 'active'", 'p.is_active = 1'];
      const params = [];

      if (q && String(q).trim()) {
        const term = `%${String(q).trim()}%`;
        conditions.push('(p.name LIKE ? OR p.composition LIKE ? OR p.sku LIKE ? OR p.tags LIKE ?)');
        params.push(term, term, term, term);
      }
      if (category && String(category).trim()) {
        conditions.push('c.slug = ?');
        params.push(String(category).trim());
      }
      if (form && String(form).trim()) {
        conditions.push('p.dosage_form LIKE ?');
        params.push(`%${String(form).trim()}%`);
      }
      if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        conditions.push('COALESCE(p.selling_price, p.mrp) >= ?');
        params.push(Number(minPrice));
      }
      if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        conditions.push('COALESCE(p.selling_price, p.mrp) <= ?');
        params.push(Number(maxPrice));
      }
      if (featured) conditions.push('p.is_featured = 1');
      if (bestseller) conditions.push('p.is_bestseller = 1');
      if (newArrival) conditions.push('p.is_new_arrival = 1');
      if (herbal) conditions.push('p.is_herbal = 1');

      const orderMap = {
        price_asc: 'COALESCE(p.selling_price, p.mrp) ASC',
        price_desc: 'COALESCE(p.selling_price, p.mrp) DESC',
        name_asc: 'p.name ASC',
        name_desc: 'p.name DESC',
        newest: 'p.created_at DESC',
      };
      const orderBy = orderMap[sort] || orderMap.newest;
      const safeLimit = Math.min(Math.max(Number(limit) || 12, 1), 60);
      const safePage = Math.max(Number(page) || 1, 1);

      if (!isDbConfigured()) {
        return {
          items: [],
          pagination: {
            page: safePage,
            limit: safeLimit,
            total: 0,
            totalPages: 1,
          },
        };
      }

      const offset = (safePage - 1) * safeLimit;
      const whereClause = conditions.join(' AND ');

      const countRows = await dbQuery(
        `SELECT COUNT(*) AS total
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         WHERE ${whereClause}`,
        params
      );
      const total = Number(countRows[0]?.total || 0);

      const rows = await dbQuery(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE ${whereClause}
         ORDER BY ${orderBy}
         LIMIT ${safeLimit} OFFSET ${offset}`,
        params
      );

      return {
        items: rows.map(mapProductRow),
        pagination: {
          page: safePage,
          limit: safeLimit,
          total,
          totalPages: Math.max(Math.ceil(total / safeLimit), 1),
        },
      };
    },

    async getProductBySlug(slug) {
      const rows = await dbQuery(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         LEFT JOIN inventory i ON i.product_id = p.id
         WHERE p.slug = ? AND p.status = 'active' AND p.is_active = 1
         LIMIT 1`,
        [slug]
      );
      if (rows.length === 0) throw new AppError('Product not found', 404);

      const product = mapProductRow(rows[0]);

      const images = await dbQuery(
        `SELECT id, image_url AS imageUrl, alt_text AS altText, is_primary AS isPrimary
         FROM product_images
         WHERE product_id = ?
         ORDER BY is_primary DESC, sort_order ASC`,
        [product.id]
      );

      const variants = await dbQuery(
        `SELECT id, variant_name AS variantName, sku, strength, packaging,
                pack_size AS packSize, product_type AS productType,
                mrp, selling_price AS sellingPrice, stock_quantity AS stockQuantity
         FROM product_variants
         WHERE product_id = ? AND is_active = 1`,
        [product.id]
      );

      const relatedRows = product.categoryId
        ? await dbQuery(
            `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                    i.batch_number, i.expiry_date, COALESCE(i.quantity_available, 0) AS quantity_available
             FROM products p
             LEFT JOIN categories c ON c.id = p.category_id
             LEFT JOIN inventory i ON i.product_id = p.id
             WHERE p.category_id = ? AND p.id != ? AND p.status = 'active' AND p.is_active = 1
             LIMIT 4`,
            [product.categoryId, product.id]
          )
        : [];

      return {
        ...product,
        images,
        variants: variants.map((v) => ({
          ...v,
          mrp: Number(v.mrp),
          sellingPrice: v.sellingPrice !== null ? Number(v.sellingPrice) : null,
        })),
        relatedProducts: relatedRows.map(mapProductRow),
      };
    },
  };
}

export const catalogueService = createCatalogueService();
