import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import env from '../config/env.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Splits a SQL script into individual executable statements.
 */
export function parseSqlStatements(sqlContent) {
  const withoutComments = sqlContent
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  return withoutComments
    .split(/;\s*(?:\r?\n|$)/)
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0);
}

export async function initDatabase() {
  const hasDatabaseUrl = Boolean(env.db.databaseUrl);
  const hasManualDb = Boolean(env.db.user && env.db.database);
  if (!hasDatabaseUrl && !hasManualDb) {
    throw new Error('DATABASE_URL or DB_USER + DB_NAME must be set before running db:init.');
  }

  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  const statements = parseSqlStatements(schemaSql);

  const connection = hasDatabaseUrl
    ? await mysql.createConnection(env.db.databaseUrl)
    : await mysql.createConnection({
        host: env.db.host,
        port: env.db.port,
        database: env.db.database,
        user: env.db.user,
        password: env.db.password,
      });

  try {
    for (const statement of statements) {
      await connection.query(statement);
    }
    logger.info(`Database schema initialized (${statements.length} statements executed).`);
  } finally {
    await connection.end();
  }
}

// Run when invoked directly via `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  initDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      logger.error(`Database initialization failed: ${err.message}`);
      process.exit(1);
    });
}
