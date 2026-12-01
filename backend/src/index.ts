import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { createApp } from "./app";

// Set each secret once with `firebase functions:secrets:set NAME`
// (type `none` for a feature you're not using yet).
const secrets = [defineSecret("GEMINI_API_KEY"), defineSecret("D_ID_API_KEY")];

// Reached at https://us-central1-nomoo-center-c3f77.cloudfunctions.net/api/api/...
export const api = onRequest(
  { region: "us-central1", secrets, memory: "512MiB", timeoutSeconds: 120 },
  createApp()
);
