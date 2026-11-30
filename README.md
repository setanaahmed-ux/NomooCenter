# NOMOO

Everything runs on **one Firebase project** (`nomoo-center-c3f77`):

| Piece | Firebase product | Folder |
|---|---|---|
| The website (your HTML) | Firebase **Hosting** | `frontend/` |
| Sign-up / sign-in (email + Google) | Firebase **Authentication** | `frontend/nomoo.js` |
| The API (community, courses, AI tutor, live sessions) | Cloud **Functions** (one function, `api`) | `backend/` |
| The database | Cloud **Firestore** | `backend/src/modules/*` |

The site and the API are on the same domain: the site calls `/api/...` and
Hosting forwards it to the function. So **any HTML file you put in `frontend/`
is live after one `firebase deploy`.**

---

## Go live: one-time setup (about 20 minutes)

You'll do these on your own computer. You need [Node.js 22](https://nodejs.org).

### 1. In the Firebase console (https://console.firebase.google.com → nomoo-center-c3f77)

1. **Upgrade to the Blaze (pay-as-you-go) plan.** Cloud Functions need it.
   The free allowance is large, so a new site usually costs $0. Set a budget
   alert at, say, $10 under *Usage and billing*.
2. **Authentication → Get started → Sign-in method:** enable
   **Email/Password** and **Google**.
3. **Firestore Database → Create database** → *production mode* → pick a
   location close to your users (this can't be changed later).

### 2. On your computer

Run these one after another:

```bash
npm install -g firebase-tools
```

```bash
firebase login
```

```bash
git clone https://github.com/setanaahmed-ux/NomooCenter.git
```

```bash
cd NomooCenter/backend && npm install && cp .env.example .env
```

Open `backend/.env` and set `ADMIN_EMAILS` to your own email. That account
becomes ADMIN the first time you sign in (with Google, or after clicking the
verification email).

### 3. Add your API keys (stored encrypted in Google Secret Manager)

Run each one and paste the key when asked. Type `none` for anything you
don't have yet; you can set the real value later and redeploy.

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

```bash
firebase functions:secrets:set D_ID_API_KEY
```

```bash
firebase functions:secrets:set GOOGLE_SERVICE_ACCOUNT_JSON
```

- **Gemini** (AI tutor and AI lesson scripts): free key at https://aistudio.google.com/apikey
- **D-ID** (talking-avatar lesson videos): https://studio.d-id.com → API key (paid)
- **Google Meet auto-links**: only works with Google Workspace; see
  `backend/.env.example`. Without it, you paste a Meet link when scheduling.

### 4. Deploy

From the `NomooCenter` folder:

```bash
firebase deploy
```

The first deploy takes a few minutes. Your site is then live at
**https://nomoo-center-c3f77.web.app**. Sign in with your `ADMIN_EMAILS`
email and the **Manage** tab appears. There you create courses, lessons,
live sessions and AI tutors, and give other people the INSTRUCTOR role.

To use your own domain (e.g. nomoo.ai): Firebase console → Hosting → *Add
custom domain*, then add the DNS records it shows you.

---

## Putting your own HTML design live

`frontend/index.html` is a complete working site you can use as it is. To use
your own design instead (or for extra pages):

1. Put your `.html`, images and CSS in `frontend/`. The home page must be
   `frontend/index.html`.
2. Add this one line to each page, before `</body>`:
   ```html
   <script type="module" src="/nomoo.js"></script>
   ```
3. Connect your buttons and forms with `window.nomoo` in your own scripts:
   ```js
   nomoo.onUser(({ user }) => { /* user is null when signed out */ });
   await nomoo.signUp(name, email, password);
   await nomoo.signIn(email, password);
   await nomoo.signInWithGoogle();
   await nomoo.signOut();
   const { posts } = await nomoo.api("/community/posts");
   await nomoo.api("/community/posts", { method: "POST", body: { body: "Hi!" } });
   ```
   `frontend/index.html` has a working example of every feature.
4. Run `firebase deploy --only hosting` (takes seconds).

## API reference

All paths start with `/api`. 🔒 = signed in, 🎓 = INSTRUCTOR or ADMIN, 👑 = ADMIN.

| | |
|---|---|
| `GET /health` | Which integrations are switched on |
| `GET /me` 🔒 · `PATCH /me` 🔒 | Your profile (`name`, `avatarUrl`) |
| `GET /users` 👑 · `PATCH /users/:uid/role` 👑 | Manage roles |
| `GET /community/posts?cursor=` · `POST` 🔒 · `DELETE /:id` 🔒 | Feed (you can delete your own posts; admins can delete any) |
| `POST /community/posts/:id/comments` 🔒 · `DELETE .../comments/:cid` 🔒 | Comments |
| `GET /community/members` | Member directory (no emails) |
| `GET /courses` · `GET /courses/:id` · `POST` 🎓 · `PATCH /:id` 🎓 · `DELETE /:id` 👑 | Courses with lessons |
| `POST /courses/:id/lessons` 🎓 · `PATCH`/`DELETE /courses/lessons/:lessonId` 🎓 | Lessons |
| `POST /courses/lessons/:id/script/generate` 🎓 | Gemini writes the lesson script |
| `POST /courses/lessons/:id/avatar/generate` 🎓 · `GET .../avatar/status` | D-ID avatar video |
| `GET/POST /avatar-profiles` 🎓 · `PATCH`/`DELETE /:id` 🎓 | Tutor face + voice |
| `GET /live-sessions?upcoming=true` · `POST` 🎓 · `DELETE /:id` 🎓 (cancels) | Live sessions (list hides Meet links) |
| `POST /live-sessions/:id/register` 🔒 · `GET /live-sessions/mine` 🔒 | Register and get the Meet link |
| `POST /ai/ask` 🔒 | General Gemini assistant |

## Developing and testing locally (no real project touched)

Firestore emulator needs Java 11+.

```bash
cd backend && npm test
```

This starts local Auth, Firestore, Functions and Hosting emulators and runs
an end-to-end test of every feature.

To click around the site locally with test accounts:

```bash
cd backend && npm run serve
```

Then open http://localhost:5000 (the emulator dashboard is at http://localhost:4000).
To try AI features locally, `cp .secret.local.example .secret.local` and put
real keys in it.

## Security model

- Passwords and sign-in are handled entirely by Firebase Authentication.
- The browser **cannot** touch Firestore directly (`firestore.rules` denies
  everything). All reads and writes go through the API, which checks the
  user's sign-in token and role on every request.
- API keys live in Secret Manager, never in the code or the browser.
- The Firebase web config in `frontend/firebase-init.js` is public by design.
