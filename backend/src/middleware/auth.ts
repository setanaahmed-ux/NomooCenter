import { NextFunction, Request, Response } from "express";
import { adminAuth, db } from "../utils/firebase";

// The website signs users in with Firebase Authentication and sends the ID
// token as `Authorization: Bearer <token>`. We verify it and read the user's
// role from users/{uid} (the website creates that doc on first sign-in).

export type Role = "MEMBER" | "INSTRUCTOR" | "ADMIN";

export interface AuthUser {
  sub: string;
  role: Role;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Please sign in first" });
  }
  adminAuth
    .verifyIdToken(header.slice("Bearer ".length))
    .then(async (decoded) => {
      const profile = await db.collection("users").doc(decoded.uid).get();
      const role = (profile.get("role") as Role | undefined) ?? "MEMBER";
      req.user = { sub: decoded.uid, role };
      next();
    })
    .catch(() => res.status(401).json({ error: "Your session has expired, please sign in again" }));
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}
