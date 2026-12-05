# CareerPilot — Phase 2 GSC Search Performance & CTR Optimization Plan

**Property:** `https://careerpilot.software/`  
**GSC Window:** Last 3 Months (Exported 2026-12-05 via `12-performance-search-3-months/`)  
**Exported Totals:** **223 Clicks** | **20,230 Impressions** | **1.1% Average CTR** | **9.6 Average Position**  

---

## 1. Executive Summary of Actual GSC Search Performance

Analysis of the exported `Queries.csv` (1011 queries) and `Pages.csv` (51 landing pages) revealed that CareerPilot already ranks on Page 1–2 for high-volume Indian student entrance exam and career keywords, but has low CTR on 7 key educational hubs and query-intent mismatch on generic "career pilot" / pilot aviation searches:

1. **GATE Hub (`/exams/gate`)**: **4138 impressions**, **5 clicks**, **0.12% CTR**, avg pos **8.78**. Driven by `gate exam` (2941 imp, 4 clicks, 0.14% CTR, pos 8.5), `gate`, `what is gate exam` (22 imp, 0 clicks, 0% CTR, pos 10.73), `gate exam full form`, `what is gate` (2 imp, 0 clicks, 0% CTR, pos 6.5), and `gate exam details` (53 imp, 0 clicks, 0% CTR, pos 7.15). Previous metadata omitted explicit "What Is GATE", 3-hour (180-min) duration, 65 questions, and M.Tech IIT/NIT admissions.
2. **CAT Hub (`/exams/cat`)**: **2160 impressions**, **2 clicks**, **0.09% CTR**, avg pos **10.15**. Driven by `cat iim` (324 imp, 0 clicks, 0% CTR, pos 8.65), `iim cat` (265 imp, 0 clicks, 0% CTR, pos 9.28), `cat exam` (36 imp, 0 clicks, 0% CTR, pos 20), and `cat exam details` (8 imp, 0 clicks, 0% CTR, pos 23.5). Updated title & description to feature 2-hour CBT format (40-min sectional timers), +3/-1 MCQ & TITA rules, and recent 204-mark (68-Q) cycle context without asserting a single cycle as permanent.
3. **BITSAT Hub (`/exams/bitsat`)**: **841 impressions**, **0 clicks**, **0% CTR**, avg pos **10.55**. Previous title/description lacked "BITS Pilani, Goa & Hyderabad B.E." + "130 Qs / 3 hours".
4. **Software Engineer Career (`/careers/software-engineer`)**: **802 impressions**, **1 clicks**, **0.12% CTR**, avg pos **10.1**. Driven by `software engineer` (505 imp, 1 clicks, 0.2% CTR, pos 7.41). Updated to highlight CS/coding skills, B.Tech/GATE entry paths, roles, and top recruiters.
5. **Chartered Accountant Career (`/careers/chartered-accountant`)**: **645 impressions**, **2 clicks**, **0.31% CTR**, avg pos **11.25**. Updated to front-load ICAI Foundation/Intermediate/Final stages, 2-year articleship rules, and Big 4 corporate finance roles.
6. **Data Scientist Career (`/careers/data-scientist`)**: **638 impressions**, **2 clicks**, **0.31% CTR**, avg pos **13.26**. Driven by `data scientist` (370 imp, 1 clicks, 0.27% CTR, pos 8). Updated to front-load Statistics, Python & ML skills, B.Tech/M.Tech/GATE DA entry paths, and AI roles.
7. **CUET-UG Hub (`/exams/cuet-ug`)**: **603 impressions**, **1 clicks**, **0.17% CTR**, avg pos **16.03**. Updated metadata and visible page body/FAQs to reflect the official NTA CUET-UG 2026 structure (**13 languages, 23 domain subjects, and 1 General Aptitude Test** — correcting the outdated 27-domain / Section IA-IB text) alongside +5/-1 NTA marking and DU/BHU/JNU eligibility.
8. **Homepage Brand Disambiguation (`/`)**: **6296 impressions**, **194 clicks**, **3.08% CTR**, avg pos **5.71**. Branded queries perform well (`careerpilot` (1515 imp, 67 clicks, 4.42% CTR, pos 4.94), `careerpilot ai` (209 imp, 11 clicks, 5.26% CTR, pos 3.5)), whereas ambiguous non-branded queries like `career pilot` (2465 imp, 47 clicks, 1.91% CTR, pos 5.36) create aviation-career mismatch. Adding **"Career Guidance, Exams & Colleges for Students"** clarifies CareerPilot's edtech focus cleanly.

---

## 2. Implemented Metadata & Content Updates (Verified Against Built HTML)

All titles are strictly **<= 60 characters** (preventing `SEOHead.tsx` truncation beyond 60 chars and passing `verify-seo-suite.cjs`) and all meta descriptions are **<= 155 characters**, using **100% factual, non-fabricated exam and career parameters** already documented in CareerPilot's verified hubs.

