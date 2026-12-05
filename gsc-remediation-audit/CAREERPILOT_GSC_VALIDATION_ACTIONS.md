# CareerPilot — Phase 2 Owner Post-Deploy GSC Validation Runbook

> **Important Sequencing Note:** All Phase 1 and Phase 2 code fixes have been verified locally across `frontend/build/` and Playwright/Vercel emulation, **NOT yet deployed to production (`https://careerpilot.software`)**. Do **not** click **"Validate Fix"** or **"Request Indexing"** inside Google Search Console until the consolidated commit on `remediation/gsc-indexing-2026-12` is approved, merged/deployed to production, and live curl/Vercel checks confirm the new headers & HTML on `careerpilot.software`.

---

## Strict Do-Not-Touch Guardrails (AdSense Approval Window)

- Do **NOT** change `CF_INDEX_COLLEGES=false` or request indexing for any of the **44 college canonical-conflict stubs** or **35 intentional college/state noindex pages**.
- Do **NOT** expand the **32-page `adAllowList`** or remove reversible noindex flags on `/accommodation`, `/hostels`, `/home-tutors`, `/counselors`, `/coaching`, `/teachers`, `/papers/neet-ug-2025`, or `/papers/jee-advanced-2024`.
- Do **NOT** submit a mass college sitemap (keep the **54-URL `/sitemap.xml`** stable until AdSense review completes).

---

## Step 1: Post-Deploy Live Smoke Verification (Before Clicking Validate Fix)

Run against production after deployment:

1. `curl -I https://careerpilot.software/colleges/state/tamil-nadu` -> expect **`HTTP/2 200`** (previously 404).
2. `curl -I "https://careerpilot.software/colleges?stream=Engineering"` -> expect **`HTTP/2 200`** + **`x-robots-tag: noindex, follow`**.
3. `curl -s https://careerpilot.software/colleges/indian-institute-of-technology-sonipat | grep -iE "<title>|canonical|name=\"robots\""` -> expect college title, self-canonical, and **`noindex, follow`**.
4. `curl -s https://careerpilot.software/exams/gate | grep -iE "<title>|name=\"description\""` -> expect `GATE Exam Guide: What Is GATE, Pattern & PSUs | CareerPilot`.
5. `curl -s https://careerpilot.software/ai-chat | grep -iE "canonical|name=\"robots\""` -> expect self-canonical and `index, follow`.

---

## Step 2: Google Search Console Report Validation Order

In Search Console property **`https://careerpilot.software/`**:

1. **Not found (404) [8 URLs]** -> Inspect 1 URL (`/colleges/state/tamil-nadu`) with **Test Live URL** -> confirm 200 + `noindex, follow` -> click **Validate Fix**.
2. **Blocked by robots.txt [6 URLs]** -> Test Live URL on `/ai-chat` (confirm "URL is available to Google") and `/login` (confirm crawlable with `noindex, nofollow`) -> click **Validate Fix**.
3. **Duplicate, Google chose different canonical than user [44 URLs]** -> Spot-inspect `/colleges/indian-institute-of-technology-sonipat` and `/colleges/birla-institute-of-technology-and-sciences-pilani` via **Test Live URL** -> confirm User-declared canonical = self URL + `noindex, follow` -> click **Validate Fix**. *(Do NOT click Request Indexing on college noindex URLs.)*
4. **Excluded by 'noindex' tag [49 URLs]** ->
   - Test Live URL + **Request Indexing** ONLY for the **2 newly fixed indexable pages**:
     - `https://careerpilot.software/colleges`
     - `https://careerpilot.software/privacy-policy`
   - Click **Validate Fix** ONLY after those 2 live tests show "URL is available to Google". Expect the remaining 47 intentional noindex URLs (colleges, predictor, advisor, auth, AdSense-guarded directories, flagged papers) to **remain safely excluded**.
5. **Discovered - currently not indexed [15 URLs]** -> Do **not** touch `/colleges/data-and-methods` (intentionally noindex). Use **URL Inspection -> Test Live URL -> Request Indexing** (daily quota ~10/day) prioritized across:
   - Day 1: `/guides`, `/colleges/predictor/methodology`, `/guides/fresher-resume-guide-india`, `/guides/pcm-vs-pcb-vs-pcmb`, `/guides/understanding-nirf-rankings`, `/guides/college-placement-statistics-reality`, `/guides/getting-first-internship`, `/guides/linkedin-profile-guide-students`
   - Day 2: `/guides/campus-placement-preparation-plan`, `/guides/commerce-careers-after-12th`, `/notes`, `/editorial-policy`, `/terms`, `/copyright` (+ re-inspect `/exams/gate`, `/exams/cat`, `/exams/bitsat`, `/careers/software-engineer` to pick up updated CTR snippets faster).
6. **Alternate page [2 URLs], Page with redirect [1 URL], Crawled - not indexed (`/sitemap.xml`) [1 URL]** -> **No action required** (healthy canonicalization, 301 redirect, and XML sitemap behavior).
7. **Sitemaps Report** -> Verify `/sitemap.xml` still shows `Success` with `54` discovered URLs (re-submit only if stale).
