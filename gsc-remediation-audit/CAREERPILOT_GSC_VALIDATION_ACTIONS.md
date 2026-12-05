# CareerPilot — Phase 2 Owner Post-Deploy GSC Validation Runbook

> **Important Status Notice:** Google-side indexing issues in Search Console have **NOT** been marked resolved yet. All code and static-HTML fixes live on branch `remediation/gsc-indexing-2026-12` and will take effect in Google Search only after production deployment, live curl/Playwright verification, Googlebot recrawl, and owner validation inside Search Console.

---

## Strict Do-Not-Touch Guardrails (AdSense Approval Window)

- Do **NOT** remove intentional `noindex` restrictions or toggle `CF_INDEX_COLLEGES=false`.
- Do **NOT** click **Request Indexing** for any of the **44 incomplete college profiles** or **35 college/state noindex pages**.
- Do **NOT** validate the entire **49-URL `Excluded by 'noindex' tag`** report as resolved merely because 2 pages (`/colleges` and `/privacy-policy`) were fixed — **47 of those 49 URLs are intentionally noindexed**, and bulk-validating that report instructs Google to expect indexing on protected/thin routes.
- Do **NOT** expand the **32-page `adAllowList`**, submit a mass college sitemap, or lift reversible flags on `/accommodation`, `/hostels`, `/home-tutors`, `/counselors`, `/coaching`, `/teachers`, `/papers/neet-ug-2025`, or `/papers/jee-advanced-2024`.

---

## Step 1: Post-Deploy Live Smoke Verification (Before Touching GSC)

Run against production (`https://careerpilot.software`) after deployment:

1. `curl -I https://careerpilot.software/colleges/state/tamil-nadu` -> expect **`HTTP/2 200`** (previously 404).
2. `curl -I "https://careerpilot.software/colleges?stream=Engineering"` -> expect **`HTTP/2 200`** + **`x-robots-tag: noindex, follow`**.
3. `curl -s https://careerpilot.software/colleges/indian-institute-of-information-technology-sonipat | grep -iE "<title>|canonical|name=\"robots\""` -> expect college title, self-canonical, and **`noindex, follow`**.
4. `curl -s https://careerpilot.software/exams/cuet-ug | grep -iE "<title>|name=\"description\""` -> expect `13 languages, 23 domain subjects, 1 General Aptitude Test`.
5. `curl -s https://careerpilot.software/ai-chat | grep -iE "canonical|name=\"robots\""` -> expect self-canonical and `index, follow`.

---

## Step 2: Google Search Console Report Actions (Property `https://careerpilot.software/`)

1. **Not found (404) [8 URLs]** -> Inspect 1 URL (`/colleges/state/tamil-nadu`) with **Test Live URL** (confirm `200 OK` + `noindex, follow`) -> click **Validate Fix**. *(These URLs intentionally remain `noindex, follow`; validation clears only the historical 404 status.)*
2. **Blocked by robots.txt [6 URLs]** -> Test Live URL on `/ai-chat` (confirm `"URL is available to Google"`) and `/login` (confirm crawlable with `noindex, nofollow`) -> click **Validate Fix** + run **Request Indexing** ONLY on `/ai-chat`.
3. **Duplicate, Google chose different canonical than user [44 URLs]** ->
   - Note: GSC's bulk CSV export does **not** expose Google's selected canonical URL; only individual URL Inspection on an indexed/inspected view verifies Google's selected canonical.
   - Spot-check `/colleges/indian-institute-of-information-technology-sonipat` and `/colleges/birla-institute-of-technology-and-sciences-pilani` via **URL Inspection -> Test Live URL** -> confirm `User-declared canonical` = self URL + `noindex, follow`.
   - Click **Validate Fix** ONLY after production deploys. **Do NOT click Request Indexing** on any of these 44 college profiles.
4. **Excluded by 'noindex' tag [49 URLs]** ->
   - **Do NOT click `Validate Fix` on this 49-URL report** (47/49 URLs are intentionally noindexed).
   - Instead, run **individual URL Inspection -> Test Live URL -> Request Indexing** ONLY for the **2 genuinely eligible public pages** restored to `index, follow`:
     - `https://careerpilot.software/colleges`
     - `https://careerpilot.software/privacy-policy`
5. **Discovered - currently not indexed [15 URLs]** -> Do **NOT** touch `/colleges/data-and-methods` (intentionally noindexed). Run individual **URL Inspection -> Test Live URL -> Request Indexing** (respecting daily quota) for the **14 genuinely eligible sitemap URLs**:
   - Batch 1: `/guides`, `/colleges/predictor/methodology`, `/guides/fresher-resume-guide-india`, `/guides/pcm-vs-pcb-vs-pcmb`, `/guides/understanding-nirf-rankings`, `/guides/college-placement-statistics-reality`, `/guides/getting-first-internship`, `/guides/linkedin-profile-guide-students`
   - Batch 2: `/guides/campus-placement-preparation-plan`, `/guides/commerce-careers-after-12th`, `/notes`, `/editorial-policy`, `/terms`, `/copyright` (+ re-inspect `/exams/gate`, `/exams/cat`, `/exams/bitsat`, `/exams/cuet-ug`, `/careers/software-engineer` to refresh SERP titles & descriptions).
6. **Preserved Healthy Exclusions (No Action):**
   - **Alternate page with proper canonical tag [2 URLs]**: query variants `/exam-calendar?category=engineering` & `/colleges/verify?collegeId=...` -> preserve canonical consolidation.
   - **Page with redirect [1 URL]**: legacy alias `/careers` (`301 -> /career-roadmaps`) -> preserve.
   - **Crawled - currently not indexed [1 URL]**: `/sitemap.xml` -> normal XML sitemap behavior.
7. **Sitemaps Report** -> Verify `/sitemap.xml` remains `Success` with `54` discovered URLs (do not expand or submit empty secondary sitemaps during AdSense review).
