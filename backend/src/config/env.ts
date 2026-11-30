// Runtime configuration.
//
// Secrets (API keys, service-account JSON) are stored in Google Secret
// Manager via `firebase functions:secrets:set NAME` and bound to the function
// in src/index.ts, which exposes them as process.env at runtime.
// Non-secret settings live in backend/.env (see .env.example), which Firebase
// loads automatically on deploy and in the emulator.
//
// Everything is read lazily (getters) so a missing value only disables the
// feature that needs it instead of crashing the whole API.

// A secret set to "none" (or left empty) counts as not configured, so you can
// deploy before you have every key: `firebase functions:secrets:set D_ID_API_KEY`
// and type `none`.
function optional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  if (!value || value.toLowerCase() === "none") return undefined;
  return value;
}

export const env = {
  get corsOrigin() {
    return optional("CORS_ORIGIN") ?? true; // true = reflect request origin
  },

  // Verified emails that are automatically ADMIN on sign-in. This is how the
  // very first admin is created; more roles can then be granted in the app.
  get adminEmails(): string[] {
    return (optional("ADMIN_EMAILS") ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
  },

  // Google Meet auto-scheduling (Workspace only).
  get googleServiceAccountJson() {
    return optional("GOOGLE_SERVICE_ACCOUNT_JSON");
  },
  get googleImpersonateEmail() {
    return optional("GOOGLE_IMPERSONATE_EMAIL");
  },
  get googleMeetConfigured() {
    return Boolean(this.googleServiceAccountJson && this.googleImpersonateEmail);
  },

  // Gemini — every AI feature.
  get geminiApiKey() {
    return optional("GEMINI_API_KEY");
  },
  get geminiModel() {
    return optional("GEMINI_MODEL") ?? "gemini-2.0-flash";
  },
  get geminiConfigured() {
    return Boolean(this.geminiApiKey);
  },

  // D-ID avatar tutor.
  get dIdApiKey() {
    return optional("D_ID_API_KEY");
  },
  get dIdDefaultPresenterImageUrl() {
    return optional("D_ID_DEFAULT_PRESENTER_IMAGE_URL");
  },
  get avatarTutorConfigured() {
    return Boolean(this.dIdApiKey);
  },
};
