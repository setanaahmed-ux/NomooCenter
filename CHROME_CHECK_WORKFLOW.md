# NOMOO — Claude in Chrome check-up workflow

How to use: open Chrome, make sure you're signed in to GitHub and to the
Google account that owns Firebase, open Claude in Chrome, and paste
everything inside the box below. Run it again any time you want to check.

---

```
You are checking whether the NOMOO website is live on its domain and whether
the Firebase backend is ready to be connected. I am not a developer: explain
everything in plain, simple language.

SAFETY RULES (follow strictly):
- Only LOOK and REPORT. Do not change, delete, buy, upgrade or save anything
  unless the step below says "you may fix" AND I say yes in the chat first.
- Never enter payment details, never upgrade a billing plan, never delete DNS
  records yourself. If something needs that, tell me what to do instead.
- If a page asks me to sign in, stop and ask me to sign in, then continue.

PART A — Is nomoocenter.com connected?

A1. GitHub Pages setting
    Open https://github.com/setanaahmed-ux/NomooCenter/settings/pages
    Check and write down:
    - Source = "Deploy from a branch"
    - Branch = "claude/amazing-lamport-f2ynib" and folder = "/docs"
    - Custom domain = "nomoocenter.com"
    - Whether it says "DNS check successful" (or shows a DNS error, copy it)
    - Whether "Enforce HTTPS" is ticked, or greyed out
    - Whether it says "Your site is live at https://nomoocenter.com"
    You may fix: if Source/branch/folder/domain are wrong or empty, set them
    to the values above and press Save — but ask me first.

A2. Domain records (DNS)
    Open https://dns.google/resolve?name=nomoocenter.com&type=A
    In the "Answer" section the "data" values must be exactly these four:
      185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
    Note any extra or missing addresses.
    Then open https://dns.google/resolve?name=www.nomoocenter.com&type=CNAME
    The "data" value must be: setanaahmed-ux.github.io.
    If either is wrong, explain what my friend must change at the place where
    the domain was bought (add/remove which record).

A3. The live site
    Open https://nomoocenter.com
    - Does it load with a padlock (secure) and no warning?
    - Do you see the NOMOO page: the title "مجلة نمو" and the download button?
    - What does the download button say: "تحميل المجلة PDF" (magazine
      uploaded) or "العدد قريباً" (no magazine uploaded yet)?
    - Click the download button if active: does a PDF open or download?
    - Are there pictures and community cards? Click 2 community links and
      check they open the right place.
    Also open https://www.nomoocenter.com and check it ends up at the same page.

PART B — Is Firebase ready for the full site?

B1. Open https://console.firebase.google.com/project/nomoo-center-c3f77/overview
    Confirm the project "nomoo-center-c3f77" opens (I own it / have access).

B2. Sign-in methods: open https://console.firebase.google.com/project/nomoo-center-c3f77/authentication/providers
    Report whether "Email/Password" and "Google" are Enabled.
    You may fix: enable both (free) — ask me first. For Google, use my
    email as the support email.

B3. Authorized domains: open https://console.firebase.google.com/project/nomoo-center-c3f77/authentication/settings
    Under "Authorized domains", check these are listed:
      nomoocenter.com, www.nomoocenter.com, setanaahmed-ux.github.io
    You may fix: add any missing ones — ask me first.

B4. Database: open https://console.firebase.google.com/project/nomoo-center-c3f77/firestore
    Report whether a Firestore database exists, and its location.
    If none exists, tell me — do not create it (the location can never be
    changed, I want to choose it).

B5. Security rules: open https://console.firebase.google.com/project/nomoo-center-c3f77/firestore/rules
    Open https://github.com/setanaahmed-ux/NomooCenter/blob/claude/amazing-lamport-f2ynib/firestore.rules
    in another tab. Report whether the published rules match that file
    (they should start with "NOMOO security rules"). If they don't match,
    tell me. You may fix: replace the rules with the file's full content and
    click Publish — ask me first.

B6. My admin role: on https://nomoocenter.com check if I'm signed in and
    whether a "الإدارة" tab appears in the menu. If not, open
    https://console.firebase.google.com/project/nomoo-center-c3f77/firestore/databases/-default-/data/~2Fusers
    find the document with my name and report its "role" value.
    You may fix: change my role to ADMIN — ask me first, and only for MY
    document.

B7. Plan (only matters for the AI tutor): open
    https://console.firebase.google.com/project/nomoo-center-c3f77/usage/details
    Report "Spark (free)" or "Blaze (pay as you go)". Do NOT upgrade.

B8. Site test: on https://nomoocenter.com open الدورات, المجتمع,
    الجلسات المباشرة. Report any page that shows an error message.

FINAL REPORT
Give me one table with every check (A1–A3, B1–B8), each marked
  ✅ done, ⚠️ needs attention, or ❌ not done,
with one short plain sentence each. Then list "What I should do next" as
numbered steps, and "What to tell my friend" (domain changes) if anything.
End with a one-line verdict:
  - Domain: CONNECTED / NOT YET
  - Site features: WORKING / NOT YET (and what's missing)
  - AI tutor: READY TO DEPLOY (Blaze plan on) / NOT YET
```

---

Send the final report to Claude Code (the session that built the site) if
anything is ⚠️ or ❌. The AI tutor is the only part that needs a deploy from a
computer; see README.md.
