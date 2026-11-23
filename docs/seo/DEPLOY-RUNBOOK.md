# CareerPilot Search Recovery & Brand Authority — Deploy Runbook

**Sprint Target:** Google Search Console Indexing Recovery & Startup Brand Authority  
**Author:** Senior Technical SEO & Systems Engineering Lead  
**Working Branch:** `seo/recovery-2026-11`  
**Base Commit:** `b402fa9`  
**Target Environments:**
- **Frontend:** Vercel (Edge CDN, SSR via React renderToStaticMarkup, Prerendered Static HTML, Single-Hop Edge Redirects)
- **Backend:** Render Free Tier (Node/Express API, 750 shared instance-hour pool)
- **Database:** Supabase PostgreSQL (pgvector, read-only live checks, additive migrations only)

---

## 0. Mandatory First Step: Secret Rotation & History Purge (`git filter-repo`)

> [!CAUTION]
> **DO NOT PUSH OR MERGE TO REMOTE BEFORE COMPLETING THIS STEP.**
> The public/remote repository's secret-history purge must be executed on a dedicated fresh clone before any branch is pushed or merged.

### A. Secret Rotation Protocol
Before or immediately upon executing `git filter-repo`, rotate all credentials that ever existed in repo history:
1. **Supabase PostgreSQL:** Rotate the database user password in Supabase Dashboard (`Database` → `Settings` → `Database Password`). Update `DATABASE_URL` in Vercel and Render environment variables.
2. **Backend JWT Secret:** Generate a new cryptographically secure `JWT_SECRET` (`openssl rand -hex 32`) and update in Render and local `.env`.
3. **Google OAuth & Firebase:** Rotate client secrets in Google Cloud Console / Firebase Console if keys were ever committed.
4. **Gemini / AI API Keys:** Invalidate and generate fresh Gemini API keys in Google AI Studio.

### B. History Purge via `git filter-repo` on a Fresh Clone
Perform this in an isolated clean directory on a fresh clone (never inside this working copy directly):

```bash
# 1. Clone a fresh mirror/copy into a clean folder
git clone https://github.com/Mantu-09/CarrierPilot.git carrierpilot-clean
cd carrierpilot-clean

# 2. Identify sensitive files to purge (e.g. historical .env, server.err, or secret files)
# Example syntax:
git filter-repo --invert-paths --path .env --path backend/.env --path backend/auth-service/.env --path server.err

# 3. Add remote back (git filter-repo removes remotes by default for safety)
git remote add origin https://github.com/Mantu-09/CarrierPilot.git

# 4. Force-push the purged main branch to remote (with team confirmation)
git push origin --force --all
git push origin --force --tags
```

### C. Rebase Sprint Branch onto Cleaned Main
Once the remote `main` history is cleaned and purged:

```bash
# In your local working repository:
# 1. Fetch updated origin
git fetch origin

# 2. Rebase the SEO sprint branch onto the purged main
git checkout seo/recovery-2026-11
git rebase origin/main

# 3. CRITICAL: Regenerate Rollback Hashes
# Because git filter-repo and git rebase generate new commit SHAs, all historical commit hashes change.
# Immediately record the new SHAs for each sprint commit using:
git log --oneline -n 12
# Update Section 8 (Atomic Rollback Reference Plan) with the newly generated SHAs.
```

---

## 1. Pre-Push Verification Checklist

Run these local checks before pushing to ensure zero regressions:

```bash
# 1. Verify working directory is clean on seo/recovery-2026-11
git status

# 2. Run automated test suite (frontend: 46/46 tests must pass)
npm --prefix frontend test -- --run

# 3. Run backend unit tests (dashboard recommendations & query tests)
npx tsx --test backend/auth-service/src/__tests__/dashboardRecommendations.test.ts

# 4. Run full production build and post-build SEO hygiene guard
npm --prefix frontend run build
# Expected output: "✅ Post-build SEO Guard PASSED: 28 sitemap URLs checked, 0 hygiene violations."

# 5. Check API endpoints baseline parity (must report 403 / 403, 0 missing)
python scratch/diff_api_exact.py

# 6. Check DB row counts (read-only check, zero rows modified)
node scratch/check_db_tables.js
```

---

## 2. Remote Push Procedure

> [!IMPORTANT]
> Do NOT push to `main` directly. Work must be pushed to a branch to trigger a Vercel Preview deployment first.

```bash
# Push branch to GitHub (creates a Vercel Preview Deployment)
git push origin seo/recovery-2026-11
```

Once pushed, Vercel will automatically trigger a **Preview Build** for the branch.

---

## 3. Frontend Deployment & Verification (Vercel)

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

