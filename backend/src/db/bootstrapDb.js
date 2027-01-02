import { query } from '../config/db.js';
import { ROLES } from '../constants/roles.js';
import { createSuperAdmin } from '../cli/createSuperAdmin.js';
import { initDatabase } from './initDb.js';
import { runMigrations } from './migrateDb.js';
import { seedCatalogue2025 } from './seedCatalogue2025.js';
import { logger } from '../utils/logger.js';

/**
 * Automatically ensures MySQL schema tables & columns exist (via idempotent schema.sql
 * + versioned migrations), seeds the 2025 catalogue if the products table is empty,
 * and creates the initial SUPER_ADMIN when INITIAL_ADMIN_EMAIL + INITIAL_ADMIN_PASSWORD
 * are configured and no SUPER_ADMIN exists.
 * Never throws to prevent taking down the HTTP server (503).
 */
export async function bootstrapDatabase() {
  try {
    await initDatabase();
    await runMigrations(query);
  } catch (err) {
    logger.error('Automatic schema initialization or migration failed', { message: err.message });
    return;
  }

  try {
    const countRows = await query('SELECT COUNT(*) AS count FROM products');
    const productCount = Number(countRows[0]?.count || 0);
    if (productCount === 0) {
      logger.info('Products table is empty — seeding Zenin 2025 catalogue...');
      await seedCatalogue2025(query);
    } else {
      logger.info(`Products table already populated (${productCount} rows). Skipping seed.`);
    }
  } catch (err) {
    logger.error('Automatic catalogue seeding failed', { message: err.message });
  }

  try {
    const adminEmail = String(process.env.INITIAL_ADMIN_EMAIL || '').trim();
    const adminPassword = String(process.env.INITIAL_ADMIN_PASSWORD || '').trim();
    const adminName = String(process.env.INITIAL_ADMIN_NAME || 'Zenin Super Admin').trim();

    if (adminEmail && adminPassword) {
      const existingAdmins = await query('SELECT id FROM users WHERE role = ? LIMIT 1', [
        ROLES.SUPER_ADMIN,
      ]);
      if (existingAdmins.length === 0) {
        const created = await createSuperAdmin({
          fullName: adminName,
          email: adminEmail,
          password: adminPassword,
          dbQuery: query,
        });
        logger.info('Initial SUPER_ADMIN created from env configuration', {
          email: created.email,
          role: created.role,
        });
      }
    }
  } catch (err) {
    logger.error('Automatic SUPER_ADMIN bootstrap failed', { message: err.message });
  }
}
