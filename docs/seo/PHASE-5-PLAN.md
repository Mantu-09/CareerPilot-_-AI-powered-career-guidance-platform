# Phase 5: Non-Branded Organic Traffic Engine — Execution Plan

**Sprint:** CareerPilot Search Recovery & Brand Authority Sprint  
**Branch:** `seo/phase-5-organic-engine`  
**Base Commit:** `991e258a13c14403a92fd6c155e41536da2db6ed` (`main`)  
**Status:** Tranches 1, 2, 3 & 4 Complete (10 National & State Exam Hubs Live with Full Cross-Navigation)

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
2. **Official Citations & Factual Source Links:** Conducting bodies (NTA, IITs, AIIMS, IIMs, UPSC, Consortium of NLUs, BITS, WBJEEB) must be clearly cited with their official government `.nic.in` / `.ac.in` portals.
3. **Structured Data Compliance:** Every exam hub must emit valid Schema.org `BreadcrumbList`, `Article` (with `datePublished`, `dateModified`), and `FAQPage` markup (with $\ge$ 5 distinct questions).
4. **Tranche-Based Rollout:**
   - **Tranche 1 (Engineering & Medical Flagships):** `/exams/jee-main`, `/exams/neet-ug`. [COMPLETED]
   - **Tranche 2 (Postgraduate & Advanced Flagships):** `/exams/gate`, `/exams/cat`, `/exams/upsc-cse`, `/exams/jee-advanced`. [COMPLETED & MERGED TO MAIN]
   - **Tranche 3 (State & Specialized Flagships):** `/exams/cuet-ug`, `/exams/clat`, `/exams/bitsat`, `/exams/wbjee`. [COMPLETED & MERGED TO MAIN]
   - **Tranche 4 (Exam Hubs Interlinking & Programmatic Cross-Navigation):** Bidirectional links between exam hubs, college predictor, exam calendar, and papers directory. [COMPLETED]
5. **Zero-Removal & Local-First:** No existing routes, components, or API endpoints altered; 100% local testing and build validation before any remote push.

---

## 3. Architecture & Technical Specification

### A. Routing & UI Layer
- **New Public Route:** `/exams/:slug`
- **Component:** `frontend/src/pages/ExamHubPage.tsx`
- **Key Modules per Hub:**
  1. **Header & Official Badge:** Exam name, conducting body, official portal link, last updated timestamp.
  2. **Exam Pattern & Marking Scheme:** Total marks, duration, question count, marking rules (+4 / -1 or specific scheme), section-wise breakdown.
  3. **Eligibility & Reservation:** Educational qualifications, minimum percentage, age criteria, attempt limits, reservation norms.
  4. **Syllabus & High-Weightage Chapters:** Subject-by-subject high-yield topics (Physics, Chemistry, Math / Biology / Legal / Logic).
  5. **Preparation Roadmap:** Month-by-month study milestones (Foundation, Revision, Mock Testing, Test-Day strategy).
  6. **Interactive Platform Hub Cross-Links:**
     - Target exam dates on `/exam-calendar?category=...`
     - Admission cutoffs & odds on `/colleges/predictor?exam=...`
     - Practice directory on `/papers/...`
  7. **Frequently Asked Questions (Accordion + FAQ Schema).**
  8. **Related Entrance Exams & National Benchmarks (Section 9):** Cross-links related exams and provides a 10-hub quick switcher.

### B. Prerender & SEO Pipeline
- **Metadata Configuration:** Cataloged in `frontend/src/seo/metadata/seoConfig.ts`.
- **Prerender Engine:** `frontend/postbuild.js` generates static HTML with complete semantic markup for search crawlers.
- **Sitemap Integration:** Added to `sitemap.xml` with `<lastmod>` timestamps and validated against the Post-build SEO Guard.

---

## 4. Exam Hub Inventory & Audit Summary (Tranches 1–4)

| Route | Target Exam | Word Count | Schema.org Entities | Conducting Authority | Official Portal |
|---|---|---|---|---|---|
| `/exams/jee-main` | JEE Main 2025/2026 | 2,310 words | BreadcrumbList, Article, FAQPage (6 FAQs) | National Testing Agency (NTA) | `jeemain.nta.nic.in` |
| `/exams/neet-ug` | NEET UG 2025/2026 | 2,354 words | BreadcrumbList, Article, FAQPage (6 FAQs) | National Testing Agency (NTA) | `exams.nta.ac.in/NEET` |
| `/exams/gate` | GATE 2025/2026 | 2,292 words | BreadcrumbList, Article, FAQPage (6 FAQs) | IISc & IITs (GATE Committee) | `gate2025.iitr.ac.in` |
| `/exams/cat` | CAT 2025/2026 | 2,274 words | BreadcrumbList, Article, FAQPage (6 FAQs) | Indian Institutes of Management (IIMs) | `iimcat.ac.in` |
| `/exams/upsc-cse` | UPSC Civil Services | 2,532 words | BreadcrumbList, Article, FAQPage (6 FAQs) | Union Public Service Commission | `upsc.gov.in` |
| `/exams/jee-advanced` | JEE Advanced | 2,563 words | BreadcrumbList, Article, FAQPage (6 FAQs) | IIT Joint Admission Board (JAB) | `jeeadv.ac.in` |
| `/exams/cuet-ug` | CUET UG 2025/2026 | 2,311 words | BreadcrumbList, Article, FAQPage (6 FAQs) | National Testing Agency (NTA) | `cuetug.ntaonline.in` |
| `/exams/clat` | CLAT 2025/2026 | 2,180 words | BreadcrumbList, Article, FAQPage (6 FAQs) | Consortium of NLUs | `consortiumofnlus.ac.in` |
| `/exams/bitsat` | BITSAT 2025/2026 | 2,255 words | BreadcrumbList, Article, FAQPage (6 FAQs) | BITS Pilani | `bitsadmission.com` |
| `/exams/wbjee` | WBJEE 2025/2026 | 2,317 words | BreadcrumbList, Article, FAQPage (6 FAQs) | West Bengal Joint Entrance Examinations Board | `wbjeeb.nic.in` |

---
*Maintained under `seo/phase-5-organic-engine`.*

---
*Maintained under `seo/phase-5-organic-engine`.*
