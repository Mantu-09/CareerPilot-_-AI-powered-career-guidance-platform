# CareerPilot — Comprehensive Post-Fix Technical SEO & GSC Remediation Report

- **Production Target**: `https://careerpilot.software`
- **Baseline Commit**: `b7ed5fb5488030a7cf1f32f447290fdd9d9ae5bc` (`main`)
- **Remediation Branch**: `remediation/gsc-indexing-2026-12` (local deployment-ready changes; **not deployed to production pending explicit owner approval**)
- **Audit Baseline Used**: All 7 baseline files in `gsc-indexing-audit/`

---

## 1. Executive Summary & Reconciled Baseline Discrepancies

### 1.1 Sitemap Inclusion vs. Actual Google Indexing (Phase 2 Synchronized)
- Submitting a URL in `sitemap.xml` (`54` URLs) or observing HTTP `200` + `index, follow` in local/preview builds **does not equate to Google Search indexing**.
- Following Phase 1, actual Google Search Console exports were collected read-only (`https://careerpilot.software/`: `72` indexed, `126` non-indexed across `8` exclusion reasons; `54` submitted sitemap URLs, `41` submitted-indexed / `20` submitted-not-indexed; `223` clicks, `20,230` impressions over 3 months). Phase 2 mapped every non-indexed URL (`CAREERPILOT_GSC_126_URL_RESOLUTION_MATRIX.csv`), optimized high-impression/low-CTR pages, and corrected CUET-UG subject accuracy (`13` languages, `23` domain subjects, `1` General Aptitude Test per official NTA syllabus). Google-side resolution remains pending production deployment and post-deploy GSC validation.

### 1.2 Reconciliation of the `29` vs. `31` College Candidate Discrepancy
- `frontend/src/data/indexable-colleges.json` (`393` records) contains **`31`** entries with `data_completeness_score >= 60`:
  - **`29`** entries have **both** `data_completeness_score >= 60` **and** a populated `directory` metadata object (`aishe_code`, `institution_category`, `district`, `state`, `latest_nirf_rank`). All `29` match the 29 institutional rows in `gsc-indexing-audit/CAREERPILOT_MISSING_SITEMAP_URLS.csv`.
  - **`2`** entries with `score >= 60` lack a `directory` object and are **excluded** from Tranche 1 candidacy:
    1. `all-india-institute-of-medical-sciences-delhi` (`score: 100`, `nirf: 1`) — duplicate variant of `all-india-institute-of-medical-sciences-new-delhi` (present among the 29).
    2. `indian-institute-of-management-ahmedabad-u-1016` (`score: 75`, `nirf: 1`) — legacy AISHE-suffixed slug already `301`-redirected to `/colleges/indian-institute-of-management-ahmedabad`.

---

## 2. Summary of Critical SEO Fixes Implemented (P0–P2)

