import express, { Router } from "express";
import cors from "cors";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { aiRouter } from "./modules/ai/ai.routes";

// The NOMOO website talks to Firebase (Auth + Firestore) directly for all
// data. This small API only does what needs secret keys: Gemini (AI tutor,
// lesson scripts) and D-ID (talking-avatar lesson videos).
export function createApp() {
  const app = express();
  // Auth is a bearer token (no cookies), so any origin may call it.
  app.use(cors({ origin: true }));
  app.use(express.json({ limit: "1mb" }));

  const api = Router();
  api.get("/health", (_req, res) =>
    res.json({
      ok: true,
      integrations: { gemini: env.geminiConfigured, avatarTutor: env.avatarTutorConfigured },
    })
  );
  api.use("/ai", aiRouter);

  app.use("/api", api);
  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  app.use(errorHandler);
  return app;
}
