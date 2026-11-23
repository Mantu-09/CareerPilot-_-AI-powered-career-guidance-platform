# Phase 7: Startup Credibility, Trust Layer & Brand Provenance

**Sprint Target:** Google Search Console Recovery & Brand Authority  
**Author:** Senior Technical SEO & Systems Engineering Lead  
**Branch:** `seo/phase-7-trust-layer`  
**Status:** Verification Passed (95/95 Unit Tests, 49 Sitemap URLs Verified, 0 Hygiene Violations)

---

## 1. Executive Summary & Purpose

Phase 7 establishes the **Startup Credibility, Trust Layer & Brand Provenance** of CareerPilot. While Phases 1–4 resolved Search Console technical errors, Phase 5 created high-intent organic traffic engines (10 Exam Hubs + 6 Career Roadmaps), and Phase 6 rebalanced global site architecture, Phase 7 elevates `careerpilot.software` from reading as a student project to an established, trustworthy, and transparent startup platform.

Per the sprint specification, all additions adhere strictly to the **truthful content guarantee** (no invented team members, awards, or fake testimonials; real metrics dated November 2026).

---

## 2. Key Deliverables & Technical Architecture

### A. RFC 9116 Compliant `security.txt`
- **Location:** `frontend/public/.well-known/security.txt`
- **Fields:**
  - `Contact: mailto:security@careerpilot.software`
  - `Contact: mailto:mantu@careerpilot.software`
  - `Expires: 2027-12-31T23:59:59.000Z`
  - `Preferred-Languages: en, hi`
  - `Canonical: https://careerpilot.software/.well-known/security.txt`
  - `Policy: https://careerpilot.software/terms`
  - `Hiring: https://careerpilot.software/about`
  - `Acknowledgments: https://careerpilot.software/about`
- **Routing:** Direct static edge rewrites configured in both `frontend/vercel.json` and root `vercel.json` (`/.well-known/:path*`).

### B. Founder & Engineering Leadership (`/about`)
- **Location:** `frontend/src/pages/AboutPage.tsx`
- **Founder Profile:**
  - **Founder:** Mantu Kumar (Founder, Solo Engineer & Sole Proprietor)
  - **Education:** B.Tech Computer Science & Engineering, Lovely Professional University (LPU), Punjab.
  - **Photo:** `/images/founder.png` (integrated with fallback handling).
  - **Official Channels:** GitHub (`https://github.com/Mantu-09`), LinkedIn (`https://www.linkedin.com/in/mantu-kumar/`), Email (`mailto:mantu@careerpilot.software`).
- **Story & Motivation:** Built from an LPU hostel room to combat aggressive education marketing, misleading placement claims, and paid paywalls for basic study notes.
- **Platform Architecture ("What's Live Today — November 2026"):**
  - 10 National Exam Intelligence Hubs
  - 6 Authoritative Career Roadmaps
  - Transparent Higher Education Predictor & JoSAA/MCC calibrated models
  - Community Paper Request Board & Verified PYQ Archive
  - AI Career Guide Assistant
  - 71,000+ Institutional Records
- **Dated Platform Metrics:**
  - `10` National & State Exam Hubs
  - `6` Authoritative Career Roadmaps
  - `71,000+` Higher Education Institutions
  - `100%` Free & Non-Sponsored Access

### C. Platform Changelog & Product Updates (`/changelog` & `/roadmap`)
- **Location:** `frontend/src/pages/ChangelogPage.tsx`
- **Route:** `/changelog` (with single-hop 301 alias `/roadmap` -> `/changelog`).
- **Version Timeline:**
  - **v2.4.0 (November 2026):** 10 Exam Hubs, 6 Career Roadmaps, Rebalanced Global Graph, Paper Request Board, Schema Breadcrumbs.
  - **v2.3.0 (October 2026):** Higher Education Neutrality Charter & Bayesian Predictor Calibration.
  - **v2.2.0 (August 2026):** Student Accommodation & Peer Notes Repository.
  - **v2.1.0 (June 2026):** Conversational AI Career Guidance & Interactive Study Planner.
  - **v2.0.0 (May 2026):** React 18 SSR Architecture & National College Directory Migration.
  - **v1.0.0 (January 2025):** Initial Prototype by Mantu Kumar at LPU.
