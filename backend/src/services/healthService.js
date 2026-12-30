import { testConnection } from '../config/db.js';
import env from '../config/env.js';

/**
 * Returns overall API health metadata without exposing secrets.
 */
export function getApiHealthStatus() {
  return {
    service: 'Zenin Pharmaceuticals API',
    status: 'healthy',
    environment: env.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}

/**
 * Checks MySQL/MariaDB pool connectivity.
 */
export async function getDatabaseHealthStatus() {
  const result = await testConnection();
  return {
    connected: result.connected,
    database: result.connected ? 'connected' : 'disconnected',
    ...(result.error && { reason: result.error }),
    timestamp: new Date().toISOString(),
  };
}
