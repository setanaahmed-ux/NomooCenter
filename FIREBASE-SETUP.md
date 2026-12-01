# إطلاق نمو على Firebase · Taking NOMOO live on Firebase

The site, the member platform and the admin page are all static files. Firebase provides login,
the database (progress, chat, memberships) and hosting for **nomoocenter.com**. The free Spark plan is enough to start.

| File | What it is |
|---|---|
| `nomoo-landing.html` | Public landing page (served at `nomoocenter.com/`) |
| `nomoo-platform.html` | Member office: 45-day route, lessons, chat, certificate |
| `nomoo-admin.html` | **New**: your admin page for adding, renewing and pausing members |
| `firestore.rules` | Security rules: only active, paid members can use the platform |
| `firebase.json`, `.firebaserc` | Hosting and deploy settings |

---

## 1. Firebase project: `nomoo-center-c3f77` (already created)

The web settings are already in `assets/nomoo-data.js` and `.firebaserc`. In the
[Firebase console](https://console.firebase.google.com/project/nomoo-center-c3f77) check once that:

1. **Build → Authentication → Sign-in method → Email/Password** is **enabled**.
2. **Build → Firestore Database** exists (if not: *Create database* → production mode → `europe-west1`).
3. **Build → Hosting** is set up (if not: *Get started* and click through. GitHub does the deploys).

## 2. Connect GitHub (once): every push to `main` goes live by itself

The repo `setanaahmed-ux/NomooCenter` has a workflow (`.github/workflows/firebase-deploy.yml`) that deploys the site
**and** `firestore.rules` whenever `main` changes. It needs one key, which only you should handle:

1. Firebase console → **Project settings (gear icon) → Service accounts → Generate new private key** → a `.json` file downloads.
2. GitHub → the repo → **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `FIREBASE_SERVICE_ACCOUNT`
   - Value: open the `.json` file in Notepad, copy **everything**, paste.
3. Delete the `.json` file from your computer. Never commit it or send it to anyone.
4. GitHub → **Actions → Deploy to Firebase → Run workflow**. In about 2 minutes the site is live at
   `https://nomoo-center-c3f77.web.app`.

(Optional) GitHub → Settings → General → **Default branch** → `main`. The old Node backend is kept on the `old-backend` branch.

## 3. Make yourself an admin (once)

1. **Authentication → Users → Add user** → your email and a strong password.
2. Copy the **User UID** shown in that row.
3. **Firestore Database → Start collection** → collection ID `admins` → document ID = **your UID** →
   add one field, `name` (string) = `Setana` → Save.
4. Open `…/nomoo-admin.html` and sign in. To add a second admin later, repeat with their UID.

## 4. Connect nomoocenter.com

1. **Build → Hosting → Add custom domain** → `nomoocenter.com` (then add `www.nomoocenter.com` set to redirect to it).
2. Firebase shows DNS records (an `A` record and a `TXT` record). The domain's DNS is in your friend's **Cloudflare** account,
   so they add these there, set each record to **DNS only (grey cloud)**, and remove the old records pointing at the current host.
   The SSL certificate turns on by itself (from a few minutes up to 24 hours).
3. **Authentication → Settings → Authorized domains** → make sure `nomoocenter.com` and `www.nomoocenter.com` are listed.

---

## Every new member (after WhatsApp payment)

1. Open **nomoo-admin.html → Add member**: name, WhatsApp number, route, and how many months they paid for.
   Email is optional. Without one, the account uses `<phone>@nomoo.app`, which never needs to receive mail.
2. Tap **Send on WhatsApp**. WhatsApp opens with their login link, email and password already written.
   The password is shown only once.
3. On first sign-in they type their name and confirm their route. **That moment is their Day 1.**

## Renewals and pauses ($10 / month)

- **+1 month** adds a month from today, or from their current end date if they're still active.
- When the paid month runs out, the member **can't sign in anymore**. They see "your membership has ended, renew on WhatsApp".
  Firebase enforces this too, not only the page. Nothing is deleted, so renewing restores everything.
- **Pause / Resume** turns access off or on straight away, e.g. for a refund or misuse.
- Members whose month **ends within 7 days** are flagged. Their WhatsApp button writes a renewal reminder for you.
- **Edit** changes name, phone, route or the paid-until date.

## Where the data lives

| Firestore path | What | Who can write |
|---|---|---|
| `admins/{uid}` | who can open the admin page | you, from the console |
| `members/{uid}` | name, email, phone, route, status, paidUntil | admins only |
| `users/{uid}` | name, route, 5 courses, start date (Day 1), completed days, stats | the member, while active |
| `rooms/cohort:<route>/messages` | the route's group chat | active members |
| `rooms/general/messages`, `rooms/questions/messages` | general room, questions room | active members |
| `rooms/lesson:<course-ch-pt>/messages` | comments under each lesson | active members |

To remove an inappropriate message: Firestore → `rooms` → the room → `messages` → delete the document.

## Notes

- Accounts made by hand in the console before this update have no `members` document, so they can't sign in.
  Add those people again from the admin page with a new email, or ask me for a small "activate existing account" button.
- Anyone could create a bare Firebase login with your public key, but without a `members` document from an admin
  it can't read or write anything.
- Lesson content still lives in the site files, so the one-lesson-a-day unlock is enforced in the app, not by Firebase.
  That's fine for now. Moving lessons into Firestore behind the rules is the next step if content must be locked hard.