| Route | GSC Clicks | GSC Imp | GSC CTR | Avg Pos | Updated Built `<title>` | Updated Built `<meta name="description">` |
|---|---:|---:|---:|---:|---|---|
| `/` | 194 | 6296 | 3.08% | 5.71 | `CareerPilot: Career Guidance, Exams & Colleges for Students` (59c) | `AI career guidance for Indian students: compare colleges, explore JEE, NEET, GATE & CAT guides, practice papers, and plan career paths on CareerPilot.` (150c) |
| `/exams/gate` | 5 | 4138 | 0.12% | 8.78 | `GATE Exam Guide: What Is GATE, Pattern & PSUs | CareerPilot` (59c) | `What is GATE exam? Complete details for engineers: 3-hour (180-min) 65-question CBT pattern, 100 marks, M.Tech IIT/NIT admissions, and PSU job scope.` (149c) |
| `/exams/cat` | 2 | 2160 | 0.09% | 10.15 | `IIM CAT Exam: Total Marks, Pattern & Cutoff | CareerPilot` (57c) | `IIM CAT exam guide for MBA admissions: 2-hour CBT (40-min sections), +3/-1 MCQ & TITA rules, recent 204-mark (68-Q) format & IIM criteria.` (138c) |
| `/exams/bitsat` | 0 | 841 | 0% | 10.55 | `BITSAT Exam: Pattern, 130 Qs & BITS Cutoffs | CareerPilot` (57c) | `BITSAT entrance guide for BITS Pilani, Goa & Hyderabad B.E.: 130-question CBT, 3 hours, +3/-1 marking, 12 bonus questions, eligibility & cutoffs.` (145c) |
| `/careers/software-engineer` | 1 | 802 | 0.12% | 10.1 | `Software Engineer Career: Skills, Path & Scope | CareerPilot` (60c) | `Software Engineer roadmap for students: what software engineers do, required CS & coding skills, B.Tech/GATE entry paths, roles & top recruiters.` (145c) |
| `/careers/chartered-accountant` | 2 | 645 | 0.31% | 11.25 | `Chartered Accountant (CA): ICAI Path & Scope | CareerPilot` (58c) | `Chartered Accountant (CA) career roadmap in India: ICAI Foundation, Intermediate & Final stages, 2-year articleship rules, Big 4 & corporate finance roles.` (155c) |
| `/careers/data-scientist` | 2 | 638 | 0.31% | 13.26 | `Data Scientist Career: Skills, Degree & Scope | CareerPilot` (59c) | `Data Scientist career roadmap for students: statistics, Python & ML skills, B.Tech/M.Tech/GATE DA entry paths, AI roles, and top recruiters.` (140c) |
| `/exams/cuet-ug` | 1 | 603 | 0.17% | 16.03 | `CUET-UG Exam: Subjects, Pattern & DU Cutoffs | CareerPilot` (58c) | `CUET-UG guide for DU, BHU & JNU admissions: 13 languages, 23 domain subjects, 1 General Aptitude Test, +5/-1 NTA marking & college eligibility.` (143c) |

### Structural & Code Sync Files Modified
- `frontend/src/seo/metadata/seoConfig.ts` — Added `metaTitle?: string` passthrough on `getExamHubMetadata` and `getCareerHubMetadata`; updated homepage `/` title/description; fixed unknown `/careers/:slug` fallback to canonical `/career-roadmaps` with `robots: 'noindex, follow'`.
- `frontend/src/content/exams/examHubData.ts` — Added `metaTitle?: string`, factual CTR metadata for `gate`, `cat`, `cuet-ug`, `bitsat`, plus factual GATE overview sentence explicitly answering *"What is the GATE exam?"* with 3-hour (180-minute), 65-question, 100-mark IIT/NIT/IISc/PSU scope.
- `frontend/src/content/careers/careerHubData.ts` — Added `metaTitle?: string` and factual CTR metadata for `software-engineer`, `data-scientist`, `chartered-accountant`.
- `frontend/postbuild.js` — Synced all 8 static prerendered HTML routes so Googlebot raw HTML and hydrated React Helmet `SEOHead` match byte-for-byte with **0 split-brain metadata**.

---

## 3. AdSense & Factuality Compliance Guardrails Confirmed

- **Zero fabricated salary/cutoff promises** injected into titles or meta descriptions.
- **Zero ineligible `Event` or `JobPosting` schemas** introduced (`verify-seo-suite.cjs` Check 6: `0` Event, `0` JobPosting across 760 built HTML files).
- **32-page AdSense allow-list unchanged**; all non-allow-listed routes suppress AdSense scripts completely.
- **54-URL `sitemap.xml` unchanged** pending owner deployment & post-AdSense review policy.
