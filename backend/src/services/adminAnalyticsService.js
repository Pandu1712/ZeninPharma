import { query } from '../config/db.js';

export function createAdminAnalyticsService(dbQuery = query) {
  return {
    async getDashboardAnalytics() {
      const [
        orderStatsRows,
        customerRows,
        productRows,
        lowStockRows,
        expiringRows,
        recentOrders,
        salesTrends,
        topSellingProducts,
        categoryPerformance,
      ] = await Promise.all([
        dbQuery(
          `SELECT
             COUNT(*) AS totalOrders,
             COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS totalRevenue,
             SUM(CASE WHEN order_status IN ('PENDING', 'PROCESSING', 'PRESCRIPTION_REVIEW') THEN 1 ELSE 0 END) AS pendingOrders,
             SUM(CASE WHEN order_status = 'DELIVERED' THEN 1 ELSE 0 END) AS completedOrders,
             SUM(CASE WHEN order_status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelledOrders
           FROM orders`
        ),
        dbQuery("SELECT COUNT(*) AS totalCustomers FROM users WHERE role = 'CUSTOMER'"),
        dbQuery('SELECT COUNT(*) AS totalProducts FROM products'),
        dbQuery(
          `SELECT p.id, p.sku, p.name, i.quantity_available AS quantityAvailable, i.reorder_level AS reorderLevel
           FROM inventory i
           INNER JOIN products p ON p.id = i.product_id
           WHERE i.quantity_available <= i.reorder_level
           ORDER BY i.quantity_available ASC
           LIMIT 10`
        ),
        dbQuery(
          `SELECT p.id, p.sku, p.name, i.batch_number AS batchNumber, i.expiry_date AS expiryDate,
                  i.quantity_available AS quantityAvailable
           FROM inventory i
           INNER JOIN products p ON p.id = i.product_id
           WHERE i.expiry_date IS NOT NULL
             AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 90 DAY)
           ORDER BY i.expiry_date ASC
           LIMIT 10`
        ),
        dbQuery(
          `SELECT o.order_number AS orderNumber, u.full_name AS customerName,
                  o.total_amount AS totalAmount, o.order_status AS orderStatus,
                  o.payment_status AS paymentStatus, o.created_at AS createdAt
           FROM orders o
           INNER JOIN users u ON u.id = o.user_id
           ORDER BY o.created_at DESC
           LIMIT 8`
        ),
        dbQuery(
          `SELECT DATE(created_at) AS date,
                  COUNT(*) AS ordersCount,
                  COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) AS revenue
           FROM orders
           WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
           GROUP BY DATE(created_at)
           ORDER BY date ASC`
        ),
        dbQuery(
          `SELECT oi.sku_snapshot AS sku, oi.name_snapshot AS name,
                  SUM(oi.quantity) AS unitsSold,
                  COALESCE(SUM(oi.line_total), 0) AS revenue
           FROM order_items oi
           GROUP BY oi.sku_snapshot, oi.name_snapshot
           ORDER BY unitsSold DESC
           LIMIT 5`
        ),
        dbQuery(
          `SELECT COALESCE(c.name, 'Uncategorized') AS categoryName,
                  COUNT(DISTINCT p.id) AS productCount,
                  COALESCE(SUM(oi.line_total), 0) AS revenue
           FROM products p
           LEFT JOIN categories c ON c.id = p.category_id
           LEFT JOIN order_items oi ON oi.product_id = p.id
           GROUP BY c.name
           ORDER BY revenue DESC`
        ),
      ]);

      const stats = orderStatsRows[0] || {};
      return {
        kpis: {
          totalOrders: Number(stats.totalOrders || 0),
          totalRevenue: Number(stats.totalRevenue || 0),
          pendingOrders: Number(stats.pendingOrders || 0),
          completedOrders: Number(stats.completedOrders || 0),
          cancelledOrders: Number(stats.cancelledOrders || 0),
          totalCustomers: Number(customerRows[0]?.totalCustomers || 0),
          totalProducts: Number(productRows[0]?.totalProducts || 0),
          lowStockCount: lowStockRows.length,
          expiringCount: expiringRows.length,
        },
        lowStockProducts: lowStockRows,
        expiringProducts: expiringRows,
        recentOrders,
        salesTrends,
        topSellingProducts,
        categoryPerformance,
      };
    },
  };
}

export const adminAnalyticsService = createAdminAnalyticsService();
