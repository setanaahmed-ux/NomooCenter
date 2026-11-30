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

PART B — Is the Firebase backend ready to connect?

B1. Open https://console.firebase.google.com/project/nomoo-center-c3f77/overview
    Confirm the project "nomoo-center-c3f77" opens (I own it / have access).

B2. Plan: open https://console.firebase.google.com/project/nomoo-center-c3f77/usage/details
    Report whether the plan is "Spark (free)" or "Blaze (pay as you go)".
    The backend needs Blaze. Do NOT upgrade — just tell me.

B3. Sign-in: open https://console.firebase.google.com/project/nomoo-center-c3f77/authentication/providers
    Report whether "Email/Password" and "Google" are Enabled.
    You may fix: enable both (free) — ask me first. For Google, use my
    email as the support email.

B4. Database: open https://console.firebase.google.com/project/nomoo-center-c3f77/firestore
    Report whether a Firestore database exists, and its location.
    If none exists, tell me — do not create it (the location can never be
    changed, I want to choose it).

B5. Hosting: open https://console.firebase.google.com/project/nomoo-center-c3f77/hosting
    Report whether anything is deployed and which domains are listed.

B6. Gemini key: open https://aistudio.google.com/apikey
    Report whether an API key already exists. Do NOT show the key itself in
    the chat — just say "a key exists" or "no key yet".

FINAL REPORT
Give me one table with every check (A1–A3, B1–B6), each marked
  ✅ done, ⚠️ needs attention, or ❌ not done,
with one short plain sentence each. Then list "What I should do next" as
numbered steps, and "What to tell my friend" (domain changes) if anything.
End with a one-line verdict:
  - Domain: CONNECTED / NOT YET
  - Backend: READY TO CONNECT / NOT YET (and what's missing)
```

---

When the report says **Backend: READY TO CONNECT**, send the report to Claude
Code (the session that built the site) and say "connect the backend". The
remaining steps (`firebase deploy`, keys, and moving nomoocenter.com onto
Firebase Hosting so the website and backend share the domain) are done from
there.
