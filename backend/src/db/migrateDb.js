import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, query } from '../config/db.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);

/**
 * Safely checks whether a column exists on a table in the active MySQL database.
 */
export async function columnExists(tableName, columnName, dbQuery = query) {
  const rows = await dbQuery(
    `SELECT COUNT(*) AS count
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  return Number(rows[0]?.count || 0) > 0;
}

/**
 * Safely adds a column to an existing table if it does not already exist.
 * Never throws on duplicate columns and never drops existing data.
 */
export async function ensureColumn(tableName, columnName, columnDefinition, dbQuery = query) {
  const exists = await columnExists(tableName, columnName, dbQuery);
  if (exists) {
    return false;
  }
  await dbQuery(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${columnName}\` ${columnDefinition}`);
  logger.info(`Added missing column ${tableName}.${columnName}`);
  return true;
}

/**
 * Ordered, idempotent schema migrations run automatically on every server startup / redeploy.
 * To add a new column or schema change in the future:
 *   1. Update schema.sql (for brand-new databases)
 *   2. Append a new unique entry below (for existing databases)
 */
export const MIGRATIONS = [
  {
    id: '001_products_composition_text',
    description: 'Ensure products.composition supports multi-ingredient herbal formulas (>255 chars)',
    async up(dbQuery) {
      if (await columnExists('products', 'composition', dbQuery)) {
        await dbQuery('ALTER TABLE `products` MODIFY COLUMN `composition` TEXT NULL');
      }
    },
  },
  {
    id: '002_products_image_url_ensure',
    description: 'Ensure products.image_url and cloudinary_public_id exist for media linking',
    async up(dbQuery) {
      await ensureColumn('products', 'image_url', 'VARCHAR(500) NULL', dbQuery);
      await ensureColumn('products', 'cloudinary_public_id', 'VARCHAR(255) NULL', dbQuery);
    },
  },
  {
    id: '003_products_storefront_flags_ensure',
    description: 'Ensure featured/bestseller/new_arrival/herbal flags exist on products',
    async up(dbQuery) {
      await ensureColumn('products', 'is_featured', 'TINYINT(1) NOT NULL DEFAULT 0', dbQuery);
      await ensureColumn('products', 'is_bestseller', 'TINYINT(1) NOT NULL DEFAULT 0', dbQuery);
      await ensureColumn('products', 'is_new_arrival', 'TINYINT(1) NOT NULL DEFAULT 0', dbQuery);
      await ensureColumn('products', 'is_herbal', 'TINYINT(1) NOT NULL DEFAULT 0', dbQuery);
    },
  },
];

/**
 * Runs all unapplied migrations and records them in `schema_migrations`.
 * Safe to run on every redeploy across Hostinger, Laragon, or any MySQL/MariaDB server.
 */
export async function runMigrations(dbQuery = query) {
  await dbQuery(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(120) PRIMARY KEY,
      description VARCHAR(255) NULL,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const appliedRows = await dbQuery('SELECT id FROM schema_migrations');
  const appliedIds = new Set(appliedRows.map((row) => row.id));

  let appliedCount = 0;
  for (const migration of MIGRATIONS) {
    if (appliedIds.has(migration.id)) {
      continue;
    }
    await migration.up(dbQuery);
    await dbQuery(
      'INSERT INTO schema_migrations (id, description) VALUES (?, ?)',
      [migration.id, migration.description || null]
    );
    appliedCount += 1;
    logger.info(`Applied database migration: ${migration.id}`);
  }

  logger.info(`Database migrations up to date (${appliedCount} newly applied).`);
  return { appliedCount, totalMigrations: MIGRATIONS.length };
}

// Run when invoked directly via `npm run db:migrate`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runMigrations()
    .then(async () => {
      await closePool();
      process.exit(0);
    })
    .catch(async (err) => {
      logger.error(`Database migration failed: ${err.message}`);
      await closePool();
      process.exit(1);
    });
}
