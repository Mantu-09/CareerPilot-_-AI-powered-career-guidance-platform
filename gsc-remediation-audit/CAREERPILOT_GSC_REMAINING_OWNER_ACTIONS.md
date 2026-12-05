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
Because authenticated GSC access was unavailable during this remediation:
1. Open **Google Search Console** for `https://careerpilot.software` (or Domain property `sc-domain:careerpilot.software`).
2. **Submit / Resubmit** **only** `https://careerpilot.software/sitemap.xml` (`54` URLs, source-accurate `lastmod`s).
   - **Do NOT submit** empty secondary sitemaps (`sitemap-colleges.xml`, `sitemap-jobs.xml`, `sitemap-teachers.xml`, `sitemap-accommodation.xml`, `sitemap-blog.xml`) while they contain `0` URLs.
   - **Do NOT use Google's Indexing API** for ordinary articles, exam guides, career roadmaps, or college pages (Indexing API is restricted by Google to `JobPosting` and `BroadcastEvent` pages).
3. **Run Manual URL Inspection** on the top URLs in `CAREERPILOT_GSC_MANUAL_SUBMISSION_URLS.csv`:
   - Priority re-inspection / Request Indexing after deploy:
     - `https://careerpilot.software/`
     - `https://careerpilot.software/papers/jee-main-2024` (confirm `Article` + `BreadcrumbList` schema & `index, follow` recovery)
     - `https://careerpilot.software/guides` and previously under-linked guides (`fresher-resume-guide-india`, `getting-first-internship`, `linkedin-profile-guide-students`, `understanding-nirf-rankings`, `college-placement-statistics-reality`, `josaa-round-wise-cutoff-trends`, `neet-ug-counselling-state-vs-all-india-quota`)
   - Exclusion & Redirect Parity Inspection (inspect only — do **not** Request Indexing):
     - `https://careerpilot.software/guides/category/college%20selection` (confirm 301 redirect recognized)
     - `https://careerpilot.software/colleges?stream=Engineering` (confirm `noindex, follow` recognized cleanly)
     - `https://careerpilot.software/papers/jee-advanced-2024` (confirm `noindex, follow` holds while gated)
4. **Capture Real GSC Baseline Metrics** (Pages -> Indexed vs Not Indexed reasons, Sitemaps status, Core Web Vitals, Enhancements, Manual Actions, Security Issues).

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