### E. Frontend Production Merge & Release
Once preview verification passes and Mantu confirms:
```bash
git checkout main
git pull origin main
git merge seo/recovery-2026-11 --no-ff -m "chore(release): merge SEO recovery & brand authority sprint (Phase 1-4)"
git push origin main
```

---

## 4. Backend Deployment Procedure (Render)

Render hosts the CareerPilot backend infrastructure on the free tier (750 shared instance-hour pool). All core microservices were consolidated into a single unified Express backend to prevent stale microservice routing and reduce instance-hour drain.

> [!WARNING]
> Do NOT trigger repeated or unnecessary builds on Render. Free instance hours sleep after 15 minutes of inactivity; monitor instance-hour consumption in Render Dashboard.

### A. Current Render Service Inventory (Post-Consolidation)

| Service Name | Render Type | Current Status | Action in This Sprint |
|---|---|---|---|
| **`careerpilot-apii`** (`careerpilot-apii.onrender.com`) | Web Service (Node/Express) | **Active / Primary Monolith** | **Deploy `main`**: Hosts Auth, Papers, Notes, Accommodation, AI, Assessments, and College Finder |
| **`careerpilot-ai-service`** | Web Service / Worker | **VERIFY IN RENDER DASHBOARD** | If deployed as an independent service, deploy `main` and inspect logs; if merged into `careerpilot-apii`, leave suspended/idle |
| **`careerpilot-study-groups` / Socket** | Web Service | **VERIFY IN RENDER DASHBOARD** | Check if active for real-time study groups (note: `careerpilot-apii` does not run Socket.IO) |
| **`careerpilot-notes-service`** | Web Service | **CONSOLIDATED** | Embedded inside `careerpilot-apii`; do not deploy separately |
| **`careerpilot-accommodation-service`** | Web Service | **CONSOLIDATED** | Embedded inside `careerpilot-apii`; do not deploy separately |
| **`careerpilot-ai-powered-career-guidance`** | Web Service | **DECOMMISSIONED** | Stale legacy service; do not deploy |

### B. Environment Configuration
Ensure Render Dashboard environment variables on **`careerpilot-apii`** (and any active auxiliary services) have updated secrets from Step 0:
- `DATABASE_URL`: Connection string with updated Supabase password.
- `JWT_SECRET`: Rotated cryptographically secure key.
- `NODE_ENV`: `production`.
- `RENDER_EXTERNAL_URL`: `https://careerpilot-apii.onrender.com`.

### C. Backend Deployment Steps
1. Render is configured to auto-deploy from `main` or manual trigger:
   - Navigate to **Render Dashboard** → Select **`careerpilot-apii`** → Click **Manual Deploy** → **Deploy latest commit**.
   - If **`careerpilot-ai-service`** is active [VERIFY IN RENDER DASHBOARD]: Click **Manual Deploy** → **Deploy latest commit**.
2. **Health Check Verification:**
   ```bash
   curl -s -I "https://careerpilot-apii.onrender.com/api/health"
   # Expected: HTTP/1.1 200 OK (allow up to 60s if service is spinning up from cold sleep)
   ```
3. **Additive DB Migrations:**
   - Any database migrations must use `IF NOT EXISTS` / `ADD COLUMN IF NOT EXISTS`.
   - College promotion (Phase 14B) is strictly out of scope.

### D. Backend Post-Deploy Verification: Embedding Sync & Database Integrity
Following deployment of **`careerpilot-apii`** (and **`careerpilot-ai-service`** if running separately):

1. **Render Dashboard Logs Inspection:**
   - In **Render Dashboard** → Select the service running `EmbeddingSyncService` (**`careerpilot-apii`** or **`careerpilot-ai-service`** [VERIFY IN RENDER DASHBOARD]) → Navigate to **Logs** tab.
   - When the scheduled or manual paper embedding sync runs:
     - **Logs to read:**
       - `[EmbeddingSyncService] Starting sync for papers...`
       - `[EmbeddingSyncService] Fetched 10 papers for embedding sync` (verifies that `WHERE p."isActive" = true` is active and the inactive `QA Test Chemistry 2024` paper is strictly excluded).
       - `[EmbeddingSyncService] Successfully generated embeddings and synced to database`.
     - **Error Check:** Verify that NO error mentioning `column p.status does not exist` or SQL column error appears anywhere in the log stream.
2. **Database Verification (PostgreSQL / Supabase):**
   - Query the `content_embeddings` table to verify vector row counts:
     ```sql
     SELECT content_type, COUNT(*) 
     FROM content_embeddings 
     WHERE content_type = 'paper' 
     GROUP BY content_type;
     ```
   - **Expected Row Count:** Exactly **10** (matching the 10 active records in `papers` where `"isActive" = true`).
