import mysql from 'mysql2/promise';
import env from './env.js';
import { logger } from '../utils/logger.js';

let pool = null;

/**
 * Builds mysql2 pool options from DATABASE_URL or manual DB_* env vars.
 * Never logs or returns credentials.
 */
export function buildPoolConfig(dbConfig = env.db) {
  if (dbConfig.databaseUrl) {
    return {
      uri: dbConfig.databaseUrl,
      waitForConnections: true,
      connectionLimit: dbConfig.connectionLimit,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    };
  }

  return {
    host: dbConfig.host || '127.0.0.1',
    port: dbConfig.port || 3306,
    database: dbConfig.database,
    user: dbConfig.user,
    password: dbConfig.password,
    waitForConnections: true,
    connectionLimit: dbConfig.connectionLimit || 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  };
}

/**
 * Returns a singleton mysql2/promise connection pool configured from env vars.
 */
export function getPool() {
  if (!pool) {
    const config = buildPoolConfig(env.db);
    pool = config.uri ? mysql.createPool(config.uri) : mysql.createPool(config);
  }
  return pool;
}

/**
 * Executes a parameterized SQL query using the shared pool.
 */
export async function query(sql, params = []) {
  const activePool = getPool();
  const [rows] = await activePool.execute(sql, params);
  return rows;
}

/**
 * Executes a callback inside an ACID MySQL transaction with automatic commit/rollback.
 */
export async function withTransaction(callback) {
  const activePool = getPool();
  const connection = await activePool.getConnection();
  try {
    await connection.beginTransaction();
    const txQuery = async (sql, params = []) => {
      const [rows] = await connection.execute(sql, params);
      return rows;
    };
    const result = await callback(txQuery, connection);
    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

/**
 * Verifies database connectivity without exposing credentials in errors.
 */
export async function testConnection() {
  const hasConfig = Boolean(env.db.databaseUrl || (env.db.user && env.db.database));
  if (!hasConfig) {
    return {
      connected: false,
      error: 'Database credentials are not configured in environment variables.',
    };
  }

  try {
    const activePool = getPool();
    const connection = await activePool.getConnection();
    await connection.ping();
    connection.release();
    return { connected: true };
  } catch (err) {
    logger.error('Database connection check failed', { code: err.code || 'DB_ERROR' });
    return {
      connected: false,
      error: err.code || 'Unable to connect to MySQL/MariaDB server',
    };
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
