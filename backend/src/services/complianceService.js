import { query } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { createAuditService } from './auditService.js';

const COMPLIANCE_KEYS = [
  'compliance_approved_for_sales',
  'compliance_restricted_schedules',
  'compliance_require_pharmacist_for_rx',
  'compliance_licensed_seller_name',
  'compliance_licence_number',
  'compliance_grievance_officer_name',
  'compliance_grievance_email',
  'compliance_advertising_restrictions',
  'permitted_pincode_prefixes',
  'blocked_pincodes',
];

export function createComplianceService(dbQuery = query) {
  const audit = createAuditService(dbQuery);

  return {
    async getComplianceRules() {
      const placeholders = COMPLIANCE_KEYS.map(() => '?').join(', ');
      const rows = await dbQuery(
        `SELECT setting_key, setting_value FROM settings WHERE setting_key IN (${placeholders})`,
        COMPLIANCE_KEYS
      );
      const map = {};
      for (const r of rows) map[r.setting_key] = r.setting_value;

      const sellerName = map.compliance_licensed_seller_name || '';
      const licenceNumber = map.compliance_licence_number || '';
      const hasVerifiedLicence = Boolean(sellerName.trim() && licenceNumber.trim());

      return {
        approvedForSales: map.compliance_approved_for_sales === 'true',
        restrictedSchedules: String(map.compliance_restricted_schedules || 'H,H1,X')
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean),
        requirePharmacistForRx: (map.compliance_require_pharmacist_for_rx ?? 'true') === 'true',
        hasVerifiedLicence,
        licensedSellerName: hasVerifiedLicence ? sellerName : null,
        licenceNumber: hasVerifiedLicence ? licenceNumber : null,
        grievanceOfficerName: map.compliance_grievance_officer_name || null,
        grievanceEmail: map.compliance_grievance_email || 'support@zeninpharma.com',
        advertisingRestrictionsEnabled:
          (map.compliance_advertising_restrictions ?? 'true') === 'true',
        permittedPincodePrefixes: map.permitted_pincode_prefixes || '',
        blockedPincodes: map.blocked_pincodes || '',
      };
    },

    async updateComplianceRules(actor, updates = {}, ipAddress = null) {
      const allowed = new Set(COMPLIANCE_KEYS);
      const entries = Object.entries(updates).filter(([k]) => allowed.has(k));
      if (entries.length === 0) {
        throw new AppError('No valid compliance settings provided', 400);
      }

      for (const [key, val] of entries) {
        await dbQuery(
          `INSERT INTO settings (setting_key, setting_value)
           VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [key, String(val ?? '')]
        );
      }

      await audit.recordAuditLog({
        actor,
        action: 'COMPLIANCE_RULES_UPDATE',
        entityType: 'compliance',
        details: { updatedKeys: entries.map(([k]) => k) },
        ipAddress,
      });

      return this.getComplianceRules();
    },
  };
}

export const complianceService = createComplianceService();
