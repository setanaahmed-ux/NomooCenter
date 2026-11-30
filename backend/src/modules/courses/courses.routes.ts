import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { db, fromSnap, getOr404, HttpError, Timestamp } from "../../utils/firebase";
import { requireAuth, requireRole } from "../../middleware/auth";
import { env } from "../../config/env";
import { generateText } from "../ai/gemini.service";
import { createAvatarTalk, getAvatarTalk } from "./avatar.service";

// Firestore layout:
//   courses/{courseId}  { title, description, createdAt }
//   lessons/{lessonId}  { courseId, title, script, order, avatarProfileId,
//                         avatarStatus, avatarVideoUrl, avatarProviderId, avatarError, createdAt }
// AvatarStatus: "NONE" | "PENDING" | "READY" | "FAILED"
export const coursesRouter = Router();

const courses = () => db.collection("courses");
const lessons = () => db.collection("lessons");

async function lessonsFor(courseId: string) {
  const snap = await lessons().where("courseId", "==", courseId).get();
  return snap.docs.map(fromSnap).sort((a, b) => a.order - b.order);
}

coursesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const snap = await courses().orderBy("createdAt", "desc").get();
    const items = await Promise.all(
      snap.docs.map(async (d) => ({ ...fromSnap(d), lessons: await lessonsFor(d.id) }))
    );
    res.json({ courses: items });
  })
);

const courseSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000).optional(),
});

coursesRouter.post(
  "/",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = courseSchema.parse(req.body);
    const ref = await courses().add({ ...data, createdAt: Timestamp.now() });
    res.status(201).json({ course: { ...fromSnap(await ref.get()), lessons: [] } });
  })
);

coursesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const snap = await getOr404("courses", req.params.id, "Course");
    const courseLessons = await lessonsFor(snap.id);
    const profileIds = [...new Set(courseLessons.map((l) => l.avatarProfileId).filter(Boolean))];
    const profiles = await Promise.all(profileIds.map((id) => db.collection("avatarProfiles").doc(id).get()));
    const byId = Object.fromEntries(profiles.filter((p) => p.exists).map((p) => [p.id, fromSnap(p)]));
    res.json({
      course: {
        ...fromSnap(snap),
        lessons: courseLessons.map((l) => ({ ...l, avatarProfile: byId[l.avatarProfileId] ?? null })),
      },
    });
  })
);

coursesRouter.patch(
  "/:id",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = courseSchema.partial().parse(req.body);
    const snap = await getOr404("courses", req.params.id, "Course");
    await snap.ref.update(data);
    res.json({ course: fromSnap(await snap.ref.get()) });
  })
);

coursesRouter.delete(
  "/:id",
  requireAuth,
  requireRole("ADMIN"),
  asyncHandler(async (req, res) => {
    const snap = await getOr404("courses", req.params.id, "Course");
    const batch = db.batch();
    (await lessons().where("courseId", "==", snap.id).get()).docs.forEach((d) => batch.delete(d.ref));
    batch.delete(snap.ref);
    await batch.commit();
    res.status(204).end();
  })
);

const lessonSchema = z.object({
  title: z.string().trim().min(1).max(200),
  script: z.string().min(1).max(20000),
  order: z.number().int().min(0).default(0),
  avatarProfileId: z.string().nullable().optional(),
});

async function assertProfileExists(id: string | null | undefined) {
  if (id) await getOr404("avatarProfiles", id, "Avatar profile");
}

coursesRouter.post(
  "/:id/lessons",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = lessonSchema.parse(req.body);
    const course = await getOr404("courses", req.params.id, "Course");
    await assertProfileExists(data.avatarProfileId);
    const ref = await lessons().add({
      ...data,
      avatarProfileId: data.avatarProfileId ?? null,
      courseId: course.id,
      avatarStatus: "NONE",
      avatarVideoUrl: null,
      avatarProviderId: null,
      avatarError: null,
      createdAt: Timestamp.now(),
    });
    res.status(201).json({ lesson: fromSnap(await ref.get()) });
  })
);

