# NOMOO website (Firebase Hosting)

Everything in this folder is published as the site by `firebase deploy`.

- `index.html`: the working site (community, courses, live sessions, AI tutor, Manage panel)
- `nomoo.js`: sign-in + API helper; add `<script type="module" src="/nomoo.js"></script>` to any page
- `firebase-init.js`: public Firebase web config (safe to ship)

See the [root README](../README.md#putting-your-own-html-design-live) for how
to drop in your own HTML design.
