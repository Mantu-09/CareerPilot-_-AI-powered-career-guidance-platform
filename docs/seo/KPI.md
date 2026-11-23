# CareerPilot Search & Performance KPI Framework (Phase 9)

**Document:** `docs/seo/KPI.md`  
**Date:** 24 November 2026  
**Owner:** Technical SEO Lead & Platform Founder (Mantu Kumar)

---

## 1. Baseline Performance Metrics (Audit Snapshot — 13 Nov 2026)

| Metric | Measured Baseline (13 Nov 2026) | Source / Notes |
| :--- | :---: | :--- |
| **GSC Indexed Pages** | **14 pages** | Google Search Console Pages Report |
| **GSC Not-Indexed Pages** | **37 pages** | 6 categories (15 noindex, 12 discovered, 5 robots, etc.) |
| **Failed GSC Validations** | **4 failed reasons** | Excluded by noindex, blocked by robots, etc. |
| **Total 3-Month Clicks** | **194 clicks** | 96 of 100 recent clicks to Homepage |
| **Total 3-Month Impressions** | **5.44K impressions** | High impression drop-off |
| **Average CTR** | **3.6%** | Low due to aviation query impressions |
| **Average Position** | **8.6** | Predominantly branded queries |
| **Non-Branded Clicks** | **0 clicks** | Zero non-branded organic traffic |
| **Branded Query Share** | **100% of clicks** | "careerpilot", "career pilot", "careerpilot ai" |
| **Referring Domains** | **1 domain** | `linkedin.com` (3 external links) |
| **Mobile Lighthouse Scores** | **98–100 across core pages** | Performance: 98, SEO: 100, A11y: 96, Best Practices: 100 |

---

## 2. Realistic Search Growth Targets (30, 60, 90 Days)

> [!NOTE]
> Search engine indexing and ranking cycles operate on algorithmic cadences outside direct engineering control. These targets represent technical milestones and realistic operational goals, not commercial guarantees.

### A. 30-Day Milestone (Technical Recovery & Indexation Phase)
- **Primary Goal:** 100% of clean canonical public URLs indexed by Google.
- **Indexed Pages:** Expand from 14 to **≥ 45 indexable pages**.
- **Failed Validations:** **0 failed validations** in Google Search Console (all 4 historical failure reasons resolved).
- **Robots.txt Collisions:** **0 public pages** blocked by robots.txt.
- **Accidental Noindex:** **0 sitemap URLs** flagged for `noindex`.
- **Bing Indexation:** Primary sitemap submitted and verified in Bing Webmaster Tools.

### B. 60-Day Milestone (Organic Query Diversification)
- **Primary Goal:** First non-branded organic impressions and keyword discovery.
- **Daily Impressions:** Achieve **≥ 100 non-branded organic impressions per day** across Exam Hubs (`/exams/jee-main`, `/exams/neet-ug`, `/exams/gate`) and Career Roadmaps (`/careers/software-engineer`).
- **Keyword Footprint:** Appear in search results for at least 50 distinct long-tail keywords (e.g., *"jee main syllabus breakdown"*, *"gate exam pattern 100 marks"*, *"how to choose stream after class 10"*).
- **Referring Domains:** Expand from 1 to **≥ 5 legitimate referring domains** (via LinkedIn, GitHub org, Product Hunt, Peerlist).

### C. 90-Day Milestone (Non-Branded Traffic Inflection)
- **Primary Goal:** Non-branded organic clicks surpass branded clicks.
- **Traffic Profile Shift:** **Non-branded organic clicks > branded clicks** (>55% of all organic visits originating from non-brand queries).
- **Organic Monthly Clicks:** Reach **≥ 500 organic clicks per month**.
- **Average Position for Target Hubs:** Rank in the **Top 15 for 10+ high-intent long-tail educational queries**.
- **Referring Domains:** **≥ 10 referring domains** with zero paid links or link schemes.

---

## 3. Google Analytics 4 (GA4) Event Architecture & Conversions

To measure real user engagement (RUM) and track student progression from organic landing pages into active tool usage, the following GA4 custom events are configured:

| Event Name | Trigger Condition | Conversion Goal? | Business Purpose |
|---|---|:---:|---|
| `cta_click` | Student clicks a primary call-to-action button (e.g., "Explore Exam Guide", "View Roadmap") | No | Measures content engagement and intent |
| `college_search` | Student executes a search or filter query in College Finder | No | Tracks discovery tool utilization |
| `paper_download` | Student clicks to view or download a previous year question paper | **YES** | Core platform utility metric |
| `chat_start` | Student sends their first prompt to the AI Career Guide | **YES** | AI engagement metric |
| `signup_start` | Student clicks Register / Create Account from any page | No | Measures conversion funnel entry |
| `signup_complete` | Student completes account registration and verifies profile | **YES** | Primary user acquisition conversion |

### Organic Landing Page Segmentation
In Google Analytics 4 (Property ID: `G-BMRTGJ05V0`):
- Create an **Organic Search Segment** (`sessionSource / medium = google / organic`).
- Group conversion rates by landing page cluster:
  - Cluster A: Exam Hubs (`/exams/*`)
  - Cluster B: Career Roadmaps (`/careers/*`)
  - Cluster C: College Predictor (`/colleges/predictor`)
  - Cluster D: PYQ Papers (`/papers/*`)

---

## 4. Mobile Lighthouse Scorecard (Regression Guard)

All core templates must maintain a mobile Lighthouse score of **≥ 95** on Performance and **100** on SEO:

| Route Audited | Target Performance | Target SEO | Target Accessibility | Target Best Practices |
|---|:---:|:---:|:---:|:---:|
| **Homepage (`/`)** | ≥ 98 | 100 | ≥ 96 | 100 |
| **Exam Hub (`/exams/jee-main`)** | ≥ 98 | 100 | ≥ 96 | 100 |
| **Career Roadmap (`/careers/software-engineer`)** | ≥ 98 | 100 | ≥ 96 | 100 |
| **Exam Calendar (`/exam-calendar`)** | ≥ 98 | 100 | ≥ 96 | 100 |
| **College Predictor (`/colleges/predictor`)** | ≥ 96 | 100 | ≥ 96 | 100 |
| **Papers Listing (`/papers`)** | ≥ 98 | 100 | ≥ 96 | 100 |
| **About Us (`/about`)** | ≥ 98 | 100 | ≥ 96 | 100 |
| **Platform Changelog (`/changelog`)** | ≥ 98 | 100 | ≥ 96 | 100 |

*Baseline Rule: Any regression > 3 points on any core metric blocks deployment.*

---

## 5. Weekly SEO Review Protocol for Mantu

Perform this 15-minute review every Monday morning:
1. **GSC Page Indexing Report:**
   - Check total **Indexed** vs **Not Indexed** count. Verify that Not Indexed count is steadily declining.
   - Confirm **0 validation errors**.
2. **GSC Performance Report:**
   - Filter by **Last 28 Days**.
   - Sort by **Queries** with the highest impressions to identify emerging educational search terms.
   - Filter by **Pages** to verify which Exam Hubs and Career Roadmaps are receiving initial impressions.
3. **Crawl Stats Check:**
   - Navigate to **Settings** → **Crawl stats**.
   - Verify that Googlebot crawl requests are stable and average response time remains **< 300ms** (powered by Vercel edge caching).
4. **Keyword Rank Tracking:**
   - Check if the site appears for non-branded queries in private browsing mode from India.
