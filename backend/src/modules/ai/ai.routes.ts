import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../../middleware/auth";
import { asyncHandler } from "../../utils/asyncHandler";
import { db, fromSnap, HttpError } from "../../utils/firebase";
import { env } from "../../config/env";
import { generateText } from "./gemini.service";
import { createAvatarTalk, getAvatarTalk } from "./avatar.service";

export const aiRouter = Router();

// --- AI tutor (any signed-in member) ---
const askSchema = z.object({
  prompt: z.string().min(1).max(8000),
  systemInstruction: z.string().max(2000).optional(),
});

aiRouter.post(
  "/ask",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { prompt, systemInstruction } = askSchema.parse(req.body);
    res.json({ text: await generateText(prompt, systemInstruction) });
  })
);

// --- Lesson script drafting (instructors/admins). Returns text; the
// website saves it into the lesson. ---
const scriptSchema = z.object({
  topic: z.string().min(1).max(300),
  notes: z.string().max(4000).optional(),
  language: z.enum(["ar", "en"]).default("ar"),
});

aiRouter.post(
  "/lesson-script",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const { topic, notes, language } = scriptSchema.parse(req.body);
    const script = await generateText(
      [
        `Write a short, spoken-style lesson script (60-120 seconds when read aloud) on: "${topic}".`,
        language === "ar" ? "Write it in clear Modern Standard Arabic." : "Write it in clear English.",
        notes ? `Notes to incorporate: ${notes}` : "",
        "Plain narration only, no stage directions, no markdown.",
      ]
        .filter(Boolean)
        .join("\n")
    );
    res.json({ script });
  })
);

// --- Talking-avatar lesson video via D-ID (instructors/admins) ---
// Lesson lives at courses/{courseId}/lessons/{lessonId}.
const lessonRef = (courseId: string, lessonId: string) =>
  db.collection("courses").doc(courseId).collection("lessons").doc(lessonId);

const avatarSchema = z.object({
  courseId: z.string().min(1),
  lessonId: z.string().min(1),
  presenterImageUrl: z.string().url().optional(),
  voiceId: z.string().min(1).optional(),
});

aiRouter.post(
  "/avatar",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const { courseId, lessonId, presenterImageUrl, voiceId } = avatarSchema.parse(req.body);
    const ref = lessonRef(courseId, lessonId);
    const snap = await ref.get();
    if (!snap.exists) throw new HttpError(404, "Lesson not found");
    const script = (snap.get("body") as string | undefined)?.trim();
    if (!script) throw new HttpError(422, "Write the lesson text first — the avatar reads it aloud.");
    const image = presenterImageUrl ?? env.dIdDefaultPresenterImageUrl;
    if (!image) throw new HttpError(422, "Add a presenter photo URL for the avatar.");

    try {
      const { talkId } = await createAvatarTalk({
        script,
        presenterImageUrl: image,
        voiceProvider: "microsoft",
        voiceId: voiceId ?? "ar-SA-ZariyahNeural",
        language: "ar",
      });
      await ref.update({ avatarStatus: "PENDING", avatarProviderId: talkId, avatarError: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Avatar generation failed to start";
      await ref.update({ avatarStatus: "FAILED", avatarError: message });
      throw new HttpError(422, message);
    }
    res.status(202).json({ lesson: fromSnap(await ref.get()) });
  })
);

aiRouter.get(
  "/avatar/status",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const { courseId, lessonId } = avatarSchema.pick({ courseId: true, lessonId: true }).parse(req.query);
    const ref = lessonRef(courseId, lessonId);
    const snap = await ref.get();
    if (!snap.exists) throw new HttpError(404, "Lesson not found");
    const talkId = snap.get("avatarProviderId");
    if (snap.get("avatarStatus") === "PENDING" && talkId) {
      const talk = await getAvatarTalk(talkId);
      if (talk.status === "done" && talk.resultUrl) {
        await ref.update({ avatarStatus: "READY", avatarVideoUrl: talk.resultUrl });
      } else if (talk.status === "error" || talk.status === "rejected") {
        await ref.update({ avatarStatus: "FAILED", avatarError: talk.error ?? "Generation failed" });
      }
    }
    res.json({ lesson: fromSnap(await ref.get()) });
  })
);