| Priority | Finding | Implemented Resolution | Primary Evidence |
|---|---|---|---|
| **P0-1** | `seoConfig.ts` `/papers/*` wildcard shadowed exact `SEO_CONFIG` routes and flipped gated papers to `index` in JS DOM | Moved exact `SEO_CONFIG[pathForLookup]` & runtime tool checks ahead of `/papers/*` wildcard; explicitly set `noindex, follow` on `/papers/:category`, `/plan/`, `/join/`, `/counselors/:id`, `/teachers/:id`, `/accommodation/:id`, `/colleges/shortlist`. | `GscIndexingRemediation.test.tsx` + Playwright `/papers/jee-main-2024` |
| **P0-2** | `/guides/category/*` diverged between `%20`/`%26` and `-`, causing `404` on `/guides/category/college-selection` | Created shared `guideCategorySlug.shared.mjs` (`slugifyGuideCategory` + `resolveGuideCategory`); unified `GuidesIndexPage`, `GuideCategoryPage`, `GuideArticlePage`, `seoConfig`, `entry-server`, and `postbuild.js` to `/guides/category/choosing-a-stream-and-career`, `/guides/category/college-selection`, `/guides/category/job-search-and-career-launch`; added `301` redirects from legacy `%20` URLs in both `vercel.json` files. | Playwright `301` redirect + SPA nav + SSR build `3 categories` |
| **P0-3** | Duplicate canonicals, robots metas, descriptions & JSON-LD in hydrated DOM | Updated `SEORouter.tsx` to clean `:not([data-rh])` duplicate SEO head tags after Helmet commits (while strictly preserving `google-site-verification`, `msvalidate.01`, `google-adsense-account`); delegated dynamic page-managed routes cleanly; removed redundant `<Helmet>` blocks from static config-driven pages (`Guide*`, `ExamHubPage`, `CareerHubPage`, `StudyResourcePage`, trust pages, college tools); fixed `404` route to omit `<link rel="canonical">` and emit `noindex, nofollow`. | Playwright `canonicals.length === 1`, `robots.length === 1`, `descriptions.length === 1` across 13 routes |
| **P1-1** | `spa-noindex.html` & `404.html` emitted hardcoded homepage canonical; dynamic notes & state URLs returned soft 404s | Stripped homepage canonical & LD+JSON from `spa-noindex.html` and `404.html`; updated `api/college-profile.mjs` to inject normalized `/colleges/:slug` canonical on 200/fallback; created `api/notes-stream.mjs` returning real HTTP `404` on bogus slugs & `noindex, follow` self-canonical on valid DB streams; prerendered all 36 `INDIAN_STATES_UTS` x 6 streams (`252` `noindex, follow` shells) + `/notes/engineeringcse`. | `GscIndexingRemediation.test.tsx` + Playwright 404 & dynamic canonical checks |
| **P1-2** | `/colleges/data-and-methods` combined `noindex` with cross-canonical to `/colleges/transparency` | Set `/colleges/data-and-methods` canonical to self-referencing `https://careerpilot.software/colleges/data-and-methods` while preserving reversible `noindex, follow`. | `GscIndexingRemediation.test.tsx` + Playwright |
| **P1-3** | Under-linked guides, `/papers/jee-main-2024`, links through `301`s (`Navbar` `/careers`, `/roommate/search`) | Updated `GuideArticlePage.tsx` related guides to category-prioritized cyclic next-3 rotation; expanded `STATIC_LINKS` across `/`, `/colleges`, `/papers`, `/jobs` for all 7 under-linked guides & `/papers/jee-main-2024`; updated `Navbar.tsx` (`/careers` -> `/career-roadmaps`) and `AccommodationSearchPage.tsx` (`/roommate/search` -> `/rentmate/discover`). | Static HTML scan: all 12 guides `5–11` inbound links; min inbound across all 54 sitemap URLs `>= 2` |
| **P1-4** | `4` gated paper guides ready for post-AdSense promotion without compromising active review | Preserved `REVERSIBLE_NOINDEX_FLAGS` (`7` flags all `true`) & `32`-page `adAllowList`; documented `54 -> 58` activation runbook for post-approval owner sign-off. | `GscIndexingRemediation.test.tsx` + `sitemap.xml` count `= 54` |
| **P2-1** | `/colleges?stream=...` conflicted `X-Robots-Tag: noindex, follow` with HTML `index, follow`; state `?page=2` canonicalized to page 1 | Moved `/colleges` build output to `_prerendered/colleges.html` + `_prerendered/colleges-noindex.html` + reordered `vercel.json` query rewrites first; updated `CollegesPage.tsx` explicit `robots` meta; updated `CollegeProgrammaticListingPage.tsx` canonical to `?page=${page}` when `page > 1`. | Playwright & `fetch` check on `/colleges` vs `/colleges?stream=Engineering` |
| **P2-2** | Stale `build/privacy/index.html`, 404 `/android-chrome-192x192.png` & `/logo-square.png`, divergent root vs `frontend/vercel.json` | Skipped `vercel.json` redirect paths in `postbuild.js` + deleted `build/privacy`; replaced icon refs with `/logo192.png`; synced `vercel.json` redirects/rewrites/headers/functions with `frontend/vercel.json`. | Playwright `/privacy -> 301`, `opensearch.xml` check |
| **P2-3** | Uniform `2026-12-01` lastmods, unverified FAQ/SoftwareApplication/state intro claims, `/jobs` H1 mismatch | Restored recorded source dates (`2026-11-24` to `2026-12-01`) in `content-dates.json` & resynced `sitemap.xml`; aligned `schemaGenerators.ts` & `seoHelpers.ts` to provenance-safe copy; aligned `JobsPage.tsx` H1 to `Internships & Entry-Level Jobs for Students`. | `verify-seo-suite.cjs` `54/54` + Playwright `/jobs` H1 check |

---

## 3. Preservation, Rollback & Deployment Control

- **Preserved Invariants**:
  - `126/126` `<Route>` definitions in `frontend/src/App.tsx` preserved intact.
  - `71,023` college records untouched (`0` destructive DB migrations; `CF_INDEX_COLLEGES=false`).
  - `32`-page `adAllowList.shared.mjs`, Consent Mode v2 + TCF v2.3, minor `16+` safeguards, `ads.txt`, and verification metas preserved untouched.
  - `54` URLs in `sitemap.xml` preserved untouched (`0` thin/noindex/redirected URLs in sitemap).
- **Safe Rollback**:
  - Baseline commit `b7ed5fb5488030a7cf1f32f447290fdd9d9ae5bc` on `main` remains untouched.
  - Instant Git rollback via `git checkout main` or `git revert <remediation-commit-sha>` / Vercel Instant Rollback.
- **Deployment Status**: Changes are committed on branch `remediation/gsc-indexing-2026-12` and **NOT deployed to production**. Explicit owner authorization is required before production deployment.
