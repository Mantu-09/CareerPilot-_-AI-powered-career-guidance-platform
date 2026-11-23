# Phase 5: Non-Branded Organic Traffic Engine — Execution Plan

**Sprint:** CareerPilot Search Recovery & Brand Authority Sprint  
**Branch:** `main` (fast-forward merged from `seo/phase-5-organic-engine`)  
**Base Commit:** `991e258a13c14403a92fd6c155e41536da2db6ed`  
**Status:** Tranches 1, 2, 3, 4 & 5 Complete (10 Exam Hubs + 6 Career Roadmap Hubs Live & Deployed to Main)

---

## 1. Executive Summary & Objectives

With Phases 1–4 merged into `main` and deployed to production, CareerPilot established complete technical indexing health and brand schema.

**Phase 5 Goal:** Transition CareerPilot from a brand-only search presence into a high-intent, non-branded organic traffic engine. We have captured students actively searching for national entrance exams, eligibility, syllabus patterns, cutoffs, and long-term career roadmaps through deeply authoritative, structured hubs.

---

## 2. Hard Ground Rules & Quality Standards

1. **Zero-Duplicate Guarantee:** No automated "thin templating" with swapped exam or career names. Every hub features $\ge$ 800 words (actual: 1,596–2,602 words) of authentic, structured educational content.
2. **Official Citations & Factual Source Links:** Conducting bodies (NTA, IITs, AIIMS, IIMs, UPSC, Consortium of NLUs, BITS, WBJEEB) and statutory/industry authorities (NASSCOM, IMA, ICAI, BCI, DoPT, 7th CPC) are clearly cited.
3. **Structured Data Compliance:** Every hub emits valid Schema.org `BreadcrumbList`, `Article` (with `datePublished`, `dateModified`), and `FAQPage` markup (with $\ge$ 5 distinct questions).
4. **Tranche-Based Rollout:**
   - **Tranche 1 (Engineering & Medical Flagships):** `/exams/jee-main`, `/exams/neet-ug`. [COMPLETED & DEPLOYED]
   - **Tranche 2 (Postgraduate & Advanced Flagships):** `/exams/gate`, `/exams/cat`, `/exams/upsc-cse`, `/exams/jee-advanced`. [COMPLETED & DEPLOYED]
   - **Tranche 3 (State & Specialized Flagships):** `/exams/cuet-ug`, `/exams/clat`, `/exams/bitsat`, `/exams/wbjee`. [COMPLETED & DEPLOYED]
   - **Tranche 4 (Exam Hubs Interlinking & Programmatic Cross-Navigation):** Bidirectional links between exam hubs, college predictor, exam calendar, and papers directory. [COMPLETED & DEPLOYED]
   - **Tranche 5 (Career Roadmap Hubs):** 6 in-depth career roadmaps (`/careers/software-engineer`, `/careers/data-scientist`, `/careers/doctor`, `/careers/civil-services`, `/careers/chartered-accountant`, `/careers/commercial-lawyer`). [COMPLETED & DEPLOYED]
5. **Zero-Removal & Local-First:** No existing routes, components, or API endpoints altered; 100% local testing and build validation before any remote push.

---

## 3. Architecture & Technical Specification

### A. Routing & UI Layer
- **New Public Routes:**
  - `/exams/:slug` (`ExamHubPage.tsx`)
  - `/careers/:slug` (`CareerHubPage.tsx`)
- **Key Modules per Hub:**
  1. **Header & Badges:** Official conducting authority / industry sector, verified badge, last updated timestamp.
  2. **Core Overview & Landscape:** Detailed narrative, industry size, job outlook, top recruiters / conducting body mandate.
  3. **Step-by-Step Educational Pathway / Eligibility:** Class 10 → 12 → Degree → Specialization breakdown.
  4. **Key Entrance Exams & Cutoffs:** Direct cross-links to `/exams/:slug` and `/colleges/predictor?exam=X`.
  5. **Top Programs & Premier Institutions:** Leading colleges and degree choices.
  6. **Career Progression & Hierarchy:** Entry-level to leadership roles with honest salary benchmarks.
  7. **Salary Benchmarks Table:** Pre-tax CTC ranges with official sources cited (no invented data).
  8. **Skills & Industry Certifications:** Core technical proficiencies and recognized credentials.
  9. **Structured Preparation Roadmap:** Phase-by-phase action plan from foundation to placement.
  10. **Frequently Asked Questions:** Interactive accordion + `FAQPage` JSON-LD schema ($\ge$ 5 Q&As).
  11. **Platform Cross-Navigation:** CTAs to College Predictor, Exam Calendar, Question Papers, and Guides.

