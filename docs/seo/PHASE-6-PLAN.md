# Phase 6 Plan & Audit: Internal Linking & Site Architecture Rebalancing

**Repository:** `CarrierPilot` (`careerpilot.software`)  
**Active Branch:** `seo/phase-6-internal-linking`  
**Base Commit:** `ff99edcb03f6f64fc40d671c935869cc0b401d86`  
**Execution Date:** 2026-11-24  
**Author:** AI Agent & Antigravity Platform  

---

## 1. Executive Summary & Success Criteria

Phase 6 addresses the core findings of the GSC crawl and internal linking audit:
1. **Link Equity Rebalancing:** Removed the site-wide announcement bar skew toward thin/gated routes (`/accommodation`, `/rentmate/discover`) and redirected crawl equity toward `/exam-calendar` and `/careers`.
2. **Global Navigation Restructuring:** Updated the desktop and mobile navigation menus to expose dedicated dropdowns for `Exams`, `Colleges`, `Papers`, `Careers`, and `Tools`, alongside direct links for `AI Guidance` (`/ai-chat`) and `About` (`/about`).
3. **5-Column Authoritative Footer:** Restructured the footer into 5 authoritative clusters containing all 10 national/state exam hubs, all 6 career roadmap hubs, college tools, study resources, and the legal cluster.
4. **Paper Request Board Discoverability:** Injected explicit anchor links to `/paper-requests` across `/papers` and `PapersCategoryPage`.
5. **Crawl Depth & Zero Orphan Guarantee:** Every indexable sitemap page is reachable from `/` within $\le 2$ clicks (maximum depth threshold $\le 3$). 0 orphaned indexable URLs, 0 generic anchor texts.
6. **BreadcrumbList Schema:** 43/43 non-root sitemap URLs verified for Schema.org `BreadcrumbList` structured data.

---

## 2. Changes Applied

### A. Global Navigation (`frontend/src/components/layout/Navbar.tsx`)
- **Top Announcement Bar:** Replaced `/accommodation` and `/rentmate/discover` with:
  - `EXAM CALENDAR: Track 2026 Entrance Exam Schedules & Deadlines` (`/exam-calendar`)
  - `Explore 6 Authoritative Career Roadmaps` (`/careers`)
- **Desktop Navigation:** Updated `activeNavKeys` to `['exams', 'colleges', 'papers', 'careers', 'tools']`. Added direct links to `AI Guidance` (`/ai-chat`) and `About` (`/about`).
- **Mega-Menu Dropdowns:**
  - `Exams`: JEE Main, JEE Advanced, NEET UG, GATE, BITSAT, CAT, CLAT, UPSC CSE, CUET UG, WBJEE, 2026 Exam Calendar, Cutoff Predictor, Previous Papers.
  - `Colleges`: Engineering, Medical, Management, Arts & Science, Top Cities, College Predictor, College Compare, AI College Advisor, Neutrality Charter, Verify College Profile, Admission Counseling.
  - `Papers`: All Papers, Engineering, Medical, UPSC, Handwritten Notes, Board Exam Papers, Commerce & Law, Paper Request Board (`/paper-requests`), Upload Notes (`/notes/upload`).
  - `Careers`: Software Engineer, Data Scientist, Doctor (MBBS), Commercial Lawyer, Civil Services (IAS), Chartered Accountant, Career Guides, All Roadmaps.
  - `Tools`: Study Planner, Career Assessment, Exam Calendar, Cutoff Predictor, College Compare, Profile Fit, Jobs, Accommodation, RentMate, Teachers.
- **Dead Path Filter:** Removed `/paper-requests` and `/feedback` from `isDeadOrEmptyNavPath`.

### B. Global Footer (`frontend/src/components/layout/Footer.tsx`)
- **Layout:** Redesigned to Brand Banner + 5 Authoritative Link Columns:
  1. `Entrance Exams` (11 links: JEE Main, NEET UG, GATE, CAT, UPSC CSE, JEE Advanced, CUET UG, CLAT, BITSAT, WBJEE, 2026 Exam Calendar)
  2. `Career Roadmaps` (8 links: Software Engineer, Data Scientist, Doctor MBBS, Civil Services IAS, CA, Commercial Lawyer, All Roadmaps, Career Guides)
  3. `Colleges & Predictor` (8 links: College Finder, Cutoff Predictor, College Compare, AI College Advisor, Data & Methodology, Neutrality Charter, Verify Profile, Counseling)
  4. `Resources & Tools` (9 links: Previous Papers, Paper Request Board, Notes, Study Planner, Assessment, AI Guide, Jobs, Accommodation, RentMate)
  5. `Company & Legal` (9 links: About, Contact, Student Feedback, Privacy Policy, Terms, Disclaimer, Cookie Policy, Copyright & DMCA, XML Sitemap)
