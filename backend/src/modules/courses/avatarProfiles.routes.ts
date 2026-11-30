import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { db, fromSnap, getOr404, Timestamp } from "../../utils/firebase";
import { requireAuth, requireRole } from "../../middleware/auth";

// Tutor "profiles" — a face + a text-to-speech voice — that instructors can
// create and then assign to lessons for avatar-tutor generation.
// Firestore: avatarProfiles/{id}
export const avatarProfilesRouter = Router();

const profiles = () => db.collection("avatarProfiles");

avatarProfilesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const snap = await profiles().orderBy("createdAt", "asc").get();
    res.json({ profiles: snap.docs.map(fromSnap) });
  })
);

const profileSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(1000).optional(),
  presenterImageUrl: z.string().url(),
  voiceProvider: z.enum(["microsoft", "amazon", "elevenlabs"]).default("microsoft"),
  voiceId: z.string().min(1),
  language: z.string().min(2).max(10).default("en-US"),
});

avatarProfilesRouter.post(
  "/",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = profileSchema.parse(req.body);
    const ref = await profiles().add({ ...data, createdById: req.user!.sub, createdAt: Timestamp.now() });
    res.status(201).json({ profile: fromSnap(await ref.get()) });
  })
);

avatarProfilesRouter.patch(
  "/:id",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = profileSchema.partial().parse(req.body);
    const snap = await getOr404("avatarProfiles", req.params.id, "Avatar profile");
    await snap.ref.update(data);
    res.json({ profile: fromSnap(await snap.ref.get()) });
  })
);

avatarProfilesRouter.delete(
  "/:id",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const snap = await getOr404("avatarProfiles", req.params.id, "Avatar profile");
    await snap.ref.delete();
    res.status(204).end();
  })
);