coursesRouter.patch(
  "/lessons/:lessonId",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = lessonSchema.partial().parse(req.body);
    const snap = await getOr404("lessons", req.params.lessonId, "Lesson");
    await assertProfileExists(data.avatarProfileId);
    await snap.ref.update(data);
    res.json({ lesson: fromSnap(await snap.ref.get()) });
  })
);

coursesRouter.delete(
  "/lessons/:lessonId",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const snap = await getOr404("lessons", req.params.lessonId, "Lesson");
    await snap.ref.delete();
    res.status(204).end();
  })
);

// --- Gemini: draft/refine a lesson script from a topic + notes. Feeds
// straight into the avatar-tutor pipeline below. ---
const scriptGenSchema = z.object({
  topic: z.string().min(1).max(300),
  notes: z.string().max(4000).optional(),
});

coursesRouter.post(
  "/lessons/:lessonId/script/generate",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const { topic, notes } = scriptGenSchema.parse(req.body);
    const snap = await getOr404("lessons", req.params.lessonId, "Lesson");
    const script = await generateText(
      [
        `Write a short, spoken-style lesson script (60-120 seconds when read aloud) on: "${topic}".`,
        notes ? `Notes to incorporate: ${notes}` : "",
        "Plain narration only, no stage directions, no markdown.",
      ]
        .filter(Boolean)
        .join("\n")
    );
    await snap.ref.update({ script });
    res.json({ lesson: fromSnap(await snap.ref.get()) });
  })
);

// --- Avatar tutor generation (D-ID text-to-speech + talking avatar) ---

coursesRouter.post(
  "/lessons/:lessonId/avatar/generate",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const snap = await getOr404("lessons", req.params.lessonId, "Lesson");
    const lesson = snap.data()!;
    const profileSnap = lesson.avatarProfileId
      ? await db.collection("avatarProfiles").doc(lesson.avatarProfileId).get()
      : undefined;
    const profile = profileSnap?.exists ? profileSnap.data()! : undefined;

    const presenterImageUrl = profile?.presenterImageUrl ?? env.dIdDefaultPresenterImageUrl;
    if (!presenterImageUrl) {
      throw new HttpError(
        422,
        "No presenter image available. Assign an avatar profile to this lesson, or set D_ID_DEFAULT_PRESENTER_IMAGE_URL."
      );
    }

    try {
      const { talkId } = await createAvatarTalk({
        script: lesson.script,
        presenterImageUrl,
        voiceProvider: profile?.voiceProvider ?? "microsoft",
        voiceId: profile?.voiceId ?? "en-US-JennyNeural",
        language: profile?.language ?? "en-US",
      });
      await snap.ref.update({ avatarStatus: "PENDING", avatarProviderId: talkId, avatarError: null });
      res.status(202).json({ lesson: fromSnap(await snap.ref.get()) });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Avatar generation failed to start";
      await snap.ref.update({ avatarStatus: "FAILED", avatarError: message });
      throw new HttpError(422, message);
    }
  })
);

// Poll-on-demand: checks D-ID for status and syncs it to Firestore.
coursesRouter.get(
  "/lessons/:lessonId/avatar/status",
  asyncHandler(async (req, res) => {
    const snap = await getOr404("lessons", req.params.lessonId, "Lesson");
    const lesson = snap.data()!;
    if (lesson.avatarStatus !== "PENDING" || !lesson.avatarProviderId) {
      return res.json({ lesson: fromSnap(snap) });
    }

    const talk = await getAvatarTalk(lesson.avatarProviderId);
    if (talk.status === "done" && talk.resultUrl) {
      await snap.ref.update({ avatarStatus: "READY", avatarVideoUrl: talk.resultUrl });
    } else if (talk.status === "error" || talk.status === "rejected") {
      await snap.ref.update({ avatarStatus: "FAILED", avatarError: talk.error ?? "Generation failed" });
    }
    res.json({ lesson: fromSnap(await snap.ref.get()) });
  })
);
