import express, { Router } from "express";
import cors from "cors";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { usersRouter } from "./modules/users/users.routes";
import { communityRouter } from "./modules/community/community.routes";
import { coursesRouter } from "./modules/courses/courses.routes";
import { avatarProfilesRouter } from "./modules/courses/avatarProfiles.routes";
import { liveSessionsRouter } from "./modules/liveSessions/liveSessions.routes";
import { aiRouter } from "./modules/ai/ai.routes";

// Every route lives under /api. Firebase Hosting forwards /api/** on your
// site's own domain to this function (see firebase.json), so the website and
// API share one origin and no CORS setup is needed in production.
export function createApp() {
  const app = express();
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: "1mb" }));

  const api = Router();
  api.get("/health", (_req, res) =>
    res.json({
      ok: true,
      integrations: {
        googleMeet: env.googleMeetConfigured,
        gemini: env.geminiConfigured,
        avatarTutor: env.avatarTutorConfigured,
      },
    })
  );
  api.use("/", usersRouter);
  api.use("/community", communityRouter);
  api.use("/courses", coursesRouter);
  api.use("/avatar-profiles", avatarProfilesRouter);
  api.use("/live-sessions", liveSessionsRouter);
  api.use("/ai", aiRouter);

  app.use("/api", api);
  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  app.use(errorHandler);
  return app;
}
