import { Router, type IRouter } from "express";
import { db, usersTable, productsTable, ordersTable, orderItemsTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "../lib/session";

const router: IRouter = Router();

function formatUser(u: typeof usersTable.$inferSelect) {
  return { id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.createdAt.toISOString() };
}

async function buildOrder(order: typeof ordersTable.$inferSelect) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);
  return {
    id: order.id,
    userId: order.userId,
    status: order.status,
    items: items.map(i => ({
      productId: i.productId,
      productName: i.productName,
      quantity: i.quantity,
      unitPrice: parseFloat(String(i.unitPrice)),
      subtotal: parseFloat(String(i.subtotal)),
    })),
    total: parseFloat(String(order.total)),
    discount: parseFloat(String(order.discount)),
    finalTotal: parseFloat(String(order.finalTotal)),
    paymentMethod: order.paymentMethod,
    shippingAddress: order.shippingAddress,
    createdAt: order.createdAt.toISOString(),
    user: user ? formatUser(user) : undefined,
  };
}

router.get("/admin/stats", requireAdmin, async (_req, res) => {
  const users = await db.select().from(usersTable);
  const products = await db.select().from(productsTable);
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  const allItems = await db.select().from(orderItemsTable);

  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(String(o.finalTotal)), 0);
  const pendingOrders = orders.filter(o => o.status === "pending").length;

  // Top products by sales (using map for O(1) lookup — hash map DSA demo)
  const productSales = new Map<number, { productName: string; totalSold: number; revenue: number }>();
  for (const item of allItems) {
    const existing = productSales.get(item.productId);
    if (existing) {
      existing.totalSold += item.quantity;
      existing.revenue += parseFloat(String(item.subtotal));
    } else {
      productSales.set(item.productId, {
        productName: item.productName,
        totalSold: item.quantity,
        revenue: parseFloat(String(item.subtotal)),
      });
    }
  }
  const topProducts = Array.from(productSales.entries())
    .map(([productId, data]) => ({ productId, ...data }))
    .sort((a, b) => b.totalSold - a.totalSold)
    .slice(0, 5);

  const statusCounts = new Map<string, number>();
  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
  }

  const recentOrders = await Promise.all(orders.slice(0, 5).map(o => buildOrder(o)));

  res.json({
    totalUsers: users.length,
    totalProducts: products.length,
    totalOrders: orders.length,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    pendingOrders,
    recentOrders,
    topProducts,
    ordersByStatus: Array.from(statusCounts.entries()).map(([status, count]) => ({ status, count })),
  });
});

router.get("/admin/orders", requireAdmin, async (_req, res) => {
  const orders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt));
  const formatted = await Promise.all(orders.map(o => buildOrder(o)));
  res.json({ orders: formatted, total: formatted.length });
});

router.get("/admin/users", requireAdmin, async (_req, res) => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  res.json({ users: users.map(formatUser), total: users.length });
});

export default router;
