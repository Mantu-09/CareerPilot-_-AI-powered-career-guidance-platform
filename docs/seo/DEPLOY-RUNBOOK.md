# CareerPilot Search Recovery & Brand Authority — Deploy Runbook

**Sprint Target:** Google Search Console Indexing Recovery & Startup Brand Authority  
**Author:** Senior Technical SEO & Systems Engineering Lead  
**Working Branch:** `seo/recovery-2026-11`  
**Base Commit:** `b402fa9`  
**Target Environment:** Vercel (Frontend SSR/Prerendered SPA), Supabase PostgreSQL, Render Free Tier (Backend API)

---

## 1. Pre-Push Verification Checklist

Run these local checks before pushing to ensure zero regressions:

```bash
# 1. Verify working directory is clean on seo/recovery-2026-11
git status

# 2. Run automated test suite (all 46 tests must pass)
npm --prefix frontend test -- --run

# 3. Run full production build and post-build SEO hygiene guard
npm --prefix frontend run build

# 4. Verify postbuild sitemap hygiene passes with 0 violations
# (Expected output: "✅ Post-build SEO Guard PASSED: 28 sitemap URLs checked, 0 hygiene violations.")

# 5. Check API endpoints baseline parity (must report 403 / 403, 0 missing)
python scratch/diff_api_exact.py

# 6. Check DB row counts (read-only check, zero modified)
node scratch/check_db_tables.js
```

---

## 2. Remote Push Procedure

> [!IMPORTANT]
> Do NOT push to `main` directly. All work is contained on branch `seo/recovery-2026-11`.

```bash
# 1. Ensure remote is configured
git remote -v

# 2. Push branch to GitHub (creates a Vercel Preview Deployment)
git push origin seo/recovery-2026-11
```

Once pushed, Vercel will automatically trigger a **Preview Build** for the branch.

---

## 3. Vercel Preview Verification

When Vercel completes the preview deployment, obtain the preview URL (e.g., `https://careerpilot-git-seo-recovery-2026-11-....vercel.app`). Perform these verification steps on the preview URL:

