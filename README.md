# NOMOO (نمو) — nomoocenter.com

The whole website is **one file**: [`docs/index.html`](docs/index.html). It
needs no build step and no servers.

| Feature | Where it lives |
|---|---|
| Home: magazine PDF download, photo gallery, community links | `#/` |
| Courses → lessons (YouTube / Google Drive / Vimeo / MP4 video + text), progress tracking | `#/courses` |
| Community: posts and comments | `#/community` |
| Live sessions on Google Meet: register, join link, add to calendar | `#/live` |
| AI tutor (Gemini) | `#/tutor`, says "coming soon" until the AI server is deployed |
| Sign up / sign in (email or Google), profile, "my courses" | `#/account` |
| **Manage panel**: site content, courses and lessons, live sessions, member roles | `#/manage` |

**How it fits together**
- **GitHub Pages** hosts the page at nomoocenter.com (free).
- **Firebase Authentication** handles accounts (free).
- **Cloud Firestore** stores the data (free tier). [`firestore.rules`](firestore.rules)
  decides who may read and change what, and it is tested.
- *Optional:* a small **Cloud Function** in [`backend/`](backend) runs the AI
  features with secret keys. It needs Firebase's pay-as-you-go Blaze plan.

Everything else, including your magazine, photos, community links, courses
and sessions, is edited from the **الإدارة (Manage)** page. You never need to
change code.

---

## One-time setup (all in the browser, no terminal)

### 1. GitHub: switch the website on
https://github.com/setanaahmed-ux/NomooCenter/settings/pages
- Source: **Deploy from a branch**
- Branch: **`claude/amazing-lamport-f2ynib`**, folder **`/docs`**, then **Save**
- Custom domain: **`nomoocenter.com`**, then tick **Enforce HTTPS** when it becomes available

### 2. Domain (the person who bought nomoocenter.com)
In the domain's DNS settings, remove any parking records, then add:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | setanaahmed-ux.github.io |

### 3. Firebase console: https://console.firebase.google.com/project/nomoo-center-c3f77
1. **Authentication → Get started → Sign-in method:** enable **Email/Password**
   and **Google**.
2. **Authentication → Settings → Authorized domains → Add domain:** add
   `nomoocenter.com`, `www.nomoocenter.com` and `setanaahmed-ux.github.io`.
   Without this, sign-in on your site is refused.
3. **Firestore Database → Create database →** Standard edition, **production
   mode**, and a location near your members. The location can't be changed later.
4. **Firestore Database → Rules:** delete what's there, paste the whole
   content of [`firestore.rules`](firestore.rules), then click **Publish**.

### 4. Make yourself the admin
1. Open nomoocenter.com, click **تسجيل الدخول** and create your account.
2. In the Firebase console, open **Firestore Database → Data → users**, then
   click your document (the one with your name).
3. Click the `role` field, change `MEMBER` to `ADMIN`, and **Update**.
4. Refresh the site. The **الإدارة** tab appears.

From the Manage page you can give other people the **مدرّب (Instructor)**
role, which lets them add courses and sessions.

---

## Adding your magazine and photos

Files can live in this repository:
1. On GitHub, open the `docs/magazine` folder on the `claude/amazing-lamport-f2ynib`
   branch, then **Add file → Upload files**. Upload `nomoo-magazine.pdf` (and
   `cover.jpg` if you have one), then **Commit**.
2. Put photos in `docs/images` the same way.
3. In **الإدارة → محتوى الموقع**, set the PDF link to
   `magazine/nomoo-magazine.pdf` and list photos as `images/name.jpg | caption`.

Public links (Google Drive, etc.) work too.

## Course videos
Paste a YouTube, Google Drive, Vimeo or direct MP4 link into a lesson. For
Google Drive, set the file's sharing to "Anyone with the link".

---

## Optional: AI tutor and AI lesson tools

This needs the Firebase **Blaze** plan and a computer with Node.js 22. Run
each command from the repository folder:

```bash
npm install -g firebase-tools
```

```bash
firebase login
```

```bash
cd backend && npm install && cd ..
```

```bash
firebase functions:secrets:set GEMINI_API_KEY
```

```bash
firebase functions:secrets:set D_ID_API_KEY
```

```bash
firebase deploy --only functions,firestore
```

Get a Gemini key at https://aistudio.google.com/apikey. For D-ID (talking
avatar videos), type `none` if you don't use it. Once deployed, the
**المعلم الذكي** page and the AI buttons in Manage switch on automatically.

## Tests (developers)

```bash
cd backend && npm test
```

This runs the Firestore security-rules tests and the AI API tests in the
Firebase emulators. It needs Java 11+.
