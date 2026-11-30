import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { fromSnap, HttpError } from "../../utils/firebase";
import { requireAuth, requireRole } from "../../middleware/auth";
import { ROLES, usersCol } from "./users.service";

export const usersRouter = Router();

// Current user's profile (created automatically on first call after sign-in).
usersRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: fromSnap(await usersCol().doc(req.user!.sub).get()) });
  })
);

const updateMeSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

usersRouter.patch(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = updateMeSchema.parse(req.body);
    const ref = usersCol().doc(req.user!.sub);
    await ref.update(data);
    res.json({ user: fromSnap(await ref.get()) });
  })
);

// --- Admin: user management ---

usersRouter.get(
  "/users",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (_req, res) => {
    const snap = await usersCol().orderBy("createdAt", "asc").limit(500).get();
    res.json({ users: snap.docs.map(fromSnap) });
  })
);

const roleSchema = z.object({ role: z.enum(ROLES) });

usersRouter.patch(
  "/users/:uid/role",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const { role } = roleSchema.parse(req.body);
    const ref = usersCol().doc(req.params.uid);
    if (!(await ref.get()).exists) throw new HttpError(404, "User not found");
    await ref.update({ role });
    res.json({ user: fromSnap(await ref.get()) });
  })
);
