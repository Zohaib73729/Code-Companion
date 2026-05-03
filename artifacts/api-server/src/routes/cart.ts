import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { AddToCartBody, UpdateCartItemBody } from "@workspace/api-zod";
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

async function buildCart(userId: number) {
  const items = await db
    .select()
    .from(cartItemsTable)
    .where(eq(cartItemsTable.userId, userId));

  const enriched = [];
  let total = 0;
  let discount = 0;

  for (const item of items) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
    if (!product) continue;
    const price = parseFloat(String(product.price));
    const discountAmt = parseFloat(String(product.discount)) / 100;
    const subtotal = price * (1 - discountAmt) * item.quantity;
    total += price * item.quantity;
    discount += price * discountAmt * item.quantity;
    enriched.push({
      productId: item.productId,
      product: formatProduct(product),
      quantity: item.quantity,
      subtotal: Math.round(subtotal * 100) / 100,
    });
  }

  return {
    items: enriched,
    total: Math.round(total * 100) / 100,
    itemCount: enriched.reduce((sum, i) => sum + i.quantity, 0),
    discount: Math.round(discount * 100) / 100,
    finalTotal: Math.round((total - discount) * 100) / 100,
  };
}

router.get("/cart", requireAuth, async (req, res) => {
  res.json(await buildCart(req.userId!));
});

router.post("/cart/items", requireAuth, async (req, res) => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }
  const { productId, quantity } = parsed.data;

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId)).limit(1);
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  if (product.stock < quantity) { res.status(400).json({ error: "Insufficient stock" }); return; }

  const [existing] = await db.select().from(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, req.userId!), eq(cartItemsTable.productId, productId)))
    .limit(1);

  if (existing) {
    await db.update(cartItemsTable)
      .set({ quantity: existing.quantity + quantity, updatedAt: new Date() })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({ userId: req.userId!, productId, quantity });
  }

  res.json(await buildCart(req.userId!));
});

router.put("/cart/items/:productId", requireAuth, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid productId" }); return; }

  const parsed = UpdateCartItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  if (parsed.data.quantity <= 0) {
    await db.delete(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, req.userId!), eq(cartItemsTable.productId, productId)));
  } else {
    await db.update(cartItemsTable)
      .set({ quantity: parsed.data.quantity, updatedAt: new Date() })
      .where(and(eq(cartItemsTable.userId, req.userId!), eq(cartItemsTable.productId, productId)));
  }

  res.json(await buildCart(req.userId!));
});

router.delete("/cart/items/:productId", requireAuth, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid productId" }); return; }

  await db.delete(cartItemsTable)
    .where(and(eq(cartItemsTable.userId, req.userId!), eq(cartItemsTable.productId, productId)));

  res.json(await buildCart(req.userId!));
});

router.delete("/cart", requireAuth, async (req, res) => {
  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId!));
  res.json({ message: "Cart cleared" });
});

export default router;
