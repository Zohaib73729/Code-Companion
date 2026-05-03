import { Request, Response, NextFunction } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

declare module "express" {
  interface Request {
    userId?: number;
    userRole?: string;
  }
}

const SESSION_COOKIE = "session_user_id";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function setSession(res: Response, userId: number): void {
  res.cookie(SESSION_COOKIE, String(userId), {
    httpOnly: true,
    maxAge: MAX_AGE,
    sameSite: "lax",
  });
}

export function clearSession(res: Response): void {
  res.clearCookie(SESSION_COOKIE);
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const rawId = req.cookies?.[SESSION_COOKIE];
  if (!rawId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const userId = parseInt(rawId, 10);
  if (isNaN(userId)) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  req.userId = user.id;
  req.userRole = user.role;
  next();
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  await requireAuth(req, res, async () => {
    if (req.userRole !== "admin") {
      res.status(403).json({ error: "Forbidden: admin only" });
      return;
    }
    next();
  });
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const rawId = req.cookies?.[SESSION_COOKIE];
  if (rawId) {
    const userId = parseInt(rawId, 10);
    if (!isNaN(userId)) {
      req.userId = userId;
    }
  }
  next();
}
