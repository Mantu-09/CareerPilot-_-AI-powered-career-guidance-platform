# Firebase Hosting Duplicate Surface Audit & Remediation Proposal

**Status:** Read-only audit complete; **no live Firebase configuration changed**.  
**Audited on:** 2026-11-27

---

## 1. Current Firebase Configuration (Read-Only)

- **`.firebaserc` project ID:** `careerpilot-b61af` (`projects.default = "careerpilot-b61af"`)
- **`.github/workflows/deploy-firebase.yml` hosting target:** `projectId: careerpilot-b61af`, `channelId: live` (via `FirebaseExtended/action-hosting-deploy@v0`), built from `frontend/build`.
- **`firebase.json` hosting rules:**
  - `hosting.public`: `"frontend/build"`
  - `hosting.rewrites`: `** -> /index.html`
  - `hosting.headers`: sets security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `X-XSS-Protection`) and cache headers (`/service-worker.js`, `/static/**`, `/icons/**`), with **no `X-Robots-Tag` header** and **no domain redirect** away from `.web.app` / `.firebaseapp.com`.
- **Public Firebase URL(s):**
  - `https://careerpilot-b61af.web.app/`
  - `https://careerpilot-b61af.firebaseapp.com/`

---

## 2. Live `curl` Observations

Production canonical domain (`https://careerpilot.software`) is served by Vercel (`Server: Vercel`), whereas `.github/workflows/deploy-firebase.yml` continuously mirrors `frontend/build` onto Firebase Hosting:

| URL | HTTP Status | `X-Robots-Tag` Header | `<meta name="robots">` | `<link rel="canonical">` | Notes |
|---|---|---|---|---|---|
| `https://careerpilot-b61af.web.app/` | `200 OK` | None | `index, follow` | `https://careerpilot.software/` | Serves full SSR/SPA mirror |
| `https://careerpilot-b61af.web.app/exams/jee-main` | `301 Moved Permanently` (`Location: /exams/jee-main/`) -> `200 OK` | None | `index, follow` | `https://careerpilot.software/exams/jee-main` | Firebase folder trailing-slash redirect, then `200 OK` |
| `https://careerpilot-b61af.web.app/robots.txt` | `200 OK` | None | N/A | N/A | Allows crawling (same `robots.txt` as primary domain) |
| `https://careerpilot-b61af.web.app/sitemap.xml` | `200 OK` | None | N/A | N/A | Serves sitemap pointing to `careerpilot.software` |
| `https://careerpilot-b61af.firebaseapp.com/` | `200 OK` | None | `index, follow` | `https://careerpilot.software/` | Serves full SSR/SPA mirror |

Although HTML canonical tags point to `https://careerpilot.software/...`, both `.web.app` and `.firebaseapp.com` respond `200 OK` with `<meta name="robots" content="index, follow" />`, no `X-Robots-Tag: noindex`, and crawlable `robots.txt` — creating duplicate host mirrors that waste crawl budget and risk accidental secondary-host indexing (plus Firebase's `301` trailing-slash directory behavior on `/exams/jee-main` -> `/exams/jee-main/`).

---

## 3. Proposed Fix Options (Diffs for Future Review)

> Note: Since `careerpilot.software` is hosted on Vercel (not Firebase custom domain), `firebase.json` applies exclusively to `careerpilot-b61af.web.app` and `careerpilot-b61af.firebaseapp.com`.  
> **Important:** Firebase Hosting `redirects` in `firebase.json` do not filter by `Host` header, so adding a `301` redirect works cleanly **only** as long as no custom domain is attached to Firebase Hosting. Adding `X-Robots-Tag: noindex, nofollow` is safer if you ever plan to inspect `.web.app` directly or migrate custom domains, whereas `301` redirect completely consolidates traffic and crawl signals to `https://careerpilot.software`.

### Option A (Recommended): 301 Redirect All Firebase Hosting Traffic to `https://careerpilot.software`

```diff
--- a/firebase.json
+++ b/firebase.json
@@ -6,6 +6,13 @@
       "**/.*",
       "**/node_modules/**"
     ],
+    "redirects": [
+      {
+        "source": "/:path*",
+        "destination": "https://careerpilot.software/:path*",
+        "type": 301
+      }
+    ],
     "rewrites": [
       {
         "source": "**",
```

*(Alternative catch-all regex in Firebase Hosting if nested path segments need exact preservation across all depths: `"regex": "^/(.*)$"`, `"destination": "https://careerpilot.software/:1"`, `"type": 301`.)*

```diff
--- a/firebase.json
+++ b/firebase.json
@@ -6,6 +6,13 @@
       "**/.*",
       "**/node_modules/**"
     ],
+    "redirects": [
+      {
+        "regex": "^/(.*)$",
+        "destination": "https://careerpilot.software/:1",
+        "type": 301
+      }
+    ],
     "rewrites": [
       {
         "source": "**",
```

### Option B (If `.web.app` Preview Access Is Needed): Block Indexing via `X-Robots-Tag`

```diff
--- a/firebase.json
+++ b/firebase.json
@@ -21,7 +21,8 @@
           { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
           { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=(self), payment=()" },
           { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
-          { "key": "X-XSS-Protection", "value": "1; mode=block" }
+          { "key": "X-XSS-Protection", "value": "1; mode=block" },
+          { "key": "X-Robots-Tag", "value": "noindex, nofollow" }
         ]
       },
       {
```

*(If choosing Option B, pair with a separate non-indexable `robots.txt` or `Disallow: /` only on Firebase, or leave `robots.txt` crawlable so crawlers can observe `X-Robots-Tag: noindex, nofollow` as recommended by Google.)*
