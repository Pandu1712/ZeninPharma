import { query, withTransaction } from '../config/db.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { createAuditService } from './auditService.js';

/**
 * Pure FEFO (First Expiry, First Out) batch selector.
 * Never selects blocked or expired batches. Prevents overselling.
 */
export function selectFefoBatches(batches = [], requiredQty, referenceDate = new Date()) {
  const needed = Number(requiredQty);
  if (!Number.isInteger(needed) || needed <= 0) {
    throw new AppError('Required quantity must be a positive integer', 400);
  }

  const refTime = new Date(referenceDate).getTime();

  const sellable = batches
    .filter((b) => {
      if (b.is_blocked || b.isBlocked) return false;
      const avail = Number(b.available_quantity ?? b.availableQuantity ?? 0);
      if (avail <= 0) return false;
      const expRaw = b.expiry_date ?? b.expiryDate;
      if (!expRaw) return false;
      const expTime = new Date(expRaw).getTime();
      return !Number.isNaN(expTime) && expTime > refTime;
    })
    .sort((a, b) => {
      const expA = new Date(a.expiry_date ?? a.expiryDate).getTime();
      const expB = new Date(b.expiry_date ?? b.expiryDate).getTime();
      return expA - expB;
    });

  let remaining = needed;
  const allocations = [];

  for (const batch of sellable) {
    if (remaining <= 0) break;
    const avail = Number(batch.available_quantity ?? batch.availableQuantity ?? 0);
    const take = Math.min(avail, remaining);
    allocations.push({
      batchId: batch.id,
      batchNumber: batch.batch_number ?? batch.batchNumber,
      expiryDate: batch.expiry_date ?? batch.expiryDate,
      quantity: take,
    });
    remaining -= take;
  }

  if (remaining > 0) {
    throw new AppError(
      `Insufficient sellable (non-expired, unblocked) batch stock. Short by ${remaining} unit(s).`,
      400
    );
  }

  return allocations;
}

