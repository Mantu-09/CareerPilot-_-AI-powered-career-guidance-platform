# CareerPilot Manual Action Plan for Mantu (Phase 8)

**Document:** `docs/seo/MANUAL-ACTIONS.md`  
**Target:** Post-Deploy Authority Building & Search Engine Synchronization  
**Status:** Actionable Runbook for Platform Founder (Mantu Kumar)

> [!IMPORTANT]
> The automated coding agent cannot perform these tasks. These actions require account authentication, manual human outreach, and regulatory registrations.

---

## 1. Google Search Console & Bing Webmaster Synchronization (Day 1 Post-Deploy)

### A. Validate Fixes in Google Search Console
Log into [Google Search Console](https://search.google.com/search-console) for property `careerpilot.software`:
1. **Validate "Excluded by 'noindex' tag":**
   - Go to **Indexing** → **Pages**.
   - Click on the reason **Excluded by 'noindex' tag** (previously 15 pages failed).
   - Click the blue **Validate Fix** button. Google will initiate automated recrawling of the resolved URLs.
2. **Validate "Blocked by robots.txt":**
   - Click on the reason **Blocked by robots.txt** (previously 5 pages failed).
   - Click **Validate Fix**.
3. **Purge Stale / Inactive Sitemaps:**
   - Go to **Indexing** → **Sitemaps**.
   - If `/sitemap-colleges.xml` is present: click the three dots → **Remove sitemap**.
   - If `/sitemap-teachers.xml` or `/sitemap-accommodation.xml` are present: click the three dots → **Remove sitemap**.
   - Ensure the primary sitemap `https://careerpilot.software/sitemap.xml` is submitted and reflects status **Success**.
4. **Review 32 Pending GSC Notifications:**
   - Open the Bell icon in the top right. Clear out or acknowledge historical crawler warning notices.

### B. High-Priority URL Inspection & Manual Indexing Requests
Using the **URL Inspection** search bar at the top of GSC, test and request indexing for these **Top 10 Priority URLs** (one by one, do not bulk spam):
1. `https://careerpilot.software/` (Homepage — verified WebSite & Organization schema)
2. `https://careerpilot.software/exams/jee-main` (High-volume organic keyword magnet)
3. `https://careerpilot.software/exams/neet-ug` (High-volume medical entrance hub)
4. `https://careerpilot.software/exams/gate` (High-volume engineering entrance hub)
5. `https://careerpilot.software/careers/software-engineer` (Core career roadmap)
6. `https://careerpilot.software/exam-calendar` (Active entrance examination tracker)
7. `https://careerpilot.software/papers` (Previous year question papers archive)
8. `https://careerpilot.software/colleges/transparency` (Neutrality Charter & data sources)
9. `https://careerpilot.software/about` (Founder bio, LPU connection, and platform architecture)
10. `https://careerpilot.software/privacy-policy` (Resolved legal trust page)

### C. Bing Webmaster Tools Integration
1. Go to [Bing Webmaster Tools](https://www.bing.com/webmasters).
2. Sign in and select **Import from Google Search Console**.
3. Authorize Google account access to automatically sync verified domain ownership, DNS verification, and sitemap URLs into Bing.
4. Verify `https://careerpilot.software/sitemap.xml` is submitted and active in Bing.

---

## 2. Brand Entity Profiles & Social Graph (Week 1–2)

To defeat the "career pilot" aviation query collision and establish knowledge graph entities, create and verify official profiles using the exact brand name **"CareerPilot"**, the canonical URL `https://careerpilot.software`, and `/logo512.png`:

| Platform | Recommended Handle / URL | Action Item |
|---|---|---|
| **LinkedIn Company Page** | `linkedin.com/company/careerpilot-software` | Add logo, founder affiliation (Mantu Kumar), operating address in Punjab, and link to website. |
| **GitHub Organization** | `github.com/careerpilot-software` or `github.com/Mantu-09` | Ensure public repos have READMEs referencing `careerpilot.software`. |
| **Product Hunt** | `producthunt.com/products/careerpilot` | Claim page, upload logos and screenshots from `/press`, schedule a launch date. |
| **Wellfound (AngelList)** | `wellfound.com/company/careerpilot` | Create company profile, tag industry as *EdTech / Artificial Intelligence*. |
| **Crunchbase** | `crunchbase.com/organization/careerpilot` | Register company profile, link founder Mantu Kumar, add headquarters in Phagwara, Punjab. |
| **Peerlist** | `peerlist.io/company/careerpilot` | Launch project showcase highlighting the open college predictor and exam hubs. |
| **F6S & BetaList** | `f6s.com` / `betalist.com` | Submit startup listing for early discovery. |
| **IndieHackers** | `indiehackers.com/product/careerpilot` | Post a build-in-public story: *"How I built a student-first career guidance platform from my LPU hostel room"*. |
| **X (Twitter)** | `x.com/careerpilot_in` | Update bio: *"AI-powered career & college guidance for Indian students. Founded by @Mantu-09 at LPU."* |
| **YouTube Channel** | `youtube.com/@careerpilot-in` | Channel branding for exam walkthroughs and cutoff analysis videos. |

---

## 3. Student Community Outreach (Authentic & Non-Spam)

> [!CAUTION]
> Never buy links, participate in PBNs (Private Blog Networks), or use automated spam bots. Google's SpamBrain algorithm actively de-indexes domains engaged in paid link networks.

Focus on genuine, value-first student contributions:
1. **Reddit (r/Indian_Academia & r/JEENEETards):**
   - Participate in discussions where students ask *"Which is better: NIT Trichy Mech vs VIT CSE?"* or *"How do JoSAA rounds work?"*.
   - Share transparent insights from the [JoSAA Cutoff Analysis Guide](https://careerpilot.software/guides/josaa-round-wise-cutoff-trends) without generic spam links.
2. **Quora Spaces (JEE & NEET Preparation):**
   - Answer technical admission questions detailing the difference between 15% AIQ and 85% State Quota using data from our medical guide.
3. **Lovely Professional University (LPU) & Regional College Clubs:**
   - Present CareerPilot at university coding clubs, Google Developer Groups (GDG) on-campus, and student innovation cells.
   - Seek institutional feature on university newsletters and student community Discord/Telegram channels.
4. **YouTube Creator Collaborations:**
   - Reach out to independent education creators covering JEE Main and NEET UG. Offer free, unbiased data from the [Rank Estimator](https://careerpilot.software/tools/rank-predictor) for their counselling webinars.

---

## 4. Startup Legitimacy & Government Registrations

To transition CareerPilot into an officially recognized educational startup in India:
1. **Startup India (DPIIT Recognition):**
   - Apply on the [Startup India Portal](https://www.startupindia.gov.in/) for Department for Promotion of Industry and Internal Trade (DPIIT) recognition.
   - Benefits: Tax exemptions, access to government procurement, and heightened corporate authority.
2. **Trademark Search & Protection:**
   - Conduct a comprehensive trademark search for "CareerPilot" under **Class 41** (Education, Training, Career Guidance) and **Class 42** (Software as a Service) on the [IP India Trademark Registry](https://ipindiaonline.gov.in/).
   - Given the generic nature of "Career Pilot" (aviation collision), evaluate securing trademark protection for *"CareerPilot"* as a distinct wordmark and device mark.
3. **Udyam Registration (MSME):**
   - Register as a Micro-Enterprise on the [Udyam Registration Portal](https://udyamregistration.gov.in/) as a Sole Proprietorship. Free, instant, and provides government MSME recognition.
4. **GST Registration:**
   - Retain Sole Proprietorship structure with zero GST registration while annual turnover remains below statutory exemption limits (₹20 lakh for services in India). Register GST once digital monetization commences.

---

## 5. Security & Infrastructure Carry-Overs

Carry-over security actions from the initial security audit:
- [ ] **Action A (Git Filter-Repo):** Execute history secret purge on a dedicated fresh clone before any public marketing push (follow `docs/seo/DEPLOY-RUNBOOK.md` Section 0).
- [ ] **Action A2 (SUPABASE_SERVICE_KEY Rotation & RLS Rollout Order):** `college-profile.mjs` previously read `SUPABASE_SERVICE_KEY`. It now uses `SUPABASE_ANON_KEY` exclusively.
  **Applied Operator Actions (Supabase PostgreSQL):**
  - [x] **Run RLS SQL in Supabase (`docs/sql/cf_colleges_anon_readonly.sql`) — _already applied by operator_:** Enabled RLS on `public.cf_colleges` and created SELECT-only policy for `anon`.
  - [x] **Column-Level Grants (`cf_colleges`) — _already applied by operator_:** Applied column-level `GRANT SELECT (id, slug, aishe_code) ON public.cf_colleges TO anon` and revoked write/DDL privileges (`INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER`) from `anon`.
  - [x] **`student_profile_completion` View Revoke — _already applied by operator_:** Revoked `anon` privileges on the `student_profile_completion` view so unauthenticated callers cannot read it via PostgREST.

  **Remaining Rollout Order (Vercel / Key Rotation):**
  1. ~~Run RLS SQL in Supabase~~ *(already applied by operator — see above)*.
  2. **Copy Anon Public Key:** In Supabase Dashboard → **Project Settings** → **API**, copy the `anon` / `public` API key.
  3. **Configure Vercel Environment Variables:** In Vercel Project Settings → **Environment Variables**:
     - Add `SUPABASE_ANON_KEY` = `<anon_public_key>` (Production, Preview, Development).
     - Add `SUPABASE_URL` = `https://auvvadchtgnvgynctfwc.supabase.co`.
     - Remove `SUPABASE_SERVICE_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
  4. **Roll Service Role Key in Supabase:** In Supabase Dashboard → **Project Settings** → **API** → click **Roll Service Role Key** to permanently revoke the old secret.
  5. **Redeploy / Verify Vercel:** Trigger a redeploy on Vercel and verify `/colleges/aarupadai-veedu-medical-college-and-hospital` returns HTTP 200 with header `X-College-Lookup: supabase`, and `/colleges/bogus-slug-xyz-99999` returns HTTP 404 with header `X-College-Lookup: notfound`.
- [ ] **Action C (Two-Factor Authentication):** Enforce 2FA on GitHub, Vercel, Supabase, and Render administrative accounts.
- [ ] **Action D (Google Maps API Key):** Restrict client-side Google Maps API keys by HTTP referrers (`careerpilot.software/*`) in Google Cloud Console.
- [ ] **Action E (Vercel ENV Audit):** Remove `SUPABASE_SERVICE_KEY` from Vercel production env vars. Add `SUPABASE_ANON_KEY`. Confirm `SUPABASE_URL` matches `https://auvvadchtgnvgynctfwc.supabase.co`.

---

## 6. Backend & Post-1-Dec Tasks (Render Resumes)

Render backend is **suspended until 1 December 2026** (free tier). Once resumed:
- [ ] Test `/ai-chat` login flow end-to-end (Supabase auth + Render API)
- [ ] Test `/colleges/predictor` admission prediction API (Render `/api/v1/colleges/predict`)
- [ ] Check embedding sync logs — verify `cf_college_embeddings` updated after any new DB rows
- [ ] Re-run `node backend/check_rls.js` to confirm anon RLS policy survived any Supabase resets
- [ ] Upload official paper PDFs for `/papers/jee-main-2024` once NTA publishes them
- [ ] Run Rich Results Test + mobile Lighthouse audit on live site post-deploy

---

## 7. DNS & Domain Actions

- [ ] Add `www` CNAME DNS record pointing to `careerpilot.software` (or Vercel alias) so `www.careerpilot.software` redirects correctly
- [ ] Verify `careerpilot.software` domain ownership in Google Search Console if not already done

---

## 8. GSC Sitemap Cleanup

After confirming production deploy:
- In GSC → Indexing → Sitemaps: **delete any previously submitted** `sitemap-accommodation.xml`, `sitemap-teachers.xml`, `sitemap-jobs.xml` entries (these now redirect to empty XML files)
- Resubmit `sitemap.xml` to trigger fresh crawl
- Request indexing in batches of ≤ 10 URLs per day for high-priority pages: `/exams/*`, `/papers/*`, `/guides/*`, `/careers/*`
