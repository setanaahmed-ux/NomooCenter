import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { db, FieldValue, fromSnap, getOr404, HttpError, Timestamp } from "../../utils/firebase";
import { authorOf, requireAuth, requireRole } from "../../middleware/auth";
import { env } from "../../config/env";
import { cancelMeetEvent, createMeetEvent } from "./google.service";

// Firestore layout:
//   liveSessions/{id}                     { title, description, course, host, scheduledStart,
//                                           scheduledEnd, meetLink, calendarEventId, status,
//                                           registrationCount, createdAt }
//   liveSessions/{id}/registrations/{uid} { userId, createdAt }
// SessionStatus: "SCHEDULED" | "LIVE" | "ENDED" | "CANCELLED"
export const liveSessionsRouter = Router();

const sessions = () => db.collection("liveSessions");

// Public list. The Meet link is NOT included — members get it by registering.
liveSessionsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const query =
      req.query.upcoming === "true"
        ? sessions().where("scheduledEnd", ">=", Timestamp.now()).orderBy("scheduledEnd", "asc")
        : sessions().orderBy("scheduledStart", "asc");
    const snap = await query.get();
    const items = snap.docs
      .map((d) => {
        const { meetLink: _hidden, ...rest } = fromSnap(d);
        return rest;
      })
      .sort((a, b) => a.scheduledStart.localeCompare(b.scheduledStart));
    res.json({ sessions: items });
  })
);

const createSessionSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000).optional(),
  courseId: z.string().optional(),
  scheduledStart: z.string().datetime(),
  scheduledEnd: z.string().datetime(),
  // Manual fallback for when Google Meet auto-scheduling isn't configured yet.
  meetLink: z.string().url().optional(),
  attendeeEmails: z.array(z.string().email()).optional(),
});

liveSessionsRouter.post(
  "/",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const data = createSessionSchema.parse(req.body);
    if (new Date(data.scheduledEnd) <= new Date(data.scheduledStart)) {
      throw new HttpError(400, "The session must end after it starts");
    }

    let course = null;
    if (data.courseId) {
      const c = await getOr404("courses", data.courseId, "Course");
      course = { id: c.id, title: c.get("title") };
    }

    let meetLink = data.meetLink;
    let calendarEventId: string | null = null;
    if (env.googleMeetConfigured) {
      const event = await createMeetEvent({
        title: data.title,
        description: data.description,
        startISO: data.scheduledStart,
        endISO: data.scheduledEnd,
        attendeeEmails: data.attendeeEmails,
      });
      meetLink = event.meetLink;
      calendarEventId = event.eventId;
    } else if (!meetLink) {
      throw new HttpError(
        422,
        "Automatic Google Meet links aren't set up yet, so please paste a Meet link for this session."
      );
    }

    const ref = await sessions().add({
      title: data.title,
      description: data.description ?? null,
      course,
      host: authorOf(req.user!),
      scheduledStart: Timestamp.fromDate(new Date(data.scheduledStart)),
      scheduledEnd: Timestamp.fromDate(new Date(data.scheduledEnd)),
      meetLink,
      calendarEventId,
      status: "SCHEDULED",
      registrationCount: 0,
      createdAt: Timestamp.now(),
    });
    res.status(201).json({ session: fromSnap(await ref.get()), googleMeetAutoCreated: env.googleMeetConfigured });
  })
);

// Register (idempotent) and receive the Meet link.
liveSessionsRouter.post(
  "/:id/register",
  requireAuth,
  asyncHandler(async (req, res) => {
    const sessionRef = sessions().doc(req.params.id);
    const uid = req.user!.sub;
    const meetLink = await db.runTransaction(async (tx) => {
      const session = await tx.get(sessionRef);
      if (!session.exists) throw new HttpError(404, "Session not found");
      if (session.get("status") === "CANCELLED") throw new HttpError(409, "This session was cancelled");
      const regRef = sessionRef.collection("registrations").doc(uid);
      if (!(await tx.get(regRef)).exists) {
        tx.set(regRef, { userId: uid, createdAt: Timestamp.now() });
        tx.update(sessionRef, { registrationCount: FieldValue.increment(1) });
      }
      return session.get("meetLink") as string | null;
    });
    res.status(201).json({ registered: true, meetLink });
  })
);

// Session ids the current user has registered for (to show "Joined" + links).
liveSessionsRouter.get(
  "/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const regs = await db.collectionGroup("registrations").where("userId", "==", req.user!.sub).get();
    const parents = await Promise.all(regs.docs.map((r) => r.ref.parent.parent!.get()));
    res.json({
      sessions: parents.filter((s) => s.exists).map((s) => fromSnap(s)),
    });
  })
);

liveSessionsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("INSTRUCTOR", "ADMIN"),
  asyncHandler(async (req, res) => {
    const snap = await getOr404("liveSessions", req.params.id, "Session");
    const calendarEventId = snap.get("calendarEventId");
    if (calendarEventId && env.googleMeetConfigured) {
      // Best-effort: still cancel here even if the calendar delete fails.
      await cancelMeetEvent(calendarEventId).catch(() => undefined);
    }
    await snap.ref.update({ status: "CANCELLED" });
    res.status(204).end();
  })
);
