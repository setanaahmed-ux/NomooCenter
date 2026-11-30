import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { createApp } from "./app";

// Secrets live in Google Secret Manager. Set each once with:
//   firebase functions:secrets:set GEMINI_API_KEY
// For a feature you're not using yet, set the value to `none`.
const secrets = [
  defineSecret("GEMINI_API_KEY"),
  defineSecret("D_ID_API_KEY"),
  defineSecret("GOOGLE_SERVICE_ACCOUNT_JSON"),
];

// The whole NOMOO API as one HTTPS function, reached at https://<your-site>/api/**.
export const api = onRequest(
  { region: "us-central1", secrets, memory: "512MiB", timeoutSeconds: 120 },
  createApp()
);
