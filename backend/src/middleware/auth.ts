import { NextFunction, Request, Response } from "express";
import { DecodedIdToken } from "firebase-admin/auth";
import { adminAuth } from "../utils/firebase";
import { ensureProfile, Role } from "../modules/users/users.service";

// Users sign in on the website with Firebase Authentication (email/password
// or Google). The browser sends its Firebase ID token as
// `Authorization: Bearer <token>`; we verify it here and load the user's
// profile (and role) from Firestore, creating it on first sign-in.

export interface AuthUser {
  sub: string; // Firebase uid
  role: Role;
  email: string | null;
  name: string;
  avatarUrl: string | null;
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
  let decoded: DecodedIdToken;
  adminAuth
    .verifyIdToken(header.slice("Bearer ".length))
    .then((d) => {
      decoded = d;
      return ensureProfile(d);
    })
    .then((profile) => {
      req.user = {
        sub: decoded.uid,
        role: profile.role,
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.avatarUrl,
      };
      next();
    })
    .catch((err) => {
      if (decoded) return next(err); // token was fine; a Firestore error
      res.status(401).json({ error: "Your session has expired, please sign in again" });
    });
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
}

// Compact author info stored alongside posts/comments/sessions.
export function authorOf(user: AuthUser) {
  return { id: user.sub, name: user.name, avatarUrl: user.avatarUrl, role: user.role };
}
