import { query } from '../config/db.js';
import { ROLES } from '../constants/roles.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { hashPassword, sanitizeUser } from '../utils/authTokens.js';

export function createUserService(dbQuery = query) {
  return {
    async getProfile(userId) {
      const rows = await dbQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [userId]);
      if (rows.length === 0) throw new AppError('User not found', 404);
      return sanitizeUser(rows[0]);
    },

    async updateProfile(userId, { fullName, phone }) {
      const updates = [];
      const params = [];

      if (fullName !== undefined) {
        updates.push('full_name = ?');
        params.push(String(fullName).trim());
      }
      if (phone !== undefined) {
        updates.push('phone = ?');
        params.push(phone ? String(phone).trim() : null);
      }

      if (updates.length > 0) {
        params.push(userId);
        await dbQuery(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
      }

      return this.getProfile(userId);
    },

    async deactivateOwnAccount(userId) {
      await dbQuery('UPDATE users SET is_active = 0 WHERE id = ?', [userId]);
      await dbQuery('UPDATE user_sessions SET is_revoked = 1 WHERE user_id = ?', [userId]);
    },

    async listAddresses(userId) {
      return dbQuery(
        `SELECT id, label, recipient_name AS recipientName, phone, line1, line2,
                city, state, pincode, country, is_default AS isDefault, created_at AS createdAt
         FROM addresses
         WHERE user_id = ?
         ORDER BY is_default DESC, created_at DESC`,
        [userId]
      );
    },

    async createAddress(userId, data) {
      if (data.isDefault) {
        await dbQuery('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
      }

      const result = await dbQuery(
        `INSERT INTO addresses (
          user_id, label, recipient_name, phone, line1, line2, city, state, pincode, country, is_default
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          data.label ? String(data.label).trim() : 'Home',
          String(data.recipientName).trim(),
          String(data.phone).trim(),
          String(data.line1).trim(),
          data.line2 ? String(data.line2).trim() : null,
          String(data.city).trim(),
          String(data.state).trim(),
          String(data.pincode).trim(),
          data.country ? String(data.country).trim() : 'India',
          data.isDefault ? 1 : 0,
        ]
      );

      const rows = await dbQuery(
        `SELECT id, label, recipient_name AS recipientName, phone, line1, line2,
                city, state, pincode, country, is_default AS isDefault
         FROM addresses WHERE id = ? LIMIT 1`,
        [result.insertId]
      );
      return rows[0];
    },

    async updateAddress(userId, addressId, data) {
      const existing = await dbQuery(
        'SELECT id FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
        [addressId, userId]
      );
      if (existing.length === 0) throw new AppError('Address not found', 404);

      if (data.isDefault) {
        await dbQuery('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [userId]);
      }

      await dbQuery(
        `UPDATE addresses
         SET label = ?, recipient_name = ?, phone = ?, line1 = ?, line2 = ?,
             city = ?, state = ?, pincode = ?, country = ?, is_default = ?
         WHERE id = ? AND user_id = ?`,
        [
          data.label ? String(data.label).trim() : 'Home',
          String(data.recipientName).trim(),
          String(data.phone).trim(),
          String(data.line1).trim(),
          data.line2 ? String(data.line2).trim() : null,
          String(data.city).trim(),
          String(data.state).trim(),
          String(data.pincode).trim(),
          data.country ? String(data.country).trim() : 'India',
          data.isDefault ? 1 : 0,
          addressId,
          userId,
        ]
      );

      const rows = await dbQuery(
        `SELECT id, label, recipient_name AS recipientName, phone, line1, line2,
                city, state, pincode, country, is_default AS isDefault
         FROM addresses WHERE id = ? LIMIT 1`,
        [addressId]
      );
      return rows[0];
    },

    async deleteAddress(userId, addressId) {
      const result = await dbQuery('DELETE FROM addresses WHERE id = ? AND user_id = ?', [
        addressId,
        userId,
      ]);
      if (result.affectedRows === 0) throw new AppError('Address not found', 404);
    },

    // --- Admin User Management ---

    async adminListUsers() {
      const rows = await dbQuery('SELECT * FROM users ORDER BY created_at DESC');
      return rows.map(sanitizeUser);
    },

    async adminCreateUser(actorRole, { fullName, email, phone, password, role }) {
      const privilegedTargets = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
      if (privilegedTargets.includes(role) && actorRole !== ROLES.SUPER_ADMIN) {
        throw new AppError('Only SUPER_ADMIN can create ADMIN or SUPER_ADMIN accounts', 403);
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const existing = await dbQuery('SELECT id FROM users WHERE email = ? LIMIT 1', [
        normalizedEmail,
      ]);
      if (existing.length > 0) {
        throw new AppError('An account with this email already exists', 409);
      }

      const passwordHash = await hashPassword(password);
      const result = await dbQuery(
        `INSERT INTO users (full_name, email, phone, password_hash, role, email_verified)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [
          String(fullName).trim(),
          normalizedEmail,
          phone ? String(phone).trim() : null,
          passwordHash,
          role,
        ]
      );

      const rows = await dbQuery('SELECT * FROM users WHERE id = ? LIMIT 1', [result.insertId]);
      return sanitizeUser(rows[0]);
    },

    async adminUpdateUserStatus(actorId, targetUserId, isActive) {
      if (Number(actorId) === Number(targetUserId) && !isActive) {
        throw new AppError('Administrators cannot deactivate their own active session', 400);
      }

      const result = await dbQuery('UPDATE users SET is_active = ? WHERE id = ?', [
        isActive ? 1 : 0,
        targetUserId,
      ]);
      if (result.affectedRows === 0) throw new AppError('User not found', 404);

      if (!isActive) {
        await dbQuery('UPDATE user_sessions SET is_revoked = 1 WHERE user_id = ?', [targetUserId]);
      }

      return this.getProfile(targetUserId);
    },

    async adminUpdateUserRole(actorId, actorRole, targetUserId, newRole) {
      if (Number(actorId) === Number(targetUserId)) {
        throw new AppError('Administrators cannot change their own role', 400);
      }

      const existing = await dbQuery('SELECT role FROM users WHERE id = ? LIMIT 1', [targetUserId]);
      if (existing.length === 0) throw new AppError('User not found', 404);

      const targetCurrentRole = existing[0].role;
      const privileged = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
      if (
        (privileged.includes(targetCurrentRole) || privileged.includes(newRole)) &&
        actorRole !== ROLES.SUPER_ADMIN
      ) {
        throw new AppError('Only SUPER_ADMIN can assign or modify ADMIN/SUPER_ADMIN roles', 403);
      }

      await dbQuery('UPDATE users SET role = ? WHERE id = ?', [newRole, targetUserId]);
      return this.getProfile(targetUserId);
    },
  };
}

export const userService = createUserService();