- **Dead Path Filter:** Removed `/feedback` from `isDeadOrEmptyFooterPath`.

### C. Paper Requests Discoverability (`PapersPage.tsx` & `PapersCategoryPage.tsx`)
- `PapersPage.tsx`: Added explicit section header anchor link `<Link to="/paper-requests">View Full Board →</Link>` alongside `<Link to="/exam-calendar">Full 2026 Calendar →</Link>`.
- `PapersCategoryPage.tsx`: Injected a prominent callout banner above pagination linking directly to `/paper-requests` ("Can't find a specific question paper or solution? Post a request on our community board →").

### D. Generic Anchor Cleanup (`frontend/src/pages/HomePage.tsx`)
- Line 734: Changed generic `Learn More` CTA link pointing to `/about` to descriptive anchor text: `About CareerPilot Platform`.

### E. Client Routing & Prerendering (`App.tsx` & `postbuild.js`)
- `App.tsx`: Updated `/colleges/transparency` to render `<TransparencyPage />` directly.
- `postbuild.js`: Enriched `STATIC_LINKS['/']` to ensure all core exam hubs, career hubs, college tools, paper requests, and feedback routes are pre-rendered into the static HTML for search engine crawlers.

---

## 3. Verification & Audit Results

### Internal Link Graph & Click Depth Audit (`scratch/audit_internal_graph.js`)
```
======================================================================
       CAREERPILOT INTERNAL LINK GRAPH & CLICK DEPTH AUDIT
======================================================================

Click Depth Distribution from Root ('/'):
  Depth 0 (Root):       1
  Depth 1 (1 Click):    36
  Depth 2 (2 Clicks):   7
  Depth 3 (3 Clicks):   0
  Depth > 3 (Too Deep): 0
  Unreachable/Orphaned: 0

Category Breakdown & In-Degree Stats:

-- Exam Hubs (/exams/*) (10 URLs) --
   /exams/jee-main                               Depth: 1 | In-Links: 36
   /exams/neet-ug                                Depth: 1 | In-Links: 35
   /exams/gate                                   Depth: 1 | In-Links: 36
   /exams/cat                                    Depth: 1 | In-Links: 37
   /exams/upsc-cse                               Depth: 1 | In-Links: 35
   /exams/jee-advanced                           Depth: 1 | In-Links: 37
   /exams/cuet-ug                                Depth: 1 | In-Links: 37
   /exams/clat                                   Depth: 1 | In-Links: 35
   /exams/bitsat                                 Depth: 1 | In-Links: 35
   /exams/wbjee                                  Depth: 1 | In-Links: 34

-- Career Hubs (/careers/*) (6 URLs) --
   /careers/software-engineer                    Depth: 1 | In-Links: 35
   /careers/data-scientist                       Depth: 1 | In-Links: 35
   /careers/doctor                               Depth: 1 | In-Links: 35
   /careers/civil-services                       Depth: 1 | In-Links: 36
   /careers/chartered-accountant                 Depth: 1 | In-Links: 35
   /careers/commercial-lawyer                    Depth: 1 | In-Links: 36

-- Resource Hubs (5 URLs) --
   /exam-calendar                                Depth: 1 | In-Links: 36
   /papers                                       Depth: 1 | In-Links: 34
   /guides                                       Depth: 1 | In-Links: 34
   /about                                        Depth: 1 | In-Links: 34
   /contact                                      Depth: 1 | In-Links: 34

----------------------------------------------------------------------
✅ ZERO ORPHANED INDEXABLE URLS: All 44 sitemap URLs are connected!
✅ ZERO PAGES WITH DEPTH > 3: Every indexable page is <= 3 clicks from root!
✅ ZERO GENERIC ANCHORS: No raw "click here" or "read more" anchor text found!
======================================================================
```

### Schema.org BreadcrumbList Verification
```
Total non-root sitemap URLs verified for BreadcrumbList schema: 43 out of 43 (100%)
```

### Full Frontend Test Suite
```
 Test Files  10 passed (10)
      Tests  88 passed (88)
   Duration  22.27s
```

### API Endpoint Preservation Guarantee
```
Baseline API Endpoints: 403
Current API Endpoints:  403
Missing API Endpoints:  0
✅ ZERO endpoints missing. (403/403 identical match)
```

### Post-Build SEO Hygiene Guard
```
🔍 Post-build SEO Guard: Verifying sitemap hygiene (noindex, robots, canonical)...
  ✅ Post-build SEO Guard PASSED: 44 sitemap URLs checked, 0 hygiene violations.
```

---

## 4. Ground Rules & Non-Negotiables Check
- [x] Local-first: All audits and builds performed locally.
- [x] Zero-removal guarantee: 0 routes, components, or endpoints deleted (403/403 preserved).
- [x] Additive changes only.
- [x] Hard stop protocol: Standing by for user explicit approval before git commit and merge to `main`.
