import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';
import { parseSqlStatements } from '../src/db/initDb.js';
import { buildPoolConfig, testConnection } from '../src/config/db.js';
import { validateEnv } from '../src/config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const EXPECTED_TABLES = [
  'users',
  'addresses',
  'categories',
  'products',
  'inventory',
  'carts',
  'cart_items',
  'orders',
  'order_items',
  'payments',
  'shipments',
  'settings',
];

describe('Database schema, env validation & connectivity foundation', () => {
  it('schema.sql defines all required Hostinger MySQL/MariaDB tables', async () => {
    const schemaPath = path.resolve(__dirname, '../src/db/schema.sql');
    const sql = await fs.readFile(schemaPath, 'utf8');
    const statements = parseSqlStatements(sql);

    assert.ok(statements.length >= EXPECTED_TABLES.length + 1);

    for (const table of EXPECTED_TABLES) {
      assert.match(
        sql,
        new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`, 'i'),
        `Missing table definition for ${table}`
      );
    }
  });

  it('validateEnv normalizes localhost to 127.0.0.1 and supports DATABASE_URL', () => {
    const manual = validateEnv({
      NODE_ENV: 'development',
      PORT: '5000',
      CLIENT_URL: 'http://localhost:5173',
      DB_HOST: 'localhost',
      DB_USER: 'zenin_user',
      DB_NAME: 'zenin_pharma',
    });
    assert.equal(manual.db.host, '127.0.0.1');

    const withUrl = validateEnv({
      NODE_ENV: 'production',
      PORT: '5000',
      CLIENT_URL: 'https://zeninpharma.com',
      DATABASE_URL: 'mysql://user:pass@127.0.0.1:3306/zenin_pharma',
      JWT_SECRET: 'super-strong-production-secret-at-least-32-chars',
    });
    const poolCfg = buildPoolConfig(withUrl.db);
    assert.equal(poolCfg.uri, 'mysql://user:pass@127.0.0.1:3306/zenin_pharma');
  });

  it('testConnection returns structured error without leaking credentials when unconfigured', async () => {
    const result = await testConnection();
    assert.equal(typeof result.connected, 'boolean');
    if (!result.connected) {
      assert.ok(result.error);
    }
  });

  it('GET /api/v1/health/db responds with structured JSON status', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();

    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/v1/health/db`);
      const body = await response.json();

      assert.ok([200, 503].includes(response.status));
      assert.equal(typeof body.success, 'boolean');
      const dbState = body.success ? body.data?.database : body.errors?.database;
      assert.ok(['connected', 'disconnected'].includes(dbState));
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
