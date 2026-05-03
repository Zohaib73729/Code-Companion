# AlgoMart — E-Commerce DSA Application

## Overview

A professional full-stack e-commerce web application built to showcase Data Structures & Algorithms concepts. Built with React + Vite (frontend) and Express 5 (backend), backed by PostgreSQL.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/ecommerce-dsa)
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **UI**: shadcn/ui + Tailwind CSS + Framer Motion

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)

## Features

### User Module
- Registration and login with SHA-256 password hashing
- Session cookies (no JWT)
- Role-based access (user / admin)
- Demo accounts: user@test.com/user123 and admin@test.com/admin123

### Product Module
- Full product catalog with category filters and price range filtering
- Search, sort by name/price/stock
- Discount system per product
- DSA: QuickSort (price), MergeSort (name), Binary Search (search)

### Cart System
- Add, update quantity, remove items
- Dynamic total with discount calculation
- Coupon codes: ALGO10 (10%), DSA20 (20%), SAVE15 (15%)
- DSA: Vector (dynamic array) metaphor

### Order System
- Place orders from cart
- Order history (FIFO queue metaphor)
- Order status: pending → processing → shipped → delivered → cancelled

### Wishlist
- Save products to wishlist
- Move items to cart

### Admin Panel
- Dashboard stats: total users, products, orders, revenue
- Top selling products (HashMap for O(1) accumulation)
- Product CRUD operations
- All orders and all users views

## DSA Concepts Demonstrated

| Concept | Where Used |
|---|---|
| QuickSort | Sort products by price |
| MergeSort | Sort products by name |
| Binary Search | Product search on sorted array |
| HashMap / Map | Order stats accumulation, coupon lookup |
| Queue (FIFO) | Order history display |
| Stack (LIFO) | Undo/history metaphor |
| Vector | Cart items (dynamic array) |

## Database Schema

- `users` — user accounts with role (user/admin)
- `products` — product catalog
- `cart_items` — per-user cart (linked to users + products)
- `orders` — placed orders
- `order_items` — line items per order
- `wishlist` — per-user saved products

## API Routes

All routes are under `/api`:

- `POST /auth/register` — register
- `POST /auth/login` — login
- `POST /auth/logout` — logout
- `GET /auth/me` — current user
- `GET /products` — list with search/sort/filter
- `GET /products/stats` — catalog statistics
- `GET/POST/PUT/DELETE /products/:id` — CRUD (admin)
- `GET/POST /cart` — get cart, add item
- `PUT/DELETE /cart/items/:productId` — update/remove cart item
- `GET/POST /orders` — list orders, place order
- `GET /orders/:id` — order detail
- `GET/POST /wishlist` — get/add wishlist
- `DELETE /wishlist/:productId` — remove from wishlist
- `GET /admin/stats` — admin dashboard
- `GET /admin/orders` — all orders (admin)
- `GET /admin/users` — all users (admin)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