- **Next Quarter Milestones:** Public roadmap highlighting JoSAA 2026 round-by-round simulation engine and State CET predictors (Q1 2027).

### D. Press Kit & Official Brand Assets (`/press`)
- **Location:** `frontend/src/pages/PressPage.tsx`
- **Route:** `/press`
- **Contents:**
  - One-Liner & Official Boilerplate description.
  - Downloadable Hi-Res Assets: Primary Symbol (`/logo512.png`), Google-optimized search icon (`/favicon-48.png`).
  - Hex Color Palette: Primary Indigo (`#4F46E5`), Deep Violet (`#6366F1`), Sky Blue (`#0EA5E9`), Emerald Green (`#10B981`), Slate Dark (`#0F172A`).
  - Journalist & Media Inquiries channel (`press@careerpilot.software`).

### E. In-App Catch-All 404 Recovery (`NotFoundPage.tsx`)
- **Location:** `frontend/src/pages/NotFoundPage.tsx`
- **Route:** Catch-all `<Route path="*" element={<NotFoundPage />} />` in `App.tsx`.
- **Features:** Clean gradient 404 visual styling matching `public/404.html`, `noindex, follow` directive to protect crawl budget, and 4 high-value internal recovery links (`/exam-calendar`, `/colleges/predictor`, `/papers`, `/careers`).

### F. Platform Insights & Editorial Guides Expansion
- **Location:** `frontend/src/content/guides/articles/`
- **Articles Added:**
  1. `josaa-round-wise-cutoff-trends.ts`: "JoSAA Cutoff Trends: Opening vs. Closing Ranks Analysis Across IITs & NITs" (~1,804 words). Author: Mantu Kumar & CareerPilot Research. Covers Round 1 vs Round 6 movements, Home State vs Other State quotas, and CSAB Special Rounds.
  2. `neet-ug-counselling-state-vs-all-india-quota.ts`: "NEET UG Counselling Dynamics: AIQ 15% vs. State Quota 85% Cutoff Realities" (~1,569 words). Author: CareerPilot Medical Admissions Desk. Covers MCC AIQ vs State Quotas, service bonds across states, and forfeiture penalties.
- **Prerender & Sitemap:** Both articles automatically built into static HTML via Vite SSR and indexed in `sitemap.xml`.

### G. Site-Wide Trust Markers & Operational Status
- **Footer Updates:**
  - Added `Platform Changelog` and `Press & Brand Kit` to the "Company & Legal" column.
  - Added live operational badge: `All Systems Operational` with pulsing emerald indicator.
- **Vercel Routing Hygiene:**
  - Purged obsolete redirect `{ "source": "/colleges/transparency", "destination": "/colleges/data-and-methods" }` in both `frontend/vercel.json` and root `vercel.json` to prevent redirect loops.
  - Added rewrite rules for `/.well-known/:path*`, `/changelog`, `/press`, and `/colleges/transparency`.

---

## 3. Verification & Compliance Results

| Check / Test | Result | Command / Source |
|---|---|---|
| **Vitest Test Suite** | **PASS (95/95 passed across 11 test files)** | `npm --prefix frontend test -- --run` |
| **Phase 7 Test Suite** | **PASS (7/7 passed)** | `npm --prefix frontend test -- --run src/__tests__/StartupTrustCredibility.test.tsx` |
| **Frontend Production Build** | **PASS (Exit Code 0)** | `npm --prefix frontend run build` |
| **Post-Build SEO Hygiene** | **PASS (49/49 sitemap URLs verified, 0 violations)** | `node frontend/postbuild.js` |
| **BFS Click Depth Graph** | **PASS (Depth 0: 1, Depth 1: 39, Depth 2: 9, Depth > 2: 0)** | `node scratch/audit_internal_graph.js` |
| **Orphaned Indexable URLs** | **0** | `node scratch/audit_internal_graph.js` |
| **Generic Anchors Found** | **0** | `node scratch/audit_internal_graph.js` |
| **Backend API Endpoints** | **PASS (403/403 endpoints preserved, 0 missing)** | `node scratch/diff_api_exact.js` |
| **Database Integrity** | **PASS (0 row mutations, read-only verified)** | `node scratch/check_db_tables.js` |
