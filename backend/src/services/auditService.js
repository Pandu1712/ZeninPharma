import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';

export function createAuditService(dbQuery = query) {
  return {
    async recordAuditLog({
      actor = null,
      action,
      entityType,
      entityId = null,
      details = null,
      ipAddress = null,
    }) {
      try {
        await dbQuery(
          `INSERT INTO audit_logs (
            actor_id, actor_email, actor_role, action, entity_type, entity_id, details_json, ip_address
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            actor?.id || null,
            actor?.email || null,
            actor?.role || null,
            action,
            entityType,
            entityId !== null ? String(entityId) : null,
            details ? JSON.stringify(details) : null,
            ipAddress || null,
          ]
        );
      } catch (err) {
        logger.warn('Failed to write audit log', { action, reason: err.message });
      }
    },

    async listAuditLogs(limit = 100) {
      const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
      return dbQuery(
        `SELECT id, actor_id AS actorId, actor_email AS actorEmail, actor_role AS actorRole,
                action, entity_type AS entityType, entity_id AS entityId,
                details_json AS details, ip_address AS ipAddress, created_at AS createdAt
         FROM audit_logs
         ORDER BY created_at DESC
         LIMIT ${safeLimit}`
      );
    },
  };
}

export const auditService = createAuditService();
