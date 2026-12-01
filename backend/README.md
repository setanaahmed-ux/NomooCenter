# NOMOO AI API (optional Cloud Function)

The website (`docs/index.html`) talks to Firebase Auth + Firestore directly.
This function only handles what needs secret keys:

| Endpoint (under `/api`) | Who | What |
|---|---|---|
| `GET /health` | anyone | which AI integrations are on |
| `POST /ai/ask` | signed in | AI tutor answer (Gemini) |
| `POST /ai/lesson-script` | instructor/admin | drafts a lesson script |
| `POST /ai/avatar` · `GET /ai/avatar/status` | instructor/admin | D-ID talking-avatar video for a lesson |

Deploy and test instructions are in the [root README](../README.md).
Tests: `test/rules.test.mjs` (Firestore security rules) and
`test/api.test.mjs` (this API), both run by `npm test` in the emulators.