export function createBatchInventoryService(dbQuery = query, runTx = withTransaction) {
  const audit = createAuditService(dbQuery);

  async function syncProductInventorySummary(execQuery, productId) {
    const rows = await execQuery(
      `SELECT COALESCE(SUM(CASE WHEN is_blocked = 0 AND expiry_date > CURDATE() THEN available_quantity ELSE 0 END), 0) AS sellableQty,
              MIN(CASE WHEN is_blocked = 0 AND expiry_date > CURDATE() AND available_quantity > 0 THEN expiry_date ELSE NULL END) AS nearestExpiry
       FROM product_batches
       WHERE product_id = ?`,
      [productId]
    );
    const sellableQty = Number(rows[0]?.sellableQty || 0);
    const nearestExpiry = rows[0]?.nearestExpiry || null;
    await execQuery(
      `UPDATE inventory
       SET quantity_available = ?, expiry_date = COALESCE(?, expiry_date)
       WHERE product_id = ?`,
      [sellableQty, nearestExpiry, productId]
    );
  }

  return {
    /**
     * Locks product_batches rows with FOR UPDATE inside a transaction and reserves FEFO stock.
     */
    async reserveStockForOrder(txQuery, orderId, items = []) {
      for (const item of items) {
        const productId = item.productId || item.product_id;
        const qty = Number(item.quantity);

        const batches = await txQuery(
          `SELECT * FROM product_batches
           WHERE product_id = ?
           ORDER BY expiry_date ASC
           FOR UPDATE`,
          [productId]
        );

        const allocations = selectFefoBatches(batches, qty);

        for (const alloc of allocations) {
          await txQuery(
            `UPDATE product_batches
             SET available_quantity = available_quantity - ?,
                 reserved_quantity = reserved_quantity + ?
             WHERE id = ?`,
            [alloc.quantity, alloc.quantity, alloc.batchId]
          );

          await txQuery(
            `INSERT INTO order_batch_allocations (order_id, product_id, batch_id, quantity, status)
             VALUES (?, ?, ?, ?, 'reserved')`,
            [orderId, productId, alloc.batchId, alloc.quantity]
          );

          await txQuery(
            `INSERT INTO inventory_movements (product_id, batch_id, batch_number, movement_type, quantity, notes)
             VALUES (?, ?, ?, 'RESERVE', ?, ?)`,
            [productId, alloc.batchId, alloc.batchNumber, alloc.quantity, `Order #${orderId}`]
          );
        }

        await syncProductInventorySummary(txQuery, productId);
      }
    },

    /**
     * Releases reserved stock back to available_quantity upon eligible order cancellation.
     */
    async releaseReservedStock(txQuery, orderId, actorId = null) {
      const allocs = await txQuery(
        `SELECT a.*, b.batch_number
         FROM order_batch_allocations a
         INNER JOIN product_batches b ON b.id = a.batch_id
         WHERE a.order_id = ? AND a.status = 'reserved'
         FOR UPDATE`,
        [orderId]
      );

      const touchedProducts = new Set();
      for (const alloc of allocs) {
        await txQuery(
          `UPDATE product_batches
           SET available_quantity = available_quantity + ?,
               reserved_quantity = GREATEST(reserved_quantity - ?, 0)
           WHERE id = ?`,
          [alloc.quantity, alloc.quantity, alloc.batch_id]
        );

        await txQuery(
          "UPDATE order_batch_allocations SET status = 'released' WHERE id = ?",
          [alloc.id]
        );

        await txQuery(
          `INSERT INTO inventory_movements (product_id, batch_id, batch_number, movement_type, quantity, actor_id, notes)
           VALUES (?, ?, ?, 'RELEASE', ?, ?, ?)`,
          [alloc.product_id, alloc.batch_id, alloc.batch_number, alloc.quantity, actorId, `Cancelled Order #${orderId}`]
        );
        touchedProducts.add(alloc.product_id);
      }

      for (const pid of touchedProducts) {
        await syncProductInventorySummary(txQuery, pid);
      }
      return allocs.length;
    },

    /**
     * Permanently deducts reserved stock upon confirmed fulfillment.
     */
    async deductReservedStock(txQuery, orderId, actorId = null) {
      const allocs = await txQuery(
        `SELECT a.*, b.batch_number
         FROM order_batch_allocations a
         INNER JOIN product_batches b ON b.id = a.batch_id
         WHERE a.order_id = ? AND a.status = 'reserved'
         FOR UPDATE`,
        [orderId]
      );

      for (const alloc of allocs) {
        await txQuery(
          `UPDATE product_batches
           SET reserved_quantity = GREATEST(reserved_quantity - ?, 0)
           WHERE id = ?`,
          [alloc.quantity, alloc.batch_id]
        );

        await txQuery(
          "UPDATE order_batch_allocations SET status = 'deducted' WHERE id = ?",
          [alloc.id]
        );

        await txQuery(
          `INSERT INTO inventory_movements (product_id, batch_id, batch_number, movement_type, quantity, actor_id, notes)
           VALUES (?, ?, ?, 'DEDUCT', ?, ?, ?)`,
          [alloc.product_id, alloc.batch_id, alloc.batch_number, alloc.quantity, actorId, `Fulfilled Order #${orderId}`]
        );
      }
      return allocs.length;
    },

    // --- Suppliers & Purchase Entries ---
    async listSuppliers() {
      return dbQuery('SELECT * FROM suppliers ORDER BY name ASC');
    },

    async createSupplier(actor, data, ipAddress = null) {
      if (!data.name) throw new AppError('Supplier name is required', 400);
      const res = await dbQuery(
        `INSERT INTO suppliers (name, contact_person, phone, email, address, gst_number)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          String(data.name).trim(),
          data.contactPerson || null,
          data.phone || null,
          data.email || null,
          data.address || null,
          data.gstNumber || null,
        ]
      );
      await audit.recordAuditLog({
        actor,
        action: 'SUPPLIER_CREATE',
        entityType: 'supplier',
        entityId: res.insertId,
        details: { name: data.name },
        ipAddress,
      });
      return { id: res.insertId, name: data.name };
    },

    async listPurchaseEntries() {
      return dbQuery(
        `SELECT pe.id, s.name AS supplierName, p.sku, p.name AS productName,
                b.batch_number AS batchNumber, pe.invoice_number AS invoiceNumber,
                pe.purchase_date AS purchaseDate, pe.quantity, pe.unit_cost AS unitCost,
                pe.total_cost AS totalCost, pe.created_at AS createdAt
         FROM purchase_entries pe
         INNER JOIN suppliers s ON s.id = pe.supplier_id
         INNER JOIN products p ON p.id = pe.product_id
         INNER JOIN product_batches b ON b.id = pe.batch_id
         ORDER BY pe.created_at DESC`
      );
    },

    async createPurchaseEntry(actor, data, ipAddress = null) {
      const { supplierId, productId, batchNumber, manufacturingDate, expiryDate, quantity, unitCost, invoiceNumber, purchaseDate, notes } = data;
      const qty = Number(quantity);
      if (!supplierId || !productId || !batchNumber || !expiryDate || !Number.isInteger(qty) || qty <= 0) {
        throw new AppError('supplierId, productId, batchNumber, expiryDate, and positive quantity are required', 400);
      }

      return runTx(async (txQuery) => {
        const existingBatch = await txQuery(
          'SELECT id FROM product_batches WHERE product_id = ? AND batch_number = ? LIMIT 1 FOR UPDATE',
          [productId, String(batchNumber).trim()]
        );

        let batchId;
        if (existingBatch.length > 0) {
          batchId = existingBatch[0].id;
          await txQuery(
            'UPDATE product_batches SET available_quantity = available_quantity + ?, supplier_id = ? WHERE id = ?',
            [qty, supplierId, batchId]
          );
        } else {
          const bRes = await txQuery(
            `INSERT INTO product_batches (
              product_id, supplier_id, batch_number, manufacturing_date, expiry_date, available_quantity
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [productId, supplierId, String(batchNumber).trim(), manufacturingDate || null, expiryDate, qty]
          );
          batchId = bRes.insertId;
        }

        const unit = Number(unitCost || 0);
        const total = Math.round(unit * qty * 100) / 100;
        const pDate = purchaseDate || new Date().toISOString().slice(0, 10);

        const peRes = await txQuery(
          `INSERT INTO purchase_entries (
            supplier_id, product_id, batch_id, invoice_number, purchase_date, quantity, unit_cost, total_cost, notes, actor_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [supplierId, productId, batchId, invoiceNumber || null, pDate, qty, unit, total, notes || null, actor?.id || null]
        );

        await txQuery(
          `INSERT INTO inventory_movements (product_id, batch_id, batch_number, movement_type, quantity, expiry_date, notes, actor_id)
           VALUES (?, ?, ?, 'STOCK_IN', ?, ?, ?, ?)`,
          [productId, batchId, batchNumber, qty, expiryDate, `Purchase #${peRes.insertId}`, actor?.id || null]
        );

        await syncProductInventorySummary(txQuery, productId);

        await audit.recordAuditLog({
          actor,
          action: 'PURCHASE_ENTRY_CREATE',
          entityType: 'purchase_entry',
          entityId: peRes.insertId,
          details: { productId, batchNumber, quantity: qty, totalCost: total },
          ipAddress,
        });

        return { purchaseEntryId: peRes.insertId, batchId, quantityAdded: qty };
      });
    },

    // --- Batch Listing, Adjustments & Alerts ---
    async listBatches() {
      return dbQuery(
        `SELECT b.id, b.product_id AS productId, p.sku, p.name AS productName,
                s.name AS supplierName, b.batch_number AS batchNumber,
                b.manufacturing_date AS manufacturingDate, b.expiry_date AS expiryDate,
                b.available_quantity AS availableQuantity, b.reserved_quantity AS reservedQuantity,
                b.damaged_quantity AS damagedQuantity, b.returned_quantity AS returnedQuantity,
                b.is_blocked AS isBlocked, b.block_reason AS blockReason
         FROM product_batches b
         INNER JOIN products p ON p.id = b.product_id
         LEFT JOIN suppliers s ON s.id = b.supplier_id
         ORDER BY b.expiry_date ASC`
      );
    },

    async adjustBatch(actor, batchId, { type, quantity = 0, reason = '' }, ipAddress = null) {
      return runTx(async (txQuery) => {
        const rows = await txQuery('SELECT * FROM product_batches WHERE id = ? LIMIT 1 FOR UPDATE', [batchId]);
        if (rows.length === 0) throw new AppError('Batch not found', 404);
        const batch = rows[0];
        const qty = Number(quantity || 0);

        if (type === 'BLOCK') {
          await txQuery('UPDATE product_batches SET is_blocked = 1, block_reason = ? WHERE id = ?', [
            reason || 'Blocked by administrator',
            batchId,
          ]);
        } else if (type === 'UNBLOCK') {
          await txQuery('UPDATE product_batches SET is_blocked = 0, block_reason = NULL WHERE id = ?', [
            batchId,
          ]);
        } else if (type === 'DAMAGED') {
          if (qty <= 0 || qty > batch.available_quantity) {
            throw new AppError('Invalid damaged quantity', 400);
          }
          await txQuery(
            `UPDATE product_batches
             SET available_quantity = available_quantity - ?, damaged_quantity = damaged_quantity + ?
             WHERE id = ?`,
            [qty, qty, batchId]
          );
          await txQuery(
            `INSERT INTO inventory_movements (product_id, batch_id, batch_number, movement_type, quantity, notes, actor_id)
             VALUES (?, ?, ?, 'DAMAGED', ?, ?, ?)`,
            [batch.product_id, batchId, batch.batch_number, qty, reason || 'Marked damaged', actor?.id || null]
          );
        } else if (type === 'RETURNED') {
          if (qty <= 0) throw new AppError('Invalid returned quantity', 400);
          await txQuery(
            `UPDATE product_batches
             SET returned_quantity = returned_quantity + ?, available_quantity = available_quantity + ?
             WHERE id = ?`,
            [qty, qty, batchId]
          );
          await txQuery(
            `INSERT INTO inventory_movements (product_id, batch_id, batch_number, movement_type, quantity, notes, actor_id)
             VALUES (?, ?, ?, 'RETURNED', ?, ?, ?)`,
            [batch.product_id, batchId, batch.batch_number, qty, reason || 'Customer return restocked', actor?.id || null]
          );
        } else {
          throw new AppError('Unsupported batch adjustment type', 400);
        }

        await syncProductInventorySummary(txQuery, batch.product_id);
        await audit.recordAuditLog({
          actor,
          action: `BATCH_${type}`,
          entityType: 'product_batch',
          entityId: batchId,
          details: { quantity: qty, reason },
          ipAddress,
        });

        return { batchId, type };
      });
    },

    async getConfigurableThresholds() {
      const rows = await dbQuery(
        "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('low_stock_threshold', 'near_expiry_days')"
      );
      const map = {};
      for (const r of rows) map[r.setting_key] = Number(r.setting_value);
      return {
        lowStockThreshold: map.low_stock_threshold ?? 10,
        nearExpiryDays: map.near_expiry_days ?? 90,
      };
    },

    async getInventoryAlerts() {
      const { lowStockThreshold, nearExpiryDays } = await this.getConfigurableThresholds();
      const [lowStock, nearExpiry, expired] = await Promise.all([
        dbQuery(
          `SELECT p.id, p.sku, p.name, COALESCE(SUM(b.available_quantity), 0) AS totalAvailable
           FROM products p
           LEFT JOIN product_batches b ON b.product_id = p.id AND b.is_blocked = 0 AND b.expiry_date > CURDATE()
           GROUP BY p.id
           HAVING totalAvailable <= ?`,
          [lowStockThreshold]
        ),
        dbQuery(
          `SELECT b.id, p.sku, p.name, b.batch_number AS batchNumber, b.expiry_date AS expiryDate, b.available_quantity AS availableQuantity
           FROM product_batches b
           INNER JOIN products p ON p.id = b.product_id
           WHERE b.expiry_date > CURDATE() AND b.expiry_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
           ORDER BY b.expiry_date ASC`,
          [nearExpiryDays]
        ),
        dbQuery(
          `SELECT b.id, p.sku, p.name, b.batch_number AS batchNumber, b.expiry_date AS expiryDate, b.available_quantity AS availableQuantity
           FROM product_batches b
           INNER JOIN products p ON p.id = b.product_id
           WHERE b.expiry_date <= CURDATE() AND b.available_quantity > 0`,
          []
        ),
      ]);

      return {
        thresholds: { lowStockThreshold, nearExpiryDays },
        lowStock,
        nearExpiry,
        expired,
      };
    },

    async getInventoryReport() {
      return dbQuery(
        `SELECT p.sku, p.name,
                COUNT(b.id) AS batchCount,
                COALESCE(SUM(b.available_quantity), 0) AS availableQuantity,
                COALESCE(SUM(b.reserved_quantity), 0) AS reservedQuantity,
                COALESCE(SUM(b.damaged_quantity), 0) AS damagedQuantity,
                COALESCE(SUM(b.returned_quantity), 0) AS returnedQuantity
         FROM products p
         LEFT JOIN product_batches b ON b.product_id = p.id
         GROUP BY p.id
         ORDER BY p.name ASC`
      );
    },
  };
}

export const batchInventoryService = createBatchInventoryService();
