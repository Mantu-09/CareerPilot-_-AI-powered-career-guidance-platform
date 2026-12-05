# CareerPilot — Remaining Owner Actions & Deployment Runbook

> **Important**: No automated production deployment, AdSense resubmission, or Google Search Console Indexing API call was executed.

---

## 1. Authorize & Deploy Remediation Branch
1. Review the deployment-ready commit on branch `remediation/gsc-indexing-2026-12` (`git diff main..remediation/gsc-indexing-2026-12`).
2. When ready to release, merge `remediation/gsc-indexing-2026-12` into `main` (or preview-deploy to a Vercel staging URL first).
3. After Vercel production build completes, re-run live verification against `https://careerpilot.software`:
   - `node frontend/scripts/verify-routes.mjs https://careerpilot.software`
   - `node frontend/scripts/live-parity.cjs https://careerpilot.software` (confirm single `<link rel="canonical">`, single `<meta name="robots">`, HTTP `301` on `/guides/category/college%20selection`, HTTP `200` on `/guides/category/college-selection`, HTTP `404` on `/notes/fake-slug`, and `X-Robots-Tag: noindex, follow` + `meta robots noindex, follow` on `/colleges?stream=Engineering`).

---

## 2. Google Search Console Post-Deploy Actions (Manual — Owner Access Required)
*(Superseded & expanded with the actual 126-URL GSC breakdown in `CAREERPILOT_GSC_VALIDATION_ACTIONS.md` after Phase 2 read-only GSC data collection.)*
1. Open **Google Search Console** for **`https://careerpilot.software/`** (verified property; **do NOT validate until production deploys**).
2. **Verify Sitemap:** Confirm `https://careerpilot.software/sitemap.xml` (`54` URLs) remains `Success`.
   - **Do NOT submit** empty secondary sitemaps (`sitemap-colleges.xml`, `sitemap-jobs.xml`, etc.) while empty.
   - **Do NOT use Google's Indexing API** for ordinary articles, exam guides, career roadmaps, or college pages.
3. **Follow `CAREERPILOT_GSC_VALIDATION_ACTIONS.md`:**
   - **Validate Fix** ONLY on `Not found (404)` (8), `Blocked by robots.txt` (6), and `Duplicate, Google chose different canonical` (44 — spot-inspect only, never `Request Indexing`).
   - **Do NOT click `Validate Fix` on `Excluded by 'noindex' tag` (49)** (47 are intentionally `noindex`); instead run individual `URL Inspection -> Test Live URL -> Request Indexing` ONLY on `/colleges` and `/privacy-policy`.
   - Run individual `URL Inspection -> Test Live URL -> Request Indexing` ONLY for genuinely eligible sitemap URLs (`/ai-chat`, the 14 eligible `Discovered` pages, and CTR-updated hubs).

---

## 3. Optional Post-AdSense `54 -> 58` Sitemap Expansion (Hold Until AdSense Review Completes)
Prepared cleanly for one-step activation **after** Google AdSense review concludes and owner approves:
1. In `frontend/src/seo/noindexOverrides.shared.mjs`, change ONLY these `4` paper guide flags from `true` to `false`:
   - `'/papers/jee-advanced-2024': false`
   - `'/papers/gate-cs-2025': false`
   - `'/papers/upsc-prelims-2025': false`
   - `'/papers/neet-ug-2025': false`
2. Keep `/paper-requests`, `/feedback`, and `/colleges/data-and-methods` as `true`, and leave `adAllowList.shared.mjs` (`32` pages) unchanged unless separately reviewed.
3. Run `cd frontend && npm run build:nocheck`, verify `build/sitemap.xml` cleanly outputs `58` URLs (`58/58` passing `verify-seo-suite.cjs`), copy `build/sitemap.xml` -> `public/sitemap.xml`, and deploy.
