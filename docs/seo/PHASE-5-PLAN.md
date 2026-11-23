# Phase 5: Non-Branded Organic Traffic Engine — Execution Plan

**Sprint:** CareerPilot Search Recovery & Brand Authority Sprint  
**Branch:** `seo/phase-5-organic-engine`  
**Base Commit:** `991e258a13c14403a92fd6c155e41536da2db6ed` (`main`)  
**Status:** In Progress (Phase 5 Initiation)

---

## 1. Executive Summary & Objectives

With Phases 1–4 merged into `main` and deployed to production, CareerPilot has established:
1. Complete GSC technical indexing recovery (accidental noindex removed, canonical apex unified, sitemap hygiene enforced).
2. Authoritative brand entity foundation (Organization, WebSite schema, valid `logo512.png`, `en-IN` localization).
3. 100% factual metadata and schema integrity across legal, paper, college, and note hubs.

**Phase 5 Goal:** Transition CareerPilot from a brand-only search presence into a high-intent, non-branded organic traffic engine. We will capture students actively searching for national entrance exams, eligibility, syllabus patterns, and cutoffs through deeply authoritative, structured exam hubs.

---

## 2. Hard Ground Rules & Quality Standards

1. **Zero-Duplicate Guarantee:** No automated "thin templating" with swapped exam names. Every exam hub must feature $\ge$ 800 words of authentic, structured educational content.
2. **Official Citations & Factual Source Links:** Conducting bodies (NTA, IITs, AIIMS, IIMs, UPSC) must be clearly cited with their official government `.nic.in` / `.ac.in` portals.
3. **Structured Data Compliance:** Every exam hub must emit valid Schema.org `BreadcrumbList`, `Article` (with `dateModified`), and `FAQPage` markup.
4. **Tranche-Based Rollout:**
   - **Tranche 1 (Engineering & Medical Flagships):** `/exams/jee-main`, `/exams/neet-ug`.
   - **Tranche 2 (Postgraduate & Professional Flagships):** `/exams/gate`, `/exams/cat`, `/exams/upsc-cse`, `/exams/jee-advanced`.
5. **Zero-Removal & Local-First:** No existing routes, components, or API endpoints altered; 100% local testing and build validation before any remote push.

---

## 3. Architecture & Technical Specification

### A. Routing & UI Layer
- **New Public Route:** `/exams/:slug`
- **Component:** `frontend/src/pages/ExamHubPage.tsx`
- **Key Modules per Hub:**
  1. **Header & Official Badge:** Exam name, conducting body, official portal link, last updated timestamp.
  2. **Exam Pattern & Marking Scheme:** Total marks, duration, question count, marking rules (+4 / -1), section-wise breakdown.
  3. **Eligibility & Reservation:** Educational qualifications, minimum percentage, age criteria, attempt limits, reservation norms.
  4. **Syllabus & High-Weightage Chapters:** Subject-by-subject high-yield topics (Physics, Chemistry, Math / Biology).
  5. **Preparation Roadmap:** Month-by-month study milestones (Foundation, Revision, Mock Testing, Test-Day strategy).
  6. **Interactive Platform Hub Cross-Links:**
     - Target exam dates on `/exam-calendar`
     - Admission cutoffs & odds on `/colleges/predictor`
     - Practice directory on `/papers`
  7. **Frequently Asked Questions (Accordion + FAQ Schema).**

### B. Prerender & SEO Pipeline
- **Metadata Configuration:** Cataloged in `frontend/src/seo/metadata/seoConfig.ts`.
- **Prerender Engine:** `frontend/postbuild.js` generates static HTML with complete semantic markup for search crawlers.
- **Sitemap Integration:** Added to `sitemap.xml` with `<lastmod>` timestamps and validated against the Post-build SEO Guard.

---

## 4. Tranche 1 Target Deliverables

| Target Route | Target Exam | Primary Intent Keywords | Conducting Authority |
|---|---|---|---|
| `/exams/jee-main` | JEE Main 2025/2026 | "jee main pattern", "jee main syllabus", "jee main eligibility", "jee main marking scheme" | National Testing Agency (NTA) |
| `/exams/neet-ug` | NEET UG 2025/2026 | "neet exam pattern", "neet syllabus", "neet eligibility criteria", "neet marking scheme" | National Testing Agency (NTA) |

---
*Created upon Phase 5 launch on branch `seo/phase-5-organic-engine`.*