3. **How to Revert the Embedding Sync Fix (`fe2ee71`) if Needed:**
   - Because `fe2ee71` was committed as an isolated, standalone commit, it can be reverted independently without affecting any other sprint changes:
     ```bash
     # 1. Revert the commit locally using its post-rebase SHA
     git revert <post-rebase-sha-of-fe2ee71> --no-edit

     # 2. Push to main to trigger Render redeployment
     git push origin main
     ```
   - **Render Dashboard Fallback:** Alternatively, navigate to **Render Dashboard** → Select the service → **Deploys** → Click on the previous successful deploy → Click **Rollback to this deploy**.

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

Every change in this sprint was committed in small, discrete, individually revertible commits. If any single change needs to be undone, use `git revert <SHA>` without breaking any other phase.

> [!IMPORTANT]
> **Post-Rebase Rollback Template (Fill After Rebase):**
> Rebasing onto the cleaned/purged `main` changes commit SHAs. Immediately after running Step 0 (`git filter-repo` and `git rebase seo/recovery-2026-11 onto cleaned main`), run `git log --oneline -n 16` and replace the placeholder tokens in the table below with the generated commit hashes before production deployment.

| Post-Rebase SHA | Phase / Feature | Summary of Changes | Revert Command |
|---|---|---|---|
| `[FILL AFTER REBASE: F-01]` | F-01 | Removed accidental noindex from `/privacy-policy` & `/terms` | `git revert <SHA>` |
| `[FILL AFTER REBASE: F-04]` | F-04 | Stripped duplicate `<h1>` tags on college detail pages in postbuild | `git revert <SHA>` |
| `[FILL AFTER REBASE: F-06]` | F-06 | Built indexable public landing page & SSR content for `/ai-chat` | `git revert <SHA>` |
| `[FILL AFTER REBASE: F-09]` | F-09, F-07 | Standardized single-hop redirects without trailing slashes & www apex redirect | `git revert <SHA>` |
| `[FILL AFTER REBASE: F-08]` | F-08 | Restored academic hub footer links (Colleges, Exam Calendar, Papers, Guides) | `git revert <SHA>` |
| `[FILL AFTER REBASE: Phase 2]` | Phase 2 | Postbuild sitemap hygiene guard, unified apex canonical, purged sitemaps | `git revert <SHA>` |
| `[FILL AFTER REBASE: Phase 2 Addendum]` | Phase 2 Addendum | Unblocked `/notes`, `/feedback`, `/colleges/{transparency,advisor,verify}` | `git revert <SHA>` |
| `[FILL AFTER REBASE: Phase 3]` | Phase 3 | Brand entity JSON-LD (WebSite, Organization), `favicon-48.png`, `lang="en-IN"` | `git revert <SHA>` |
| `[FILL AFTER REBASE: Phase 4]` | Phase 4 | BreadcrumbList schemas, `logo512.png` 512x512 downsampling, unpromoted schema pruning | `git revert <SHA>` |
| `[FILL AFTER REBASE: Phase 4 Polish]` | Phase 4 Polish | Trimmed homepage meta <=155 chars, `/papers` title fix, moved original logo asset | `git revert <SHA>` |
| `[FILL AFTER REBASE: Phase 4 Addendum]` | Phase 4 Addendum | Removed unsupported /papers claims, clarified www DNS failure in runbook | `git revert <SHA>` |
| `[FILL AFTER REBASE: Backend Fix]` | Backend Fix | Filtered on "isActive" in dashboard recommendations raw SQL + unit test | `git revert <SHA>` |
| `[FILL AFTER REBASE: AI Service Fix]` | AI Service Fix | Corrected "isActive" & join keys in embeddingSync fetchPapers (`fe2ee71`) | `git revert <SHA>` |
| `[FILL AFTER REBASE: UI Solution Fix]` | UI Solution Fix | Suppressed solution buttons/badges for placeholder PDFs + DATA-REQUESTS.md | `git revert <SHA>` |
| `[FILL AFTER REBASE: UI FileURL Fix]` | UI FileURL Fix | Suppressed view/download buttons for placeholder fileUrls & reworded /papers claims | `git revert <SHA>` |

### Quick Helper Command to Populate Table Hashes:
```bash
# Run this on the rebased seo/recovery-2026-11 branch:
git log --oneline -n 16
```

### Emergency Full Rollback
If catastrophic failure occurs on production, revert to the baseline commit:
```bash
# Revert working tree back to baseline commit b402fa9 (or post-rebase baseline)
git checkout -b rollback/pre-seo-sprint <baseline-sha>
git push origin rollback/pre-seo-sprint:main --force
```
*(Only execute with explicit written confirmation from Mantu).*
