import { getApiHealthStatus, getDatabaseHealthStatus } from '../services/healthService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export function getHealth(_req, res) {
  const health = getApiHealthStatus();
  return sendSuccess(res, {
    statusCode: 200,
    message: 'API is healthy',
    data: health,
  });
}

export async function getDbHealth(_req, res) {
  const dbHealth = await getDatabaseHealthStatus();
  if (!dbHealth.connected) {
    return sendError(res, {
      statusCode: 503,
      message: 'Database unavailable',
      errors: dbHealth,
    });
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Database is connected',
    data: dbHealth,
  });
}