### A. Rich Results Test & Schema Validation
Test the following live preview URLs on [Google Rich Results Test](https://search.google.com/test/rich-results) and [Schema.org Validator](https://validator.schema.org/):
1. **Homepage (`/`)**: Verify `WebSite` and `Organization` schemas are valid. Ensure `logo` points to `logo512.png`. Ensure `EducationalOrganization` is NOT present.
2. **AI Career Guide (`/ai-chat`)**: Verify `WebApplication` and `BreadcrumbList` schemas are detected without errors.
3. **Previous Year Papers (`/papers`)**: Verify `BreadcrumbList` is valid. Ensure NO `JobPosting` or `Event` markup exists.
4. **Exam Calendar (`/exam-calendar`)**: Verify `BreadcrumbList` and `FAQPage` schemas are valid.
5. **College Transparency (`/colleges/transparency`)**: Verify `BreadcrumbList` and `Article` schemas.
6. **Privacy Policy (`/privacy-policy`)**: Verify `BreadcrumbList` schema and `robots: index, follow`.

### B. Hydration & Console Verification
1. Open Chrome DevTools on desktop and mobile viewports.
2. Navigate across `/`, `/ai-chat`, `/papers`, `/exam-calendar`, `/jobs`, `/colleges/transparency`, `/notes`, `/feedback`.
3. Check the Console tab:
   - **0 React hydration errors** (`Hydration failed because...` must NOT appear).
   - 0 uncaught JavaScript runtime exceptions.
   - Network tab shows static HTML delivered with pre-rendered `#root` content before React hydration.

### C. Mobile Lighthouse Audit
Run Lighthouse on Chrome DevTools (Mobile Mode, Moto G4 / Pixel profile, Throttled 4G):
- Target Performance: **>= 95**
- Target SEO: **100**
- Target Accessibility: **>= 95**
- Target Best Practices: **>= 95**
- CLS (Cumulative Layout Shift): **0.00**

### D. Single-Hop Redirect Testing
Verify redirects on the preview domain via curl:
```bash
# Test apex trailing slash redirect
curl -s -I "https://<preview-domain>/about/" | grep -iE "(HTTP/|location)"
# Expected: 308/301 -> /about (single hop, no redirect loops)

# Test alias redirects
curl -s -I "https://<preview-domain>/privacy" | grep -iE "(HTTP/|location)"
# Expected: 308/301 -> /privacy-policy (single hop)
```

---

## 4. Production Merge Procedure

Once preview verification passes and Mantu approves:

```bash
# 1. Checkout main and ensure it is up to date
git checkout main
git pull origin main

# 2. Fast-forward merge or standard merge seo/recovery-2026-11
git merge seo/recovery-2026-11 --no-ff -m "chore(release): merge SEO recovery & brand authority sprint (Phase 1-4)"

# 3. Push to main to trigger production deploy on Vercel
git push origin main
```

---

## 5. DNS Configuration for `www` Apex Redirect

`www.careerpilot.software` currently fails with a DNS resolution failure (`NXDOMAIN` / `curl: (6) Could not resolve host: www.careerpilot.software`) because no DNS record exists for the `www` subdomain. To fix this DNS failure and ensure any visitor or bot requesting `www` seamlessly single-hops to the canonical apex `https://careerpilot.software`:

1. **DNS Provider (Domain Registrar / Cloudflare / Route53):**
   - **Host:** `www`
   - **Type:** `CNAME`
   - **Target / Value:** `cname.vercel-dns.com`
   - **TTL:** Automatic or 3600
2. **Vercel Dashboard:**
   - Go to **Project Settings** → **Domains**.
   - Add `www.careerpilot.software`.
   - Set configuration: **Redirect to `careerpilot.software` (301 Permanent)**.
3. **Verification Command:**
   ```bash
   curl -s -I "https://www.careerpilot.software/about"
   # Expected HTTP/2 301 or 308 (single hop, no DNS resolution error)
   # Location: https://careerpilot.software/about
   ```

---

## 6. Post-Deploy Google Search Console Steps

> [!NOTE]
> Google deprecated and completely retired the HTTP sitemap ping endpoint (`google.com/ping?sitemap=...`) in December 2023. Do not attempt HTTP ping requests; all sitemap submissions must be performed directly in the Google Search Console UI or via the Search Console API.

Log into Google Search Console (`https://search.google.com/search-console`):

### A. Sitemap Synchronization
1. Navigate to **Indexing** → **Sitemaps**.
2. **Submit Primary Sitemap:**
   - Enter URL: `https://careerpilot.software/sitemap.xml` → Click **Submit**.
   - Verify status updates to **Success** (discovering 28 clean canonical URLs).
3. **Purge Stale / Inactive Sitemaps:**
   - Check if `/sitemap-colleges.xml` is listed: click the three dots → **Remove sitemap** (since college data is unpromoted and de-indexed).
   - Check if `/sitemap-accommodation.xml` or `/sitemap-teachers.xml` are listed: click three dots → **Remove sitemap**.

### B. URL Inspection & Priority Indexing Request
Using the URL Inspection tool at the top of GSC, test each of the previously blocked or newly recovered URLs:
1. `https://careerpilot.software/privacy-policy` → Click **Test Live URL** → Verify "URL is available to Google" (noindex removed) → Click **Request Indexing**.
2. `https://careerpilot.software/terms` → Test Live URL → Click **Request Indexing**.
3. `https://careerpilot.software/ai-chat` → Test Live URL → Verify robots.txt allows crawling → Click **Request Indexing**.
4. `https://careerpilot.software/notes` → Test Live URL → Click **Request Indexing**.
5. `https://careerpilot.software/feedback` → Test Live URL → Click **Request Indexing**.
6. `https://careerpilot.software/colleges/transparency` → Test Live URL → Click **Request Indexing**.
7. `https://careerpilot.software/colleges/advisor` → Test Live URL → Click **Request Indexing**.
8. `https://careerpilot.software/colleges/verify` → Test Live URL → Click **Request Indexing**.

### C. Validation Trigger
In GSC **Page indexing** report:
- Click on **Excluded by 'noindex' tag** → Click **Validate Fix**.
- Click on **Blocked by robots.txt** → Click **Validate Fix**.

---

## 7. Atomic Rollback Reference Plan

Every change in this sprint was committed in small, discrete, individually revertible commits. If any single change needs to be undone, use `git revert <SHA>` without breaking any other phase:

| Commit SHA | Phase / Feature | Summary of Changes | Revert Command |
|---|---|---|---|
| `736e6c0` | F-01 | Removed accidental noindex from `/privacy-policy` & `/terms` | `git revert 736e6c0` |
| `91c7168` | F-04 | Stripped duplicate `<h1>` tags on college detail pages in postbuild | `git revert 91c7168` |
| `c512613` | F-06 | Built indexable public landing page & SSR content for `/ai-chat` | `git revert c512613` |
| `f47ef7e` | F-09, F-07 | Standardized single-hop redirects without trailing slashes & www apex redirect | `git revert f47ef7e` |
| `3a7d064` | F-08 | Restored academic hub footer links (Colleges, Exam Calendar, Papers, Guides) | `git revert 3a7d064` |
| `aedfc34` | Phase 2 | Postbuild sitemap hygiene guard, unified apex canonical, purged sitemaps | `git revert aedfc34` |
| `b4269a6` | Phase 2 Addendum | Unblocked `/notes`, `/feedback`, `/colleges/{transparency,advisor,verify}` | `git revert b4269a6` |
| `8ab035c` | Phase 3 | Brand entity JSON-LD (WebSite, Organization), `favicon-48.png`, `lang="en-IN"` | `git revert 8ab035c` |
| `5c29502` | Phase 4 | BreadcrumbList schemas, `logo512.png` 512x512 downsampling, unpromoted schema pruning | `git revert 5c29502` |
| `HEAD` | Phase 4 Polish | Trimmed homepage meta <=155 chars, `/papers` title fix, moved original logo asset | `git revert HEAD` |

### Emergency Full Rollback
If catastrophic failure occurs on production, revert to the baseline commit:
```bash
# Revert working tree back to baseline commit b402fa9
git checkout -b rollback/pre-seo-sprint b402fa9
git push origin rollback/pre-seo-sprint:main --force
```
*(Only execute with explicit written confirmation from Mantu).*
