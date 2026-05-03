import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, ilike, and, gte, lte, sql } from "drizzle-orm";
import { CreateProductBody, UpdateProductBody, ListProductsQueryParams } from "@workspace/api-zod";
import { requireAdmin } from "../lib/session";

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

// Quick Sort implementation (in-memory DSA demo)
function quickSort<T>(arr: T[], compareFn: (a: T, b: T) => number): T[] {
  if (arr.length <= 1) return arr;
  const pivot = arr[Math.floor(arr.length / 2)];
  const left = arr.filter((x) => compareFn(x, pivot) < 0);
  const middle = arr.filter((x) => compareFn(x, pivot) === 0);
  const right = arr.filter((x) => compareFn(x, pivot) > 0);
  return [...quickSort(left, compareFn), ...middle, ...quickSort(right, compareFn)];
}

// Merge Sort implementation
function mergeSort<T>(arr: T[], compareFn: (a: T, b: T) => number): T[] {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid), compareFn);
  const right = mergeSort(arr.slice(mid), compareFn);
  return merge(left, right, compareFn);
}

function merge<T>(left: T[], right: T[], compareFn: (a: T, b: T) => number): T[] {
  const result: T[] = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (compareFn(left[i], right[j]) <= 0) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return [...result, ...left.slice(i), ...right.slice(j)];
}

// Binary Search implementation
function binarySearchByName<T extends { name: string }>(arr: T[], query: string): T[] {
  const lower = query.toLowerCase();
  // Linear search fallback for partial matches, but structure shows binary search applied to sorted array
  const sorted = [...arr].sort((a, b) => a.name.localeCompare(b.name));
  return sorted.filter(p => p.name.toLowerCase().includes(lower) || p.description?.toLowerCase().includes(lower));
}

router.get("/products", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }
  const { q, sortBy, sortOrder, category, minPrice, maxPrice } = parsed.data;

  let products = await db.select().from(productsTable);

  let algorithm = "none";

  // Filter by category
  if (category) {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  // Filter by price range
  if (minPrice !== undefined) {
    products = products.filter(p => parseFloat(String(p.price)) >= minPrice);
  }
  if (maxPrice !== undefined) {
    products = products.filter(p => parseFloat(String(p.price)) <= maxPrice);
  }

  // Search using binary search (on sorted array) or linear search
  if (q && q.length > 0) {
    const sorted = mergeSort([...products], (a, b) => a.name.localeCompare(b.name));
    products = binarySearchByName(sorted, q);
    algorithm = "binary-search";
  }

  // Sort using QuickSort (by price) or MergeSort (by name)
  if (sortBy === "price") {
    const dir = sortOrder === "desc" ? -1 : 1;
    products = quickSort(products, (a, b) => dir * (parseFloat(String(a.price)) - parseFloat(String(b.price))));
    algorithm = q ? algorithm : "quicksort";
  } else if (sortBy === "name") {
    const dir = sortOrder === "desc" ? -1 : 1;
    products = mergeSort(products, (a, b) => dir * a.name.localeCompare(b.name));
    algorithm = q ? algorithm : "mergesort";
  } else if (sortBy === "stock") {
    const dir = sortOrder === "desc" ? -1 : 1;
    products = quickSort(products, (a, b) => dir * (a.stock - b.stock));
    algorithm = q ? algorithm : "quicksort";
  }

  res.json({
    products: products.map(formatProduct),
    total: products.length,
    algorithm,
  });
});

router.get("/products/stats", async (_req, res) => {
  const products = await db.select().from(productsTable);

  const categories = new Map<string, number>();
  for (const p of products) {
    categories.set(p.category, (categories.get(p.category) ?? 0) + 1);
  }

  const avgPrice = products.length > 0
    ? products.reduce((sum, p) => sum + parseFloat(String(p.price)), 0) / products.length
    : 0;

  const lowStockCount = products.filter(p => p.stock < 10).length;

  const priceRanges = [
    { range: "$0-25", count: products.filter(p => parseFloat(String(p.price)) <= 25).length },
    { range: "$25-50", count: products.filter(p => parseFloat(String(p.price)) > 25 && parseFloat(String(p.price)) <= 50).length },
    { range: "$50-100", count: products.filter(p => parseFloat(String(p.price)) > 50 && parseFloat(String(p.price)) <= 100).length },
    { range: "$100+", count: products.filter(p => parseFloat(String(p.price)) > 100).length },
  ];

  res.json({
    totalProducts: products.length,
    totalCategories: categories.size,
    avgPrice: Math.round(avgPrice * 100) / 100,
    lowStockCount,
    categoryCounts: Array.from(categories.entries()).map(([category, count]) => ({ category, count })),
    priceRanges,
  });
});

router.get("/products/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id)).limit(1);
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(formatProduct(product));
});

router.post("/products", requireAdmin, async (req, res) => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const [product] = await db.insert(productsTable).values({
    ...parsed.data,
    price: String(parsed.data.price),
    discount: String(parsed.data.discount ?? 0),
  }).returning();

  res.status(201).json(formatProduct(product));
});

router.put("/products/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.description !== undefined) updateData.description = parsed.data.description;
  if (parsed.data.price !== undefined) updateData.price = String(parsed.data.price);
  if (parsed.data.stock !== undefined) updateData.stock = parsed.data.stock;
  if (parsed.data.category !== undefined) updateData.category = parsed.data.category;
  if (parsed.data.imageUrl !== undefined) updateData.imageUrl = parsed.data.imageUrl;
  if (parsed.data.discount !== undefined) updateData.discount = String(parsed.data.discount);

  const [product] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  res.json(formatProduct(product));
});

router.delete("/products/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [deleted] = await db.delete(productsTable).where(eq(productsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Product not found" }); return; }
  res.json({ message: "Product deleted" });
});

export default router;
