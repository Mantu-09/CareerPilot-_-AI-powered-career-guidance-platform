# CareerPilot Google AdSense Eligibility Audit Report (Nov 2026)

> **Status: PRE-RESUBMISSION REMEDIATION COMPLETE ON PREVIEW (API-DOWN STATE) — DO NOT RESUBMIT TO ADSENSE YET**  
> Live production verification in the **API-up** state is **NOT VERIFIED** because the Render backend (`careerpilot-apii.onrender.com`) is suspended until **2026-12-01**. Final owner actions (`docs/adsense/OWNER-ACTIONS.md`) and post-2026-12-01 live DB hygiene checks remain pending.

---

## 1. Environments & Draft PRs Verified

| Environment / Artifact | Details | Verification Result |
| --- | --- | --- |
| **Frontend Draft PR (#15)** | Branch `adsense/eligibility-2026-11` off `main` (`4218b86`) | `18/18` Vitest files (`131/131` tests), `tsc --noEmit`, `verify-routes.mjs`, `check-links.cjs`, `verify-seo-suite.cjs` passed |
| **Backend Draft PR (#14)** | Separate branch `adsense/backend-ugc-provenance-2026-11` off `main` (`4218b86`) | `tsc --noEmit` across `notes-service`, `accommodation-service`, `auth-service`; `4/4` UGC/provenance unit tests passed |
| **Vercel Preview (`API-down`)** | `https://career-pilot-ai-powered-career-guidance-platform-4ga6vnb6b.vercel.app` | `/build-info.json` confirmed HTTP `200`, Linux build (`platform: "linux"`), `commitSha: "3d25098a30813211fddeb3a06cd0453caa1a96dd"` |
| **Production (`API-down`)** | `https://careerpilot.software` | Read-only baseline audited in Phase 0/1 prior to PR fixes; production untouched |
| **Production (`API-up`)** | Backend suspended until `2026-12-01` | **NOT VERIFIED** — re-audit required after `2026-12-01` and merge |

---

## 2. Executive Summary (Before vs. After on Vercel Preview `4ga6vnb6b`)

| Check Area | Phase 0 / Pre-Fix Baseline | Post-Fix Vercel Preview (`3d25098`, API-down) | Status (`API-down`) |
| --- | --- | --- | --- |
| **Live Sitemap URLs** | 61 URLs (included `/paper-requests`, `/feedback`, 4 undocumented papers, duplicate `/colleges/data-and-methods`) | **54 canonical URLs** (`/paper-requests`, `/feedback`, 4 paper-details, `/colleges/data-and-methods` set `noindex, follow` & excluded) | **PASS** |
| **6-UA Reachability & Cloaking** | Tested `Googlebot`, `Mediapartners-Google`, `AdsBot-Google`, `Google-Display-Ads-Bot`, `Bingbot`, Mobile Chrome | **54/54 HTTP `200`** across all 6 UAs (`0` application cloaking diffs; `/` differs only by Vercel preview toolbar script injected for browser UAs) | **PASS** |
| **Real 404 & SW Pass-Through** | `sw.js` risked serving cached `/` or offline page for 404s | HTTP **`404`** (`1867` bytes); Playwright SW pass-through verified (`statusOn404: 404`, `bodyIncludesOffline: false`, `bodyIncludes404: true`) | **PASS** |
| **Single-Hop 301 Redirects** | Broken nav targets (`/signin`, `/colleges/profile-fit`, `/rentmate/notifications`, `/papers/category/*`, `/careers`) | All **11** legacy/alias targets resolve via **1-hop 301 -> 200**; `check-links.cjs` verified `84` nav/footer/sidebar targets & `133` internal hrefs across `512` HTML files | **PASS** |
| **AdSense Gating (`P1`)** | Unconditional `loadAdSense()`, `.ad-*-placeholder` CSS, `<ins class="adsbygoogle">` on empty feeds | **`ADS_ENABLED = false`** default; **0 manual `<ins>` slots**, **0 `.ad-*-placeholder`** classes; `adsbygoogle.js` injected strictly on **37 allow-listed pages (`>= 364` unique words)**; stripped along with `google-adsense-account` from all `noindex` / `spa-noindex.html` shells | **PASS** |
| **Consent Mode v2 (`P1`)** | EEA default order ambiguous / `update` incomplete | `window.dataLayer` confirmed non-EEA baseline first -> 32 EEA/UK/CH regions `'denied'` second -> `CookieConsentBanner` calls `gtag('consent', 'update', ...)` | **PASS** |
| **Rendering, Chrome & CLS (`P4`)** | CLS `0.49` on `/`, missing SSR chrome on `/ai-chat`/`/changelog`/`/press`/`/colleges/*`, hydration issues | **0 hydration errors** across all 18 SSR routes; full `<nav>`/`<footer>` on all 65 public routes; **Max Desktop CLS `0.0302`**, **Max Mobile CLS `0.0648`**, **0 px mobile overflow** across all 29 tested mobile pages | **PASS** |
| **Transparency API Console Error** | `/colleges/transparency` logged Render 503 error on load | Static statutory fallback renders cleanly on `/colleges/transparency`, `/colleges/data-and-methods`, `/colleges/predictor/methodology` with **0 console errors** | **PASS** |
| **API-Dependent Public Feeds (`API-down`)** | `/colleges` showed `"We're adding verified listings soon"`, `/counselling` showed `"Counselling Hub Not Found"`, `/notes` showed `"coming soon"` | Honest `"Temporarily Unavailable"` copy, static counselling directory (`7` authorities), zero `"coming soon"`/`"being verified"`/`"Unable to Load"` in rendered DOM (`0` forbidden strings). *(Chrome still logs cross-origin Render 503 CORS errors on `/colleges`, `/papers`, `/jobs`, `/notes`, `/feedback`, `/paper-requests`, `/counselors` while Render is suspended.)* | **PASS (UI) / API-up NOT VERIFIED** |
| **Query Filter Noindex (`/colleges?stream=...`)** | Crashed React `#418` hydration and kept `robots=index, follow` | **0 hydration errors**, live DOM `meta[name="robots"]` set to **`noindex, follow`**, `canonical` -> `/colleges` *(Note: raw SSR response before JS still reflects `/colleges/index.html` due to Vercel static file precedence before query rewrites)* | **PARTIAL-PASS (Client DOM) / Documented** |
| **Backend UGC & Provenance (`PR #14`)** | No abuse validation or provenance columns | Separate PR `#14` adds spam/profanity guards, write rate limiters, 5 `/report` endpoints, nullable `Note`/`Paper` provenance columns, additive SQL migration `022` | **PASS (Tests) / Pending Merge** |

---

## 3. Content & Policy Remediation Highlights

1. **Sourced / Corrected Claims (`Amendment B`)**:
   - Replaced unlogged `"Verified on 2026-11-26"` stamps across all 10 exam hubs in `examHubData.ts` with `"Last updated: 2026-11-27. Source: <official URL>..."` and verified HTTP `200` on all 10 portals (`docs/adsense/VERIFICATION-LOG.md`).
   - Removed `"Guaranteed 28–30 Marks"` and `"guarantee 25+ marks"` from GATE (`examHubData.ts`), keeping verified pattern counts (`15 Marks` GA; `13 Marks` Engineering Mathematics in standard engineering papers per `https://gate2027.iitm.ac.in/question_paper_pattern`).
   - Removed unverified `"Over 1,200 participating business programs"` on CAT (`examHubData.ts`) and removed unshipped roadmap / `"geo-verified"` / `"audited placement"` claims from `/about`.
   - Aligned `josaa-round-wise-cutoff-trends.ts` consistently to `Rounds 1–5 in recent cycles (historically 5–6 rounds)`.
2. **Duplication & Word Depth (`P3 / P5 / Amendment D`)**:
   - Removed `100%` duplicate `/colleges/data-and-methods` from `sitemap.xml` (`noindex, follow`, `canonical` -> `/colleges/transparency`).
   - Excluded governance pages (`< 300` unique words: `/methodology`, `/editorial-policy`, `/colleges/transparency`, `/colleges/data-and-methods`) from `adsbygoogle.js`. All **37** allow-listed `adsbygoogle.js` pages exceed **`364+`** unique main words.
   - Normalized Related Exam card snippets on `ExamHubPage.tsx` so all **10 exam hubs, 12 guides, and 6 career hubs** stay **< 15% pairwise 5-gram similarity**.
   - Fixed `all-india-institute-of-medical-sciences-delhi` college name mismatch in `indexable-colleges.json` (enforced via `indexableColleges.test.ts`).
3. **Entity, Metadata & IP (`P6 / P7 / P8`)**:
   - Replaced legacy `.in` typo (`grievance@careerpilot.in`) with `SITE_CONFIG.emails.grievance` (`mantu@careerpilot.software` pending owner alias choice in `OWNER-ACTIONS.md`).
   - Replaced missing `/logo.png`, `og-image-*.png`, `+91-XXXXXXXXXX`, and synthetic `companyUrl`/`postingDate` defaults in `schemaGenerators.ts`, `seoConfig.ts`, and `postbuild.js`.
   - Replaced `lpu-logo.png` badge in UI with `"Founded at LPU, Phagwara"` (`HomePage.tsx`, `Footer.tsx`); removed Unsplash promo slot cleanly; documented rights status in `docs/adsense/IP-REGISTER.md`.
   - Added UGC report UI links (`/corrections?type=ugc-report...` & `/copyright`) across review/comment/note/tutor surfaces plus UGC Moderation & Takedown policy on `/editorial-policy`.

---

## 4. Mandatory Owner Gate Before Production Resubmission

See `docs/adsense/OWNER-ACTIONS.md` (`TODO_OWNER-01` through `TODO_OWNER-09`). Specifically:
1. Decide canonical email (`support@` / `privacy@` vs `mantu@careerpilot.software`), phone disclosure (`+91 7366832058`), LinkedIn URL (`/mantu-kumar/` vs `/mantu-kumar2004/`), and `www` DNS CNAME.
2. After **2026-12-01** Render resume, run a **read-only** production DB audit on live Jobs, PG/Accommodation listings, Teacher/Counselor profiles, Papers, Notes, and Reviews, and re-run this Playwright + 6-UA suite against production in the **API-up** state.
3. Keep `VITE_ADS_ENABLED` / `ADS_ENABLED` set to `false` until approved.

Per-URL machine-readable evidence is recorded in `docs/adsense/PER-URL-REPORT.csv` (66 routes).
