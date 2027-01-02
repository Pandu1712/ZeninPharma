import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ensureColumn, MIGRATIONS, runMigrations } from '../src/db/migrateDb.js';

describe('Automatic MySQL Schema & Column Migrations', () => {
  it('adds missing columns idempotently and skips existing columns', async () => {
    const executed = [];
    const existingColumns = new Set(['products.name']);

    const mockQuery = async (sql, params = []) => {
      executed.push({ sql, params });
      if (sql.includes('INFORMATION_SCHEMA.COLUMNS')) {
        const key = `${params[0]}.${params[1]}`;
        return [{ count: existingColumns.has(key) ? 1 : 0 }];
      }
      return { affectedRows: 1 };
    };

    const skipped = await ensureColumn('products', 'name', 'VARCHAR(191) NOT NULL', mockQuery);
    assert.equal(skipped, false);

    const added = await ensureColumn('products', 'gst_percent', 'DECIMAL(5,2) NOT NULL DEFAULT 12.00', mockQuery);
    assert.equal(added, true);
    assert.ok(
      executed.some((entry) => entry.sql.includes('ADD COLUMN `gst_percent`'))
    );
  });

  it('tracks applied migrations in schema_migrations and skips them on redeploy', async () => {
    const applied = new Set();

    const mockQuery = async (sql, params = []) => {
      if (sql.includes('SELECT id FROM schema_migrations')) {
        return [...applied].map((id) => ({ id }));
      }
      if (sql.includes('INSERT INTO schema_migrations')) {
        applied.add(params[0]);
        return { affectedRows: 1 };
      }
      if (sql.includes('INFORMATION_SCHEMA.COLUMNS')) {
        return [{ count: 1 }];
      }
      return { affectedRows: 1 };
    };

    const firstRun = await runMigrations(mockQuery);
    assert.equal(firstRun.appliedCount, MIGRATIONS.length);
    assert.equal(applied.size, MIGRATIONS.length);

    const secondRun = await runMigrations(mockQuery);
    assert.equal(secondRun.appliedCount, 0);
  });
});
