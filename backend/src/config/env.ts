// Runtime configuration.
// Secrets (GEMINI_API_KEY, D_ID_API_KEY) live in Google Secret Manager:
//   firebase functions:secrets:set GEMINI_API_KEY
// and are exposed as process.env at runtime. Non-secret settings live in
// backend/.env (see .env.example). A secret set to "none" counts as unset.

function optional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  if (!value || value.toLowerCase() === "none") return undefined;
  return value;
}

export const env = {
  get geminiApiKey() {
    return optional("GEMINI_API_KEY");
  },
  get geminiModel() {
    return optional("GEMINI_MODEL") ?? "gemini-2.0-flash";
  },
  get geminiConfigured() {
    return Boolean(this.geminiApiKey);
  },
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
