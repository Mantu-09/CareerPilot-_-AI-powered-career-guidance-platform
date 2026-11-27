# CareerPilot Google AdSense Eligibility Audit Report (Nov 2026)

> **Status: PRE-RESUBMISSION REMEDIATION COMPLETE ON PREVIEW (API-DOWN STATE) — DO NOT RESUBMIT TO ADSENSE YET**  
> Live production verification in the **API-up** state is **NOT VERIFIED** because the Render backend (`careerpilot-apii.onrender.com`) is suspended until **2026-12-01**. Final owner actions (`docs/adsense/OWNER-ACTIONS.md`) and post-2026-12-01 live DB hygiene checks remain pending.

---

## 1. Environments & Draft PRs Verified

| Environment / Artifact | Details | Verification Result |
| --- | --- | --- |
| **Frontend Draft PR (#15)** | Branch `adsense/eligibility-2026-11` off `main` (`4218b86`), commit `370b494` | `20/20` Vitest files (`135/135` tests), `tsc --noEmit`, `vite build`, `vite build --ssr`, `node postbuild.js`, `verify-routes.mjs`, `check-links.cjs` (`84` nav/footer/sidebar targets, `140` unique internal hrefs across `512` HTML files), `verify-seo-suite.cjs` (`7/7` checks, `54/54` unique sitemap titles), `public/sitemap.xml == build/sitemap.xml`, `scan-build-html.cjs` (`515` built HTML files, `0` non-attribute forbidden/contact hits), and local Chromium `auth-smoke` on Vite dev server (`4/4`) passed. GitHub Actions on `370b494`: `verify`, `playwright` (`cross-browser-evidence`), `Secret Scanning (Gitleaks)`, `Backend Dependency Audit`, `Frontend Dependency Audit`, `Verify No .env Files in Repo`, `Verify DB Safety Gate Coverage`, and `Vercel` all **SUCCESS**. |
| **Backend Draft PR (#14)** | Separate branch `adsense/backend-ugc-provenance-2026-11` off `main` (`4218b86`), commit `4f74128` | `tsc --noEmit` across `notes-service`, `accommodation-service`, `auth-service`; `4/4` UGC/provenance unit tests passed; GitHub Actions (`verify`, `playwright`, all `Security Scan` checks, `Vercel`) **SUCCESS**. Pending strict post-Dec-1 sequence before merge (`TODO_OWNER-11`). |
| **Vercel Preview (`API-down` + mocked `API-up`)** | `https://career-pilot-ai-powered-career-guidance-platform-f3d0qpid3.vercel.app` | `/build-info.json` confirmed HTTP `200`, Linux build (`platform: "linux"`, `nodeVersion: "v26.13.1"`), `commitSha: "370b4946733c86a24e9d56c7d4cf588722dcdb4f"`, `buildTime: "2026-11-27T21:24:48.009Z"`. |
| **Production (`API-down`)** | `https://careerpilot.software` | Read-only baseline audited in Phase 0/1 prior to PR fixes; production untouched. |
| **Production (`API-up`)** | Backend suspended until `2026-12-01` | **NOT VERIFIED** — live production re-audit required after `2026-12-01` and PR merge. |

---

## 2. Executive Summary (Before vs. After on Vercel Preview `f3d0qpid3`, Commit `370b494`)

| Check Area | Phase 0 / Pre-Fix Baseline | Post-Fix Vercel Preview (`370b494`, API-down + mocked API-up) | Status (`API-down`) |
| --- | --- | --- | --- |
| **Live Sitemap URLs** | 61 URLs (included `/paper-requests`, `/feedback`, 4 undocumented papers, duplicate `/colleges/data-and-methods`) | **54 canonical URLs** (`/paper-requests`, `/feedback`, 4 paper-details, `/colleges/data-and-methods` set `noindex, follow` & excluded via `noindexOverrides.shared.mjs`) | **PASS** |
| **6-UA Reachability & Cloaking** | Tested `Googlebot`, `Mediapartners-Google`, `AdsBot-Google`, `Google-Display-Ads-Bot`, `Bingbot`, Mobile Chrome | **54/54 HTTP `200`** across all 6 UAs (`0` meta/ad failures; `/` differs only by Vercel Preview toolbar script injected for browser UAs (`hashesCount: 2`), identical app HTML — preview-only infrastructure, zero cloaking) | **PASS** |
| **Real 404 & SW Pass-Through** | `sw.js` risked serving cached `/` or offline page for 404s | HTTP **`404`** (`1867` bytes); Playwright SW (`2026-11-27-v1`) verified `swReg.supported: true`, `controlled: true`, real 404 stayed `404` (`bodyIncludesOffline: false`, `bodyIncludes404: true`), offline uncached route served `"You're Offline"` (`status: 200`, `b_offline_uncachedFallbackOk: true`), offline `/` served cached shell (`status: 200`, `b_offline_servedCachedRoot: true`), `skipWaiting` verified in `/sw.js` (`clientsClaim`/`cleanupOutdatedCaches` verified in source `frontend/src/sw.js`) | **PASS** |
| **Single-Hop 301 Redirects** | Broken nav targets (`/signin`, `/colleges/profile-fit`, `/rentmate/notifications`, `/papers/category/*`, `/careers`) | All **11** sampled alias targets resolve via **1-hop 301 -> 200**; `check-links.cjs` verified `84` nav/footer/sidebar targets & `140` unique internal hrefs across `512` HTML files | **PASS** |
| **AdSense Gating (`P1`)** | Unconditional `loadAdSense()`, `.ad-*-placeholder` CSS, `<ins class="adsbygoogle">` on empty feeds | **`ADS_ENABLED = false`** default; **0 manual `<ins class="adsbygoogle">` slots** across all `66` Desktop & `29` Mobile routes; **0 `.ad-*-placeholder`** classes; `adsbygoogle.js` injected strictly on **37 allow-listed pages (`>= 350` desktop rendered words; lowest is `/career-roadmaps` at `350`)**; stripped with `google-adsense-account` from all `noindex` / `spa-noindex.html` shells. *(Note: on the `37` allow-listed routes where `adsbygoogle.js` loads, Google's runtime library injects a hidden `.adsbygoogle.adsbygoogle-noablate` element (`runtime_autoads_ins = 1`, `display: none !important`, unfilled), whereas excluded routes show `0` manual and `0` runtime elements.)* | **PASS** |
| **Consent Mode v2 (`P1`)** | EEA default order ambiguous / `update` incomplete | `window.dataLayer` confirmed non-EEA baseline `'granted'` first -> 32 EEA/UK/CH regions `'denied'` (`wait_for_update: 500`) second -> `CookieConsentBanner` calls `gtag('consent', 'update', ...)` | **PASS** |
| **Rendering, Chrome & CLS (`P4`)** | CLS `0.49` on `/`, missing SSR chrome on `/ai-chat`/`/changelog`/`/press`/`/colleges/*`, hydration issues | **0 hydration errors** and **0 page errors** across all **66** Desktop & **29** Mobile routes; full `<nav>`/`<footer>` chrome on all **65** public routes (404 excludes chrome); **Max Desktop CLS `0.0302`**, **Max Mobile CLS `0.0648`**, **0 px mobile horizontal overflow** across all 29 mobile pages; **0 forbidden strings** | **PASS** |
| **Transparency API Console Error** | `/colleges/transparency` logged Render 503 error on load | Static statutory fallback renders cleanly on `/colleges/transparency`, `/colleges/data-and-methods`, `/colleges/predictor/methodology` with `0` page errors | **PASS** |
| **API-Dependent Public Feeds (`API-down`) & Mocked `API-up` Suite** | `/colleges` showed `"We're adding verified listings soon"`, `/counselling` showed `"Counselling Hub Not Found"`, `/notes` showed `"coming soon"` | In `API-down`: honest fallback copy, static counselling directory (`7` authorities), `0` forbidden strings, `0` non-API console errors (Render 503 CORS/network errors occur only on suspended API endpoints). In Playwright mocked `API-up`: **`13/13` dynamic routes showed live markers** (`/colleges`, `/colleges/iit-delhi`, `/jobs`, `/papers`, `/notes`, `/teachers`, `/counselors`, `/home-tutors`, `/accommodation`, `/coaching`, `/feedback`, `/paper-requests`, `/colleges/transparency` — all `noUnavailableBanner: true`, `pageErrors: 0`); **`16/16` regression smoke flows PASS** (including `MentorConnect` on `/colleges/iit-delhi` & Razorpay QR entry without payment completion). | **PASS (Preview + Mocked API) / Live API-up NOT VERIFIED** |
| **Query Filter Noindex (`/colleges?stream=...`)** | Crashed React `#418` hydration and kept `robots=index, follow` | **0 hydration errors**, HTTP response sends **`X-Robots-Tag: noindex, follow`** header (`3/3` checked queries PASS), and live DOM `meta[name="robots"]` updates to **`noindex, follow`** with `canonical -> /colleges` *(Raw HTML tag still mirrors `/colleges/index.html` due to Vercel static file precedence before query rewrites, superseded by the `X-Robots-Tag` HTTP header)* | **PASS (HTTP `X-Robots-Tag` + Client DOM)** |
| **Backend UGC & Provenance (`PR #14`)** | No abuse validation or provenance columns | Separate PR `#14` adds conservative profanity/spam guards, write rate limiters, 5 `/report` endpoints, nullable `Note`/`Paper` provenance columns, additive SQL migration `022` (with rollback SQL) | **PASS (Tests & CI) / Pending Merge** |

---

## 3. Content & Policy Remediation Highlights

1. **Sourced / Corrected Claims (`Amendment B`)**:
   - Replaced unlogged `"Verified on 2026-11-26"` stamps across all 10 exam hubs in `examHubData.ts` with `"Last updated: 2026-11-27. Source: <official URL>..."` and verified HTTP `200` on all 10 portals (`docs/adsense/VERIFICATION-LOG.md`).
   - Removed `"Guaranteed 28–30 Marks"` and `"guarantee 25+ marks"` from GATE (`examHubData.ts`), keeping verified pattern counts (`15 Marks` GA; `13 Marks` Engineering Mathematics in standard engineering papers per `https://gate2027.iitm.ac.in/question_paper_pattern`).
   - Removed unverified `"Over 1,200 participating business programs"` on CAT (`examHubData.ts`) and removed unshipped roadmap / `"geo-verified"` / `"audited placement"` claims from `/about`.
   - Aligned `josaa-round-wise-cutoff-trends.ts` consistently to `Rounds 1–5 in recent cycles (historically 5–6 rounds)`.
2. **Duplication & Word Depth (`P3 / P5 / Amendment D`)**:
   - Removed `100%` duplicate `/colleges/data-and-methods` from `sitemap.xml` (`noindex, follow`, `canonical` -> `/colleges/transparency`).
   - Excluded governance pages (`< 300` unique words: `/methodology`, `/editorial-policy`, `/colleges/transparency`, `/colleges/data-and-methods`) from `adsbygoogle.js`. All **37** allow-listed `adsbygoogle.js` pages have **`>= 350`** desktop rendered main words (`/career-roadmaps` = `350`, guides/exam/career hubs `501–2,373`), enforced alongside `ADS_ENABLED=false` in `adAllowList.shared.mjs` / `adAllowList.ts` (avoiding Vite dev-server `.cjs` ESM interop errors).
   - Normalized Related Exam card snippets on `ExamHubPage.tsx` so all **10 exam hubs, 12 guides, and 6 career hubs** stay **< 15% pairwise 5-gram similarity**.
   - Fixed `all-india-institute-of-medical-sciences-delhi` college name mismatch in `indexable-colleges.json` (enforced via `indexableColleges.test.ts`).
3. **Entity, Metadata & IP (`P6 / P7 / P8`)**:
   - Replaced legacy `.in` typo (`grievance@careerpilot.in`) with `SITE_CONFIG.emails.grievance` (`mantu@careerpilot.software` pending owner alias choice in `OWNER-ACTIONS.md`).
   - Replaced missing `/logo.png`, `og-image-*.png`, `+91-XXXXXXXXXX`, and synthetic `companyUrl`/`postingDate` defaults in `schemaGenerators.ts`, `seoConfig.ts`, and `postbuild.js`.
   - Replaced `lpu-logo.png` badge in UI with `"Founded at LPU, Phagwara"` (`HomePage.tsx`, `Footer.tsx`); removed Unsplash promo slot cleanly; documented rights status in `docs/adsense/IP-REGISTER.md`.
   - Added UGC report UI links (`/corrections?type=ugc-report...` & `/copyright`) across review/comment/note/tutor surfaces plus UGC Moderation & Takedown policy on `/editorial-policy`.

---

## 4. Mandatory Owner Gate Before Production Resubmission

See `docs/adsense/OWNER-ACTIONS.md` (`TODO_OWNER-01` through `TODO_OWNER-12`). Specifically:
1. Confirm canonical email (`support@` / `privacy@` vs `mantu@careerpilot.software`), phone disclosure (`+91 7366832058`), LinkedIn URL (`/mantu-kumar/` vs `/mantu-kumar2004/`), grievance/DMCA SLA wording (`TODO_OWNER-10`), Auto Ads page exclusions for legal/trust/about routes (`TODO_OWNER-12`), and `www` DNS CNAME.
2. Follow `TODO_OWNER-11` strictly: merge frontend PR #15 first (`MERGE-APPROVED-ADS`), wait for **2026-12-01** Render resume, run a **read-only** production DB audit and take a PostgreSQL backup before merging PR #14 or applying migration `022`, then re-run this Playwright + 6-UA suite against production in the **API-up** state.
3. Keep `VITE_ADS_ENABLED` / `ADS_ENABLED` set to `false` (`TODO_OWNER-09`) until AdSense site review is approved.

Per-URL machine-readable evidence is recorded in `docs/adsense/PER-URL-REPORT.csv` (66 routes, commit `370b494` Vercel preview `f3d0qpid3`).
