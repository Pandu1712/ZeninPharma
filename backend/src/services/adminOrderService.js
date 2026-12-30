import { query, withTransaction } from '../config/db.js';
import { ALL_ORDER_STATUSES, ORDER_STATUSES } from '../constants/orderStatuses.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { createBatchInventoryService } from './batchInventoryService.js';

export function buildInvoiceHtml(order, items = []) {
  const addr =
    typeof order.address_snapshot_json === 'string'
      ? JSON.parse(order.address_snapshot_json)
      : order.address_snapshot_json || {};
  const invoiceNo = order.invoice_number || `INV-${order.order_number}`;

  const rowsHtml = items
    .map(
      (i) => `
      <tr>
        <td>${i.name_snapshot || i.name}</td>
        <td>${i.sku_snapshot || i.sku}</td>
        <td>${i.quantity}</td>
        <td>₹${Number(i.unit_price ?? i.unitPrice).toFixed(2)}</td>
        <td>₹${Number(i.line_total ?? i.lineTotal).toFixed(2)}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Invoice ${invoiceNo}</title></head>
<body style="font-family: Arial, sans-serif; color: #0c2344; padding: 24px;">
  <h1 style="margin:0;">Zenin Pharmaceuticals</h1>
  <p style="color:#158a43; margin-top:4px;">Tax Invoice • ${invoiceNo}</p>
  <p><strong>Order:</strong> ${order.order_number} | <strong>Date:</strong> ${new Date(order.created_at || Date.now()).toLocaleDateString()}</p>
  <p><strong>Ship To:</strong> ${addr.recipient_name || addr.recipientName || ''}, ${addr.line1 || ''}, ${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}</p>
  <table border="1" cellpadding="8" cellspacing="0" width="100%" style="border-collapse:collapse; margin-top:16px;">
    <thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p style="margin-top:16px;">Subtotal: ₹${Number(order.subtotal).toFixed(2)} | Discount: ₹${Number(order.discount_amount || 0).toFixed(2)} | GST: ₹${Number(order.tax_amount || 0).toFixed(2)} | Shipping: ₹${Number(order.shipping_fee || 0).toFixed(2)}</p>
  <h2>Grand Total: ₹${Number(order.total_amount).toFixed(2)}</h2>
</body>
</html>`;
}

export function createAdminOrderService(dbQuery = query, runTx = withTransaction) {
  const batchSvc = createBatchInventoryService(dbQuery, runTx);
  return {
    async listOrders({ orderNumber = '', paymentStatus = '', orderStatus = '', startDate = '', endDate = '' } = {}) {
      const conditions = ['1=1'];
      const params = [];

      if (orderNumber && String(orderNumber).trim()) {
        conditions.push('o.order_number LIKE ?');
        params.push(`%${String(orderNumber).trim()}%`);
      }
      if (paymentStatus && String(paymentStatus).trim()) {
        conditions.push('o.payment_status = ?');
        params.push(String(paymentStatus).trim());
      }
      if (orderStatus && String(orderStatus).trim()) {
        conditions.push('o.order_status = ?');
        params.push(String(orderStatus).trim());
      }
      if (startDate) {
        conditions.push('DATE(o.created_at) >= ?');
        params.push(startDate);
      }
      if (endDate) {
        conditions.push('DATE(o.created_at) <= ?');
        params.push(endDate);
      }

      return dbQuery(
        `SELECT o.id, o.order_number AS orderNumber, u.full_name AS customerName, u.email AS customerEmail,
                o.subtotal, o.discount_amount AS discountAmount, o.tax_amount AS taxAmount,
                o.shipping_fee AS shippingFee, o.total_amount AS totalAmount,
                o.order_status AS orderStatus, o.payment_status AS paymentStatus,
                o.prescription_status AS prescriptionStatus,
                o.cancellation_status AS cancellationStatus, o.return_status AS returnStatus,
                s.awb_code AS awbCode, s.courier_name AS courierName, s.status AS shipmentStatus,
                o.created_at AS createdAt
         FROM orders o
         INNER JOIN users u ON u.id = o.user_id
         LEFT JOIN shipments s ON s.order_id = o.id
         WHERE ${conditions.join(' AND ')}
         ORDER BY o.created_at DESC`,
        params
      );
    },

    async updateOrderStatus(orderNumber, status) {
      if (!ALL_ORDER_STATUSES.includes(status)) {
        throw new AppError(`Invalid order status. Allowed: ${ALL_ORDER_STATUSES.join(', ')}`, 400);
      }
      const res = await dbQuery('UPDATE orders SET order_status = ? WHERE order_number = ?', [
        status,
        orderNumber,
      ]);
      if (res.affectedRows === 0) throw new AppError('Order not found', 404);

      if ([ORDER_STATUSES.PACKED, ORDER_STATUSES.SHIPPED].includes(status)) {
        const rows = await dbQuery('SELECT id FROM orders WHERE order_number = ? LIMIT 1', [
          orderNumber,
        ]);
        if (rows.length > 0) {
          await batchSvc.deductReservedStock(dbQuery, rows[0].id);
        }
      }

      return { orderNumber, orderStatus: status };
    },

    async verifyPrescription(orderNumber, decision) {
      if (!['approved', 'rejected'].includes(decision)) {
        throw new AppError('Prescription decision must be approved or rejected', 400);
      }
      const nextOrderStatus =
        decision === 'approved' ? ORDER_STATUSES.CONFIRMED : ORDER_STATUSES.CANCELLED;
      const res = await dbQuery(
        'UPDATE orders SET prescription_status = ?, order_status = ? WHERE order_number = ?',
        [decision, nextOrderStatus, orderNumber]
      );
      if (res.affectedRows === 0) throw new AppError('Order not found', 404);
      return { orderNumber, prescriptionStatus: decision, orderStatus: nextOrderStatus };
    },

    async handleCancellation(orderNumber, decision) {
      if (!['approved', 'rejected'].includes(decision)) {
        throw new AppError('Cancellation decision must be approved or rejected', 400);
      }
      const res = await dbQuery(
        `UPDATE orders
         SET cancellation_status = ?,
             order_status = CASE WHEN ? = 'approved' THEN 'CANCELLED' ELSE order_status END
         WHERE order_number = ?`,
        [decision, decision, orderNumber]
      );
      if (res.affectedRows === 0) throw new AppError('Order not found', 404);

      if (decision === 'approved') {
        const rows = await dbQuery('SELECT id FROM orders WHERE order_number = ? LIMIT 1', [
          orderNumber,
        ]);
        if (rows.length > 0) {
          await batchSvc.releaseReservedStock(dbQuery, rows[0].id);
        }
      }

      return { orderNumber, cancellationStatus: decision };
    },

    async handleReturn(orderNumber, decision) {
      if (!['approved', 'rejected'].includes(decision)) {
        throw new AppError('Return decision must be approved or rejected', 400);
      }
      const res = await dbQuery(
        `UPDATE orders
         SET return_status = ?,
             order_status = CASE WHEN ? = 'approved' THEN 'RETURNED' ELSE order_status END
         WHERE order_number = ?`,
        [decision, decision, orderNumber]
      );
      if (res.affectedRows === 0) throw new AppError('Order not found', 404);
      return { orderNumber, returnStatus: decision };
    },

    async generateInvoice(orderNumber) {
      const orders = await dbQuery('SELECT * FROM orders WHERE order_number = ? LIMIT 1', [
        orderNumber,
      ]);
      if (orders.length === 0) throw new AppError('Order not found', 404);
      const order = orders[0];

      const invoiceNumber = order.invoice_number || `INV-${order.order_number}`;
      if (!order.invoice_number) {
        await dbQuery('UPDATE orders SET invoice_number = ? WHERE id = ?', [
          invoiceNumber,
          order.id,
        ]);
        order.invoice_number = invoiceNumber;
      }

      const items = await dbQuery('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      return { invoiceNumber, html: buildInvoiceHtml(order, items) };
    },
  };
}

export const adminOrderService = createAdminOrderService();
