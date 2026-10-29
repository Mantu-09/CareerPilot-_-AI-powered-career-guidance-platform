# Changelog — October 2026

All notable changes to CareerPilot between October 2026 phases.

---

## [Production] — 2026-10-27 — Commit `67933e9`

**Merge commit:** `67933e97b9f032729995aae2e0fff890386f78fb`  
**Branch merged:** `phase-16-perf-fixes`  
**Patch commit:** `dba10b3fa2bdc6305523eeabafec14f6fae52ccb`

### Fixed
- **F1 — Single H1:** Removed duplicate `<h1>` elements injected by SSR prerender script; each page now has exactly one `<h1>` visible to crawlers (excludes `<noscript>` wrappers)
- **F2 — Canonical privacy link:** All internal footer links now point to `/privacy-policy`; removed all links pointing to `/privacy` (which is a redirect, not a canonical page); verified 0 `/privacy` links across all 23 sitemap pages
- **F3 — Prerender verifier retries:** `scripts/verify-prerender.mjs` now retries failed requests up to 3 times with exponential backoff; eliminates false FAIL results from transient 502/timeout errors on cold Render starts

---

## [Production] — 2026-10-26 — Commit `0ba0356`

**Merge commit:** `0ba0356d1b1b80c4cc7e77f2816ce0608638ffdf`  
**Branch merged:** `phase-15-hydration`  
**Patch commit:** `b39592e6646da880eb426ad8b3c0baaefe16fdb8`

### Fixed
- Resolved all React hydration errors (#421) across all 42 public routes
- Restored code splitting (dynamic `import()`) for route-level chunks; removed the monolithic bundle introduced in Phase 11
- Optimized thin hub pages (`/notes`, `/coaching`, `/home-tutors`) to render empty-state UI instead of loading spinners that caused hydration mismatch

---

## [Production] — 2026-10-26 — Commit `e8e0bb4`

**Merge commit:** `e8e0bb46341fb0d5855c1ad6090cc8ba0d10d5d8`  
**Branch merged:** `phase-6-fixes`

### Fixed
- Updated Privacy Policy effective date to 26 Oct 2026
- Removed unsourced exam statistics from homepage
- Removed broken GATE exam external link
- Cleaned founder card: removed unverifiable credential claims

---

## [Production] — 2026-10-25 — Commit `7a2d2a9`

**Commit:** `7a2d2a902e24564fa35da324e7b89fc2d0532ad2`

### Fixed (Phase 13)
- Cleaned exam calendar entries: removed unverifiable UPSC Prelims 2026 date
- Fixed Event structured data `endDate` consistency
- Removed 14 unverifiable claims from public pages (exam seat counts, placement statistics without sources)
- Added public text review document

---

## [Production] — 2026-10-25 — Commit `9c038c8`

**Commit:** `9c038c8fc716de4d471235f5c3fd8fc4541f0ec9`

### Fixed (Phase 12)
- Linked RentMate to `/rentmate/discover` with HTTP 301 redirect
- Hardened `verify-prerender.mjs` remote timeout handling

---

## Earlier Phases (October 2026)

| Phase | Commit | Summary |
|-------|--------|---------|
| Phase 12 | `ee6f176` | build-info marker, SSR opacity fix, exam notice |
| Phase 11 | `76775f7` | Bundle optimization, pipeable SSR stream, nav cleanup |
| Phase 10 | `c5255ce` | Cookie banner compactness, hydration via SSR |
| Phase 9 | `42974dd` | Single-source email/date, prerender guard |
| Phase 8 | `6050f27` | Full SSR prerendering, claims sanitization |
| Phase 7.4 | `63d9160` | Prerender sync guard verification script |

---

*This changelog is maintained for audit and AdSense resubmission purposes.*  
*For complete git history: `git log --oneline origin/main`*
