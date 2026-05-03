import { Router, type IRouter } from "express";
import { db, wishlistTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { AddToWishlistBody } from "@workspace/api-zod";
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

router.get("/wishlist", requireAuth, async (req, res) => {
  const items = await db.select().from(wishlistTable).where(eq(wishlistTable.userId, req.userId!));
  const products = [];
  for (const item of items) {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
    if (product) products.push(formatProduct(product));
  }
  res.json({ products });
});

router.post("/wishlist", requireAuth, async (req, res) => {
  const parsed = AddToWishlistBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const { productId } = parsed.data;
  const [existing] = await db.select().from(wishlistTable)
    .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.productId, productId)))
    .limit(1);

  if (!existing) {
    await db.insert(wishlistTable).values({ userId: req.userId!, productId });
  }
  res.json({ message: "Added to wishlist" });
});

router.delete("/wishlist/:productId", requireAuth, async (req, res) => {
  const productId = parseInt(req.params.productId);
  if (isNaN(productId)) { res.status(400).json({ error: "Invalid productId" }); return; }

  await db.delete(wishlistTable)
    .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.productId, productId)));

  res.json({ message: "Removed from wishlist" });
});

export default router;
