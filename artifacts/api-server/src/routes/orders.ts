import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable, ordersTable, orderItemsTable, usersTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { PlaceOrderBody } from "@workspace/api-zod";
import { requireAuth } from "../lib/session";

const router: IRouter = Router();

function formatProduct(p: typeof productsTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: parseFloat(String(p.price)),
    stock: p.stock,
    category: p.category,
    imageUrl: p.imageUrl,
    discount: parseFloat(String(p.discount)),
    createdAt: p.createdAt.toISOString(),
  };
}

function formatUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
  };
}

async function buildOrder(order: typeof ordersTable.$inferSelect, includeUser = false) {
  const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
  const result: Record<string, unknown> = {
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
  };

  if (includeUser) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId)).limit(1);
    if (user) result.user = formatUser(user);
  }

  return result;
}

// Coupon codes map (simple hash map DSA demo)
const COUPONS: Record<string, number> = {
  "ALGO10": 10,
  "DSA20": 20,
  "SAVE15": 15,
};

router.post("/orders", requireAuth, async (req, res) => {
  const parsed = PlaceOrderBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { paymentMethod, shippingAddress, couponCode } = parsed.data;

  const cartItems = await db.select().from(cartItemsTable).where(eq(cartItemsTable.userId, req.userId!));
  if (cartItems.length === 0) { res.status(400).json({ error: "Cart is empty" }); return; }

  let total = 0;
  let productDiscount = 0;
  const orderItemsData = [];

  for (const item of cartItems) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
    if (!product) continue;
    if (product.stock < item.quantity) {
      res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      return;
    }
    const price = parseFloat(String(product.price));
    const discountRate = parseFloat(String(product.discount)) / 100;
    const subtotal = price * (1 - discountRate) * item.quantity;
    total += price * item.quantity;
    productDiscount += price * discountRate * item.quantity;
    orderItemsData.push({
      productId: product.id,
      productName: product.name,
      quantity: item.quantity,
      unitPrice: String(price),
      subtotal: String(Math.round(subtotal * 100) / 100),
    });
  }

  // Apply coupon (hash map lookup — O(1))
  let couponDiscount = 0;
  if (couponCode && COUPONS[couponCode]) {
    couponDiscount = (total - productDiscount) * (COUPONS[couponCode] / 100);
  }

  const discount = productDiscount + couponDiscount;
  const finalTotal = total - discount;

  const [order] = await db.insert(ordersTable).values({
    userId: req.userId!,
    status: "pending",
    total: String(Math.round(total * 100) / 100),
    discount: String(Math.round(discount * 100) / 100),
    finalTotal: String(Math.round(finalTotal * 100) / 100),
    paymentMethod,
    shippingAddress,
  }).returning();

  for (const item of orderItemsData) {
    await db.insert(orderItemsTable).values({ orderId: order.id, ...item });
    // Decrement stock (vector update)
    await db.update(productsTable)
      .set({ stock: db.$count(productsTable) })
      .where(eq(productsTable.id, item.productId));
  }

  // Decrement product stock
  for (const item of cartItems) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
    if (product) {
      await db.update(productsTable).set({ stock: Math.max(0, product.stock - item.quantity) }).where(eq(productsTable.id, item.productId));
    }
  }

  // Clear cart (queue dequeue)
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId!));

  res.status(201).json(await buildOrder(order));
});

router.get("/orders", requireAuth, async (req, res) => {
  // Orders stored in a queue (FIFO) — ordered by creation time
  const orders = await db.select().from(ordersTable)
    .where(eq(ordersTable.userId, req.userId!))
    .orderBy(desc(ordersTable.createdAt));

  const formatted = await Promise.all(orders.map(o => buildOrder(o)));
  res.json({ orders: formatted, total: formatted.length });
});

router.get("/orders/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [order] = await db.select().from(ordersTable).where(
    and(eq(ordersTable.id, id), eq(ordersTable.userId, req.userId!))
  ).limit(1);

  if (!order) { res.status(404).json({ error: "Order not found" }); return; }
  res.json(await buildOrder(order));
});

export default router;
