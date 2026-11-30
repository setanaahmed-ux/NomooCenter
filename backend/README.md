# NOMOO API (Cloud Function)

Express app deployed as a single Firebase Cloud Function (`api`), using
Firestore for data and Firebase Authentication for users. Setup, deploy,
API reference and local testing are in the [root README](../README.md).

```
src/
  index.ts                 function entry point + secret bindings
  app.ts                   Express app, everything mounted under /api
  config/env.ts            settings (.env) + secrets (Secret Manager)
  middleware/auth.ts       verifies Firebase ID tokens, loads role from users/{uid}
  modules/users            /me, roles, ADMIN_EMAILS bootstrap
  modules/community        posts + comments
  modules/courses          courses, lessons, Gemini scripts, D-ID avatar videos
  modules/liveSessions     sessions, registrations, Google Meet links
  modules/ai               Gemini client + /ai/ask
test/smoke.test.mjs        end-to-end test (npm test, runs in emulators)
```

Firestore collections: `users`, `posts` (+ `comments`), `courses`, `lessons`,
`avatarProfiles`, `liveSessions` (+ `registrations`).