### B. Prerender & SEO Pipeline
- **Metadata Configuration:** Cataloged in `frontend/src/seo/metadata/seoConfig.ts`.
- **Prerender Engine:** `frontend/postbuild.js` generates static HTML with complete semantic markup for search crawlers.
- **Sitemap Integration:** Added to `sitemap.xml` with `<lastmod>` timestamps and validated against the Post-build SEO Guard (44 public sitemap URLs, 0 hygiene violations).

---

## 4. Exam Hub Inventory & Audit Summary (Tranches 1–4)

| Route | Target Exam | Word Count | Schema.org Entities | Conducting Authority | Official Portal |
|---|---|---|---|---|---|
| `/exams/jee-main` | JEE Main 2025/2026 | 2,351 words | BreadcrumbList, Article, FAQPage (6 FAQs) | National Testing Agency (NTA) | `jeemain.nta.nic.in` |
| `/exams/neet-ug` | NEET UG 2025/2026 | 2,403 words | BreadcrumbList, Article, FAQPage (6 FAQs) | National Testing Agency (NTA) | `exams.nta.ac.in/NEET` |
| `/exams/gate` | GATE 2025/2026 | 2,331 words | BreadcrumbList, Article, FAQPage (6 FAQs) | IISc & IITs (GATE Committee) | `gate2025.iitr.ac.in` |
| `/exams/cat` | CAT 2025/2026 | 2,321 words | BreadcrumbList, Article, FAQPage (6 FAQs) | Indian Institutes of Management (IIMs) | `iimcat.ac.in` |
| `/exams/upsc-cse` | UPSC Civil Services | 2,559 words | BreadcrumbList, Article, FAQPage (6 FAQs) | Union Public Service Commission | `upsc.gov.in` |
| `/exams/jee-advanced` | JEE Advanced | 2,602 words | BreadcrumbList, Article, FAQPage (6 FAQs) | IIT Joint Admission Board (JAB) | `jeeadv.ac.in` |
| `/exams/cuet-ug` | CUET UG 2025/2026 | 2,311 words | BreadcrumbList, Article, FAQPage (6 FAQs) | National Testing Agency (NTA) | `cuetug.ntaonline.in` |
| `/exams/clat` | CLAT 2025/2026 | 2,206 words | BreadcrumbList, Article, FAQPage (6 FAQs) | Consortium of NLUs | `consortiumofnlus.ac.in` |
| `/exams/bitsat` | BITSAT 2025/2026 | 2,255 words | BreadcrumbList, Article, FAQPage (6 FAQs) | BITS Pilani | `bitsadmission.com` |
| `/exams/wbjee` | WBJEE 2025/2026 | 2,317 words | BreadcrumbList, Article, FAQPage (6 FAQs) | West Bengal Joint Entrance Examinations Board | `wbjeeb.nic.in` |

---

## 5. Career Roadmap Hub Inventory (Tranche 5)

| Route | Target Career | Word Count | Schema.org Entities | Sector | Official Citations |
|---|---|---|---|---|---|
| `/careers/software-engineer` | Software Engineer | 1,596 words | BreadcrumbList, Article, FAQPage (5 FAQs) | Technology | NASSCOM Strategic Review 2024, Stack Overflow Dev Survey, IIT placement reports |
| `/careers/data-scientist` | Data Scientist | 1,689 words | BreadcrumbList, Article, FAQPage (5 FAQs) | Technology / Analytics | NASSCOM AI Adoption 2024, LinkedIn Salary Insights, GATE DA syllabus |
| `/careers/doctor` | Doctor (MBBS) | 1,787 words | BreadcrumbList, Article, FAQPage (5 FAQs) | Healthcare & Medicine | NMC Annual Report 2024, Indian Medical Association (IMA), 7th Central Pay Commission |
| `/careers/civil-services` | Civil Services (IAS/IPS/IFS) | 1,811 words | BreadcrumbList, Article, FAQPage (5 FAQs) | Public Administration | UPSC Annual Report 2023–24, DoPT Gazette notifications, 7th CPC Apex Scale |
| `/careers/chartered-accountant` | Chartered Accountant (CA) | 2,006 words | BreadcrumbList, Article, FAQPage (5 FAQs) | Finance & Accounting | ICAI Member Directory 2024, Companies Act 2013 statutory audit guidelines, Big 4 surveys |
| `/careers/commercial-lawyer` | Commercial Lawyer | 2,062 words | BreadcrumbList, Article, FAQPage (5 FAQs) | Law & Legal Services | Bar Council of India (BCI), Chambers India, Legal500, Bar & Bench salary audits |

---
*Maintained under `main` (commit `55b1ecf`).*
