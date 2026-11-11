# College Finder — Data Sources

**Version:** 2.0  **Updated:** 2026-11-05  **Phase:** 0 Stabilise

> [!NOTE]
> This document supersedes the earlier stub `DATA_SOURCES.md`.  
> Raw data files are in `.gitignore` (`data/`). Obtain them separately per instructions below.

---

## Normative Archived Source Facts

> [!IMPORTANT]
> The facts below cite the locally archived HTML/JSON snapshots and statutory tables ingested into PostgreSQL (updated during C5d/C6 reconciliation).

### JoSAA OR-CR
- **Status:** **5 YEARS INGESTED (2022–2026 Dev Only)**
  - Polite fetching authorized by user for development only from `josaa.admissions.nic.in` (single connection, >= 3.5s request interval, raw HTML archived with SHA-256).
  - Source endpoints & archived snapshot row counts:
    - 2026: `https://josaa.admissions.nic.in/applicant/SeatAllotmentResult/CurrentORCR.aspx` (5 archived rounds; dropdown `<select name="ctl00$ContentPlaceHolder1$ddlroundno">` in archived HTML lists Rounds 1–5)
    - 2022–2025: `https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx`
      - 2025: 6 archived rounds (`ddlroundno` 1–6 in archived snapshot dropdown)
      - 2024: 5 archived rounds (`ddlroundno` 1–5 in archived snapshot dropdown)
      - 2023: 6 archived rounds (`ddlroundno` 1–6 in archived snapshot dropdown)
      - 2022: 6 archived rounds (`ddlroundno` 1–6 in archived snapshot dropdown)
  - Total cutoffs in database: 309,828 rows (308,464 JoSAA across 125 approved institutions + 1,270 MCC NEET-UG allotment-derived + 94 State/Law/CUET sample rows); 100% `verified_status = 'unverified'`.
  - `terms_checked_at`: `null` (unverified terms of service)
  - `robots_allowed`: `unknown` (pending user terms check)
  - Default gating: `CF_JOSAA_FETCH_ENABLED=false` (manual file placement or explicit opt-in only)
- **Official Definition of Rank Basis (Footnote from JoSAA Official Portal):**
  > "Opening/Closing Ranks for Open Seats represent CRL. Opening/Closing Ranks for EWS, OBC-NCL, SC and ST Seats represent respective Category Ranks. Opening/Closing Ranks for PwD Seats represent PwD Ranks within Respective Categories."
- **Derived Rank Basis Mapping:**
  - `OPEN` ➔ `common_rank` (evaluated strictly against candidate CRL)
  - `EWS`, `OBC-NCL`, `SC`, `ST` ➔ `category_rank` (evaluated strictly against candidate Category Rank)
  - `OPEN (PwD)`, `EWS (PwD)`, `OBC-NCL (PwD)`, `SC (PwD)`, `ST (PwD)` ➔ `NULL` (`unknown` / unstated standard rank basis; excluded from standard rank predictor)
  - Any unstated seat type ➔ `NULL` (`unknown`)
- **Scope:** IITs (JEE Advanced), NITs, IIITs, GFTIs (JEE Main) — 125 unique institutions linked in AISHE (128 crosswalk rows)
- **Format:** Opening Rank / Closing Rank per institute × branch × category × quota × gender pool × round
- **Availability:** Archived HTML snapshots saved locally from `josaa.admissions.nic.in` inspect the `<select name="ctl00$ContentPlaceHolder1$ddlroundno">` dropdown: archived 2026 and 2024 snapshot dropdowns contain options `1` to `5` (no Round 6 option present in the archived dropdowns); archived 2022, 2023, and 2025 snapshot dropdowns contain options `1` to `6`. (Evidence cited from archived snapshot HTML dropdowns only, not externally verified against live JoSAA notices.)
- **Staging Target:** `docs/college-finder/imports/josaa/raw/<year>/josaa_<year>_round_<round>.html`

### Phase 10: Law (CLAT & AILET)
- **CLAT (Consortium of National Law Universities):**
  - **Portal:** `consortiumofnlus.ac.in`
  - **Scope:** 24+ National Law Universities (NLUs) nationwide.
  - **Metric:** All India Rank (AIR), round-wise closing ranks.
  - **Categories:** Sourced from Consortium of NLUs CAP Information Brochure (General, OBC-NCL, SC, ST, EWS, Women Horizontal, State Domicile Quotas).
  - **Cutoff Method:** `official`.
  - **Staging Target:** `docs/college-finder/imports/law/raw/<year>/clat_<year>_r<round>.json`
- **AILET (National Law University Delhi):**
  - **Portal:** `nationallawuniversitydelhi.in`
  - **Scope:** National Law University Delhi (autonomous under Delhi Act No. 1 of 2008).
  - **Metric:** All India Rank (AIR).
  - **Categories:** Table 1 of Admission Announcement (General, OBC-NCL, SC, ST, EWS, PwD, 50% Delhi Domicile).
  - **Cutoff Method:** `official`.
  - **Staging Target:** `docs/college-finder/imports/law/raw/<year>/ailet_<year>_r<round>.json`
- **Bar Council of India (BCI) Recognition:**
  - **Authority:** Bar Council of India, statutory body constituted under Advocates Act, 1961.
  - **Table:** `cf_accreditations` with `body = 'BCI'`, `framework = 'statutory'`, `status = 'accredited'`.

### Phase 10: Management (CAT / XAT / Top B-Schools)
- **Non-Probabilistic Assessment Policy:**
  - **Fact:** Top B-Schools (IIM Ahmedabad, IIM Bangalore, IIM Calcutta, XLRI, etc.) do not admit students purely based on rank. Admissions rely on composite scores combining CAT/XAT score, Class 10/12/Graduation marks, work experience duration, academic diversity (non-engineers), gender diversity, and Written Ability Test / Personal Interview (WAT/PI).
  - **Policy:** Never output a pseudo-scientific admission probability or rank prediction for Management.
  - **Data Ingested:** Minimum shortlisting cutoffs (overall and sectional VARC/DILR/QA), audited class profiles (work-ex median/IQR, gender and academic diversity percentages, batch size), NIRF median placement salaries, and AICTE approved intakes.
  - **Storage:** `cf_management_profiles` with `threshold_notice = 'shortlisting threshold, not an admission guarantee'`.

### Phase 10: Central Universities (CUET UG & DU CSAS)
- **Portal:** University of Delhi Common Seat Allocation System (`admission.uod.ac.in`).
- **Metric:** CUET Normalized Score (out of 800 for 4-subject combination).
- **Mandatory Attributable Rule:** DU CSAS publishes candidate allotment lists, not official closing rank tables. Last-allotted scores are derived and **MUST** carry `cutoff_method = 'derived_from_allotment'`.
- **Staging Target:** `docs/college-finder/imports/cuet/raw/<year>/du_csas_<year>_r<round>.json`

### Phase 11: Actionability and Verified Voices
- **Official Links & Admissions Helplines:**
  - **Fact & Policy:** Only official websites, admissions portals, helpline numbers, and emails explicitly published on the college's verified official domain (`.ac.in`, `.edu.in`, `.gov.in`, `.nic.in`) are admitted into `cf_official_links`.
  - **Weekly Link-Check Job:** Audited weekly via `cfLinkCheckerService` for HTTP status codes, TLS/SSL certificate validity, redirect hop chains, and domain consistency against AISHE and AICTE records. Links failing checks or flagged as suspicious are marked `verification_status = 'outdated'` or `'failed'` and flagged with a user warning *"Link may be outdated"*.
- **Authoritative Counselling Hubs:**
  - **Supported Hubs:** JoSAA, NEET, MHT-CET, KCET, TNEA, WBJEE, UPTAC, CLAT, DU CSAS.
  - **Verified Document Checklist Clauses:**
    - OBC-NCL: Certificate issued on or after April 1 of the admission academic year (DoPT O.M. No. 36033/1/2013-Estt.(Res)).
    - PwD: Unique Disability ID (UDID) or mandatory physical reporting at designated medical board centres for disability verification.
    - EWS: Income and Asset Certificate issued by Tehsildar or designated competent authority for current financial year.
    - Domicile: State-specific domicile certificate issued by Tahsildar / Executive Magistrate.
- **Physical Campus & Infrastructure Facilities:**
  - **Fact:** No universal single public repository exists for Indian campus facilities.
  - **Method Attribution Rule:** Every row in `cf_campus_infrastructure` **MUST** explicitly state `collection_method` (`institute_submitted`, `aicte_mandatory_disclosure`, or `student_reported`), verification state (`unverified`, `verified`, `flagged`), and verification date.
  - **Invariant:** The frontend is strictly forbidden from displaying any campus data field without rendering its collection method badge.
- **MentorConnect Integration & Zero-Leakage Privacy:**
  - **Architecture:** Feature-flagged under `CF_MENTORCONNECT_ENABLED`. Read-only integration querying the active mentor directory filtered by college.
  - **Zero Contact Leakage Invariant:** The projection whitelist strictly suppresses `email`, `phone`, `password`, `socialLinks`, and `address`. Student contact is exclusively routed through `/mentors/:id` platform messaging.
- **Student Insights & Minimum-Count Suppression ($k \ge 5$):**
  - **Structure:** 5-dimension surveys (hostel quality, faculty support, placement reality, campus safety, cost surprises: 1–5 stars + optional moderated qualitative comments).
  - **Minimum-Count Suppression Threshold:** Aggregate score metrics and individual review comments are **strictly suppressed** if fewer than 5 student responses exist ($k < 5$). The UI displays a progress badge showing responses needed to reach aggregate quorum.
  - **DPDP Compliance & Moderation:** Reviews are attributed as *"Anonymous Student"* unless explicit consent is provided. Moderation state machine (`pending`, `approved`, `rejected`) and 3-flag automatic quarantine prevent abusive or unverified claims.
- **Application Deadlines:**
  - **Scope:** Reserved strictly for independent institutes running their own autonomous entrance examinations (e.g. BITSAT for BITS Pilani, VITEEE for VIT, MET for Manipal, SLAT for Symbiosis). Each deadline includes verified source URL and last-checked date.

### Phase 12: Agent v2, Multilingual, and Voice
- **Tele-MANAS Official Mental Health Emergency Helplines:**
  - **Authority:** Ministry of Health and Family Welfare (MoHFW), Government of India, implemented via National Institute of Mental Health and Neurosciences (NIMHANS).
  - **Verified Primary Numbers:**
    - **14416**: Official 24/7 National Shortcode (toll-free across all Indian telecom providers).
    - **1800-891-4416**: Official National Toll-Free Number.
  - **Verified Complementary Helpline:**
    - **9152987821**: TISS iCall Psychosocial Helpline (Tata Institute of Social Sciences, Monday–Saturday 10 AM to 8 PM).
  - **Grounding & Safety Rules:**
    - Triggers automatically upon detection of stress, hopelessness, or self-harm keywords across 8 supported languages (English, Hindi, Punjabi, Tamil, Telugu, Bengali, Marathi, Kannada).
    - These verified helpline numbers (`14416`, `1800-891-4416`, `9152987821`) are explicitly whitelisted in the claim validator's baseline numeric invariant so they are never flagged or stripped as ungrounded numbers.
- **Multilingual Support & Dictionaries:**
  - **Supported Regional Languages:** Hindi (`hi`), Punjabi (`pa`), Tamil (`ta`), Telugu (`te`), Bengali (`bn`), Marathi (`mr`), Kannada (`kn`), plus English (`en`).
  - **Beta Classification:** All regional language interfaces are labelled with a visible `'Beta'` pill in the UI.
  - **Naming Invariant:** Institutional names (e.g. "IIT Bombay", "BITS Pilani"), exam acronyms (JEE Main, NEET UG, CLAT, etc.), and official seat categories (`OPEN`, `OBC-NCL`, etc.) remain in canonical English to prevent misleading phonetic transliterations or misidentifications.
  - **Numerical Notation:** Currency amounts and ranks use standard Indian notation (e.g. ₹12.5 Lakh, ₹1.2 Crore).
- **Exam Scorecard Processing (Memory-Only & PII Redacted):**
  - **Supported Scorecards:** Official National Testing Agency (NTA) JEE Main scorecards and NEET UG scorecards.
  - **Ephemeral Processing Invariant:** Uploaded document buffers are processed entirely in memory by `cfScorecardService` and immediately purged after parsing. Uploaded files are never written to disk or object storage unless explicit user consent is recorded.
  - **PII Scrubbing Policy:** Candidate Names, Application Numbers, Roll Numbers, and Parents' Names are strictly scrubbed (`[REDACTED_NAME]`, `[REDACTED_APP_NO]`) from all server logs, tool traces, and audit events.
- **Tool Grounding Fact Invariant:**
  - **Fact Registry:** All numerical outputs (ranks, cutoffs, tuition fees, median placement salaries, accreditation validity years, intake counts) must originate from a tool invocation (`cfAgentV2Tools.ts`).
  - **Audit & Neutralization:** Any ungrounded number detected in narrative text that does not exist in the turn's `FactRegistryBuilder` is stripped and rewritten into a neutral disclaimer: *"I do not have verified government database records for this specific numerical figure."*

#### Institute Matcher Methods & Crosswalk Integrity (Phase 2 Task 5)

JoSAA raw institute names are resolved to AISHE records using `resolveJosaaInstitute()` in `josaaInstituteResolver.ts`. Resolved links are stored in `cf_institute_codes` (`scheme = 'JOSAA'`). At runtime, the resolver is strictly **read-only** on `cf_institute_codes` — new crosswalk links can only be written via reviewed and approved migration scripts.

The 128 active JoSAA crosswalk rows map to 125 unique AISHE colleges using 6 distinct matching methods (after C7 removed the false Odisha -> ICT Mumbai `exact_name` link and added the NIFTEM Thanjavur 2022 `alias`):

| Match Method | Definition | Implementation Location | Crosswalk Row Count |
|---|---|---|---|
| `exact_name` | Direct equality between normalized JoSAA institute name (or base name stripped of city/district tokens) and normalized AISHE catalog name. | `josaaInstituteResolver.ts` (lines 314–340) | 79 |
| `campus_keyword` | Deterministic campus and alias keyword matching for IITs, NITs, and IIITs against canonical AISHE college records. | `josaaInstituteResolver.ts` (lines 188–283) | 25 |
| `manual_approval` | Manually reviewed and user-approved mappings, verified against live SQL state before insertion into `cf_institute_codes`. | `insertUserApprovedLinks.ts` | 16 |
| `trgm_similarity` | PostgreSQL `pg_trgm` trigram similarity match with score $\ge 0.88$, safe runner-up margin $> 0.03$, and generic-name filter guard. | `josaaInstituteResolver.ts` (lines 368–404) | 5 |
| `city_token` | Location-based disambiguation using city or district tokens when a base name matches multiple records (e.g. SPAs). | `josaaInstituteResolver.ts` (lines 342–366) | 2 |
| `alias` | Reviewed historical source-string alias (e.g. `NIFTEM - Thanjavur` 2022 snapshot string). | `cf_institute_codes` (`alias`) | 1 |
| **Total** | | | **128** |

##### Token Discrepancy Audit for `campus_keyword` & `trgm_similarity`
A comprehensive SQL audit of all 30 rows matched via `campus_keyword` (25) or `trgm_similarity` (5) identified exactly 10 rows where a non-stopword token in the JoSAA name did not appear verbatim in the AISHE `college_name`, `state`, or `district`. In all 10 cases, the difference is an acronym, transliteration, sub-locality, or source typo rather than a geographic mismatch:

| # | Match Method | JoSAA Source Name | Linked AISHE College (District, State) | Missing Token(s) | Explanation & Verification |
|---|---|---|---|---|---|
| 1 | `campus_keyword` | Indian Institute of Technology Bhubaneswar | Indian Institute of Technology, Bhubaneshwar (Khordha, Odisha) | `bhubaneswar` | Transliteration variation: JoSAA uses `Bhubaneswar`; AISHE record uses `Bhubaneshwar`. Located in Khordha district, Odisha. Valid match. |
| 2 | `campus_keyword` | Indian Institute of Information Technology(IIIT) Kilohrad, Sonepat, Haryana | Indian Institute of Information Technology, Sonipat (Sonipat, Haryana) | `kilohrad, sonepat` | Sub-locality & spelling: `Kilohrad` is the specific village campus; `Sonepat` vs `Sonipat` transliteration. Valid match. |
| 3 | `campus_keyword` | Indian Institute of Information Technology(IIIT), Vadodara, Gujrat | Indian Institute of Information Technology, Vadodara (Vadodara, Gujarat) | `gujrat` | JoSAA typo: JoSAA portal spelled `Gujrat`; AISHE state is `Gujarat`. Valid match. |
| 4 | `campus_keyword` | Indian Institute of Information Technology, Vadodara International Campus Diu (IIITVICD) | INDIAN INSTITUTE OF INFORMATION TECHNOLOGY VADODARA INTERNATIONAL CAMPUS DIU (Diu, Dadra and Nagar Haveli and Daman and Diu) | `iiitvicd` | Acronym: `IIITVICD` is the official institutional acronym in JoSAA seat matrix. Valid match. |
| 5 | `campus_keyword` | Malaviya National Institute of Technology Jaipur | Malviya National Institute of Technology, Jaipur (Jaipur, Rajasthan) | `malaviya` | Transliteration: JoSAA uses `Malaviya`; AISHE catalog uses `Malviya`. Located in Jaipur. Valid match. |
| 6 | `campus_keyword` | National Institute of Technology Karnataka, Surathkal | National Institute of Technology, Karnataka (Dakshina Kannada, Karnataka) | `surathkal` | Sub-locality: Surathkal is the coastal neighbourhood/postal town in Dakshina Kannada district where NITK is sited. Valid match. |
| 7 | `campus_keyword` | Pt. Dwarka Prasad Mishra Indian Institute of Information Technology, Design & Manufacture Jabalpur | Pandhi Dwarka Prasad Mishra Indian Institute of Information Technology & Manufacturing , Jabalpur (Jabalpur, Madhya Pradesh) | `design, manufacture` | Lexical variant: JoSAA has `Design & Manufacture`; AISHE has `& Manufacturing`. Both in Jabalpur, MP. Valid match. |
| 8 | `trgm_similarity` | Gurukula Kangri Vishwavidyalaya, Haridwar | Gurukul Kangri Vishwavidyalaya, Haridwar (Haridwar, Uttarakhand) | `gurukula` | Transliteration: JoSAA uses `Gurukula`; AISHE uses `Gurukul`. Located in Haridwar, Uttarakhand. Valid match. |
| 9 | `trgm_similarity` | Indian Institute of Handloom Technology(IIHT), Varanasi | INDIAN INSTITUTE OF HANDLOOM TECHNOLOGY, VARANASI (Varanasi, Uttar Pradesh) | `iiht` | Acronym: `IIHT` is the acronym in JoSAA name. Valid match. |
| 10 | `trgm_similarity` | International Institute of Information Technology, Bhubaneswar | INTERNATIONAL INSTITUTE OF INFORMATION TECHNOLOGY BHUBANESHWAR (Khordha, Odisha) | `bhubaneswar` | Transliteration variation: `Bhubaneswar` vs `Bhubaneshwar` in Khordha district. Valid match. |

##### Known JoSAA Coverage Gaps (14 Unresolved Raw Names / 7,597 Excluded Rows)
Across all 28 JoSAA HTML snapshots (`316,061` parsed rows), `308,464` rows map to 125 AISHE-verified institutions while **7,597 rows across 14 unresolved raw institute names (13 distinct institutions)** remain intentionally quarantined/excluded to prevent off-campus or cross-state contamination:

| Raw JoSAA Institute Name | Cycles | Skipped Rows | Gap Policy & Status |
|---|---|---:|---|
| Birla Institute of Technology, Patna Off-Campus | 2023–2026 | 1,548 | Separate off-campus (no Bihar AISHE row; never link to BIT Mesra `U-0202`) |
| School of Engineering, Tezpur University, Napaam, Tezpur | 2022–2026 | 1,142 | Exact AISHE match (`U-0056`); awaiting reviewer sign-off |
| Birla Institute of Technology, Deoghar Off-Campus | 2023–2026 | 1,077 | Separate off-campus (no Deoghar AISHE row; never link to BIT Mesra `U-0202`) |
| School of Studies of Engineering and Technology, Guru Ghasidas Vishwavidyalaya, Bilaspur | 2024–2026 | 842 | Exact AISHE match (`U-0085`); awaiting reviewer sign-off |
| Institute of Engineering and Technology, Dr. H. S. Gour University. Sagar (A Central University) | 2023–2026 | 666 | Exact AISHE match (`U-0271`); awaiting reviewer sign-off |
| International Institute of Information Technology, Naya Raipur | 2022–2026 | 611 | Exact AISHE match (`U-0970`); awaiting reviewer sign-off |
| Institute of Technology, Guru Ghasidas Vishwavidyalaya (A Central University), Bilaspur, (C.G.) | 2022–2023 | 461 | Exact AISHE match (`U-0085`); awaiting reviewer sign-off |
| J.K. Institute of Applied Physics & Technology, Department of Electronics & Communication, University of Allahabad- Allahabad | 2022–2026 | 369 | Exact AISHE match (`U-0548`); awaiting reviewer sign-off |
| CU Jharkhand | 2024–2026 | 332 | Exact AISHE match (`U-0204`); awaiting reviewer sign-off |
| Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus, Bhubaneswar | 2022–2026 | 311 | Purged & excluded (previously mislinked to ICT Mumbai `U-0308`; no Odisha AISHE row) |
| Shri G. S. Institute of Technology and Science Indore | 2025–2026 | 99 | Exact AISHE match (`C-36143`); awaiting reviewer sign-off |
| National Institute of Electronics and Information Technology, Patna (Bihar) | 2025–2026 | 79 | No Bihar NIELIT row in AISHE catalog; stays unresolved |
| National Institute of Electronics and Information Technology, Calicut | 2026 | 30 | No Kerala NIELIT row in AISHE catalog; stays unresolved |
| National Institute of Electronics and Information Technology, Kohima | 2026 | 30 | No Nagaland NIELIT row in AISHE catalog; stays unresolved |
| **Total Excluded / Quarantined** | **2022–2026** | **7,597** | **Zero silent off-campus contamination (`308,464 + 7,597 = 316,061`)** |

### MCC (Medical Counselling)
- **Status:** **2026 ROUND 1 PILOT LOADED (Dev Database Only)**
  - Polite fetching authorized by user for development only from `mcc.nic.in` / `cdnbbsr.s3waas.gov.in` (single connection, ≥ 3.5s interval, raw PDF archived with SHA-256).
  - Source file: `https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf` (Revised Provisional Result II dated 24.08.2026 — official active reporting list).
  - Staging path: `docs/college-finder/imports/mcc/raw/2026/round_1.pdf`
  - Byte size: 4,593,013 bytes (4.38 MB)
  - SHA-256: `7ee258fa88fe41c25604ff673056d12c82b43bb8ce533d1e76f8f10fa036b7bb`
  - Total candidate allotments: 29,946 rows (SNo 1 to 29,946 across 1,272 pages).
  - Terms status: `terms_checked_at = null`, `robots_allowed = unknown`.
  - Default gating: `CF_MCC_FETCH_ENABLED=false` (manual placement or explicit opt-in only).
- **Core Principle & Derivation Methodology:**
  - MCC publishes candidate seat allotment lists (PDFs), **not** opening/closing rank tables.
  - Opening ranks ($\min$) and closing ranks ($\max$) are derived mathematically per `(year, round, institute, course, quota, category)`.
  - Stored in `cf_cutoffs` with:
    - `method = 'derived_from_allotment'`
    - `cutoff_method = 'derived_from_allotment'`
    - `confidence = 1.0`
    - `verified_status = 'unverified'`
  - User-facing UI copy: *"Estimated from MCC candidate seat allotment data (not an official published cutoff table)."*
  - Derivation methodology reference: `docs/college-finder/MCC-METHOD.md`.
- **Rank Column Heading and Rank Basis:**
  - Quoted column heading: `"Rank"`.
  - Rank kind: `'NEET-UG'` (All India Rank issued by NTA).
  - Rank basis: `'common_rank'`. In MCC NEET counselling, all categories (Open, OBC, SC, ST, EWS) compete strictly on All India Overall Rank (AIR), not on separate category ranks.
- **Dev Pilot Ingestion Results (2026 Round 1):**
  - Unique MCC institutes: 606
  - Resolved institutes (auto-linked, score ≥ 0.88): 214 colleges
  - Quarantined / candidate queue: 392 institutes (0 runtime writes to `cf_institute_codes`)
  - Loaded cutoffs in dev: **1,270 rows** (accounting for 10,516 allotted seats)
  - Quarantined allotments: 2,098 groups (19,430 candidate allotments)
  - Spot checks verified via live SQL: AIIMS New Delhi (MBBS), Maulana Azad (MBBS), VMMC & Safdarjung (MBBS), JIPMER Puducherry (MBBS), Lady Hardinge (MBBS).

### NTA NEET Marks-to-Rank Policy & Converter Decision (Phase 4 Task 8)
- **Status:** **EXPLICITLY OMITTED FROM AUTOMATED CONVERSION**
- **Primary Finding:** The National Testing Agency (NTA) does **NOT** publish an official marks-to-rank conversion table or formula.
- **Underlying Structural Reasons:**
  1. Ranks are determined by raw score percentiles and multi-tiered tie-breaking rules (Biology percentile/marks > Chemistry percentile/marks > Physics percentile/marks > candidate age / application submission order).
  2. Severe year-over-year score drift and mark inflation make historical marks-to-rank mappings dangerously misleading. For example, in NEET UG 2024, 67 candidates attained a perfect score of 720/720 (sharing AIR 1), whereas in NEET UG 2023, only 2 candidates scored 720/720. A student scoring 650 in 2023 secured AIR ~7,000, while the identical 650 score in 2024 fell to AIR ~30,000.
  3. Translating marks to ranks via heuristic interpolation would violate the College Finder Provenance and Accuracy rules by fabricating ranks that do not exist on candidate scorecards.
- **Architectural Policy:**
  - Candidates must input their official **All India Rank (AIR / CRL)** directly as printed on their NTA NEET scorecard.
  - No speculative marks-to-rank conversion is performed in the backend or frontend.

### NIRF DCS Placements & Intake (Phase 8 Part A)
- **Status:** **INGESTED (150 rows across 50 sample institutions, graduating batches 2024, 2023, 2022)**
- **Scope & Levels:** Programme level (`scope = 'programme'`), academic levels `UG4` (4-year UG), `UG5` (5-year UG), `PG2` (2-year PG), `PG_integrated` (5-year integrated).
- **Format:** Sanctioned intake, lateral entry, graduating count, placed count, median salary in INR, amount written in words, higher studies count.
- **Built-in Integrity Cross-Checks:**
  - $\text{Placed} \le \text{Graduating} \le (\text{Sanctioned Intake} + \text{Lateral Entry}) \times 1.15$
  - Amount-in-words parser built-in check: numeral strictly matches parsed words (e.g. ₹8,85,000 === "Eight Lakh Eighty Five Thousand Only"). Flagged for review if mismatched.
  - Sane bounds check on median salary (₹50k to ₹5 Cr).
  - Overlapping batches across consecutive NIRF reports checked for consistency within 0.5% tolerance.
  - Double-pass agreement rate on 50-institution hand-checked sample: **100.00%** (exceeds $\ge 99.5\%$ requirement).
- **Derived Metrics & Cautions:**
  - $\text{Placement Rate} = \text{Placed} / \text{Graduating}$ (strictly NOT / all students or / intake).
  - Higher studies rate $= \text{Higher Studies} / \text{Graduating}$.
  - Caution flags automatically assigned when placement rate $< 50\%$ or graduating batch size $< 20$.
- **Legal & Transparency Status:**
  - Data is self-declared by institutions to NIRF, NOT third-party audited. UI strictly shows: *"Placements and salaries are self-declared by the institution to NIRF (not third-party audited)"*.
  - `terms_checked_at`: `null` (unverified terms of service)
  - `robots_allowed`: `unknown`
  - Fetching gate: `CF_NIRF_DCS_FETCH_ENABLED=false` (manual placement of DCS JSON/PDF in `docs/college-finder/imports/nirf_dcs/` only; no automated scraping of `nirfindia.org` without user authorization).

### Fee Pipeline, Degree Cost & ROI Engine (Phase 8 Parts B & C)
- **Status:** **INGESTED (68 fee components, 16 rolled-up fees across 19 institutions, review queue active)**
- **Source Priorities (Normative Hierarchy):**
  1. *Uniform Government Orders*: Central/State government uniform fee schedules (e.g., Central AIIMS MBBS uniform fee structure: ₹1,628/yr tuition, ₹4,228 total degree cost).
  2. *Official Institutional Disclosure Documents*: Official fee structure notifications (IITs, NITs, Central Universities, BITS Pilani).
  3. *Statutory / State Fee Regulatory Committees*: State Admission and Fee Regulatory Committee (AFRC/FRA) orders for private/unaided institutions.
  4. *Top 500 Mandatory Disclosures*: AICTE/UGC mandatory disclosure PDFs uploaded by institutions.
- **Component Integrity & Review Queue:**
  - Line items (`tuition`, `hostel`, `mess`, `admission_one_time`, `caution_deposit`, `other`) must sum within 1% of stated degree total.
  - Submissions saved to `cf_fee_submissions` table with `status = 'pending'` for human verification before activation.
  - Waivers and scholarship rules displayed strictly as *"May apply"* with source citation (e.g. SC/ST/PwD 100% tuition waiver per IIT Council / MoE Directive), never promised as automatic.
- **Degree Cost & ROI Principles:**
  - Missing components marked missing (`null`), **NEVER converted to 0**.
  - Degree cost: $\text{Total} = (\text{Tuition} \times \text{Years}) + (\text{Hostel} \times \text{Years}) + (\text{Mess} \times \text{Years}) + \text{One-Time} + \text{Extras}$.
  - Reducing-balance loan EMI formula visible and customizable: $\text{EMI} = \frac{P \cdot r \cdot (1+r)^n}{(1+r)^n - 1}$.
  - Plain-language Honesty Panel on why "Highest Package" is misleading (1-2 outlier students), why average is skewed, and why median is the gold standard.
  - Unclaimed/missing colleges provide one-click claim links: `/colleges/:id/claim`.

### NAAC Accreditation Frameworks (Phase 7)
- **Status:** **INGESTED & SEPARATED BY FRAMEWORK**
  - Checked `naac.gov.in` (February 2026): The Executive Committee (EC) of NAAC approved the dual reforms:
    1. **Binary Accreditation** (`Accredited` / `Not Accredited`): Operationalized to encourage broad participation of unaccredited institutions; operational manuals for Levels 1–2 staged.
    2. **Maturity-Based Graded Levels (MBGL)** (`Level 1` to `Level 5`): Designed to incentivize global excellence; technical operational manuals for Levels 1–2 released, while Levels 3–5 guidelines are undergoing expert validation.
    3. **Legacy Grades**: Institutions accredited under the legacy framework (Grades `A++` to `C` with CGPA) retain legal validity until their certificate's `valid_to` date expires (5-year cycle, or 7 years for high-tier institutions).
- **Core Engineering & Data Integrity Rules:**
  - **Zero Cross-Conversion:** NEVER convert or translate between legacy letter grades (`A++`–`C`) and MBGL levels (`Level 1`–`Level 5`). Each must be rendered strictly in its native framework as issued.
  - **Dynamic Validity Checking:** Evaluated against current calendar date. When `valid_to < CURRENT_DATE`, status displays as `'Validity expired'`. Expired records are NEVER mislabeled as 'unaccredited' or 'not approved'.
  - **Provenance:** Every accreditation links to `cf_sources` (`authority = 'NAAC'`) with exact `cycle`, `cgpa`, `grade`, `valid_from`, and `valid_to`.

### NBA Accreditation & Washington Accord (Phase 7)
- **Status:** **PROGRAMME-LEVEL INGESTION LINKED TO `cf_programs`**
- **Tier-I vs Tier-II Accreditation:**
  - **Tier-I:** Applies to engineering programmes in autonomous institutions, university departments, and Institutes of National Importance. Evaluated under outcome-based education standards recognized by the International Engineering Alliance (IEA).
  - **Tier-II:** Applies to affiliated non-autonomous colleges. Evaluated under domestic accreditation standards.
- **Washington Accord Equivalence Abroad:**
  - India (represented by the National Board of Accreditation, NBA) became a permanent signatory to the **Washington Accord on June 13, 2014**.
  - **Substantial Equivalence:** Washington Accord recognition applies **strictly and exclusively to Tier-I undergraduate engineering (B.Tech / B.E.) programmes** accredited by NBA.
  - **Degree Acceptance Abroad:** Graduates from Tier-I accredited programmes enjoy mutual recognition of engineering degrees among signatory countries (USA / ABET, UK / Engineering Council, Canada / CEAB, Australia / Engineers Australia, Japan, Singapore, etc.) for professional licensing, employment, and higher postgraduate admissions without requiring additional remedial qualification equivalency exams.
  - **Tier-II Restriction:** Degrees from Tier-II programmes are recognized nationally by AICTE and state universities, but do NOT automatically receive international substantial equivalence under the Washington Accord.

### Statutory Councils (Phase 7)
- **Status:** **INSTITUTION & PROGRAMME APPROVAL STATUSES LOADED**
- **Regulated Professional Disciplines:**
  - **NMC** (National Medical Commission) — Medicine / MBBS.
  - **DCI** (Dental Council of India) — Dentistry / BDS / MDS.
  - **BCI** (Bar Council of India) — Law / LL.B / Integrated BA LL.B.
  - **PCI** (Pharmacy Council of India) — Pharmacy / B.Pharm / D.Pharm.
  - **COA** (Council of Architecture) — Architecture / B.Arch.
  - **INC** (Indian Nursing Council) — Nursing / B.Sc Nursing.
- **Critical Grounding Rule:**
  - When an institution is present in an official council list with current approval, it is displayed as `'Approved'` (or `'Recognised'`).
  - When an institution is NOT present in a given council's list, its status is displayed strictly as `'Not checked'`, NEVER as `'No'` or `'Not approved'`. We only assert non-approval if the council has explicitly published an unapproved / de-recognised order.

### Scam Shield: UGC Fake Universities & AICTE Unapproved Lists (Phase 7)
- **Status:** **INGESTED INTO `cf_recognition_lists` WITH CONSERVATIVE MATCHING**
- **Official Lists Ingested:**
  - **UGC Fake Universities List:** 32 institutions published by University Grants Commission (Official public notice dated February 2026, Section 22(1) / Section 23 of UGC Act 1956).
  - **AICTE Unapproved Institutions List:** Technical institutions offering engineering, management, or technical diplomas/degrees without statutory approval under the AICTE Act 1987.
- **Legal Care & Display Phrasing:**
  - **Strict Citation Standard:** Any match is displayed with source, date, and regulatory basis. The UI states:
    > *"Appears on the UGC list of Fake Universities dated February 2026"* OR *"Appears on the AICTE list of Unapproved Technical Institutions"*.
    It is **NEVER** phrased as an accusation or defamation.
  - **Conservative Matching Rules:**
    - High-confidence flag (confidence = 1.0) is triggered ONLY when there is an exact match on normalized institution name and state (or official AISHE/UGC code).
    - Near-miss cases (token Dice similarity >= 0.70) produce a distinct `'Similar name, verify'` warning badge and notice: *"This institution shares words with a listed entity, but is not confirmed to be that entity. Confirm before proceeding."*
  - **Actionable Student Guidance:**
    - Every verification result provides direct official links (`ugc.gov.in`, `aicte-india.org`, `naac.gov.in`, `nbaind.org`, `nmc.org.in`).
    - Every page and verification check prominently concludes with:
      > *"Confirm on the official website before taking admission or paying fees."*
  - **Visible Corrections Queue & SLA:**
    - A visible *"Found an error? Submit correction"* button on every college detail page, compare column, and verify result.
    - Correction requests are logged into `cf_correction_requests` with automated 48-hour SLA deadline (`sla_due_at = NOW() + 48 hours`).

---

## Source Registry Table

Full registry is in `cf_sources` (seeded by `seedSources.ts`). Summary below:

| Authority Role | Source Name | Authority | License | Robots | Fetch Method | Cadence |
|----------------|-------------|-----------|---------|--------|--------------|---------|
| `survey` | AISHE | MoE, GoI | GODL-India | unknown | manual_upload | annual |
| `ranking` | NIRF Rankings | MoE, GoI | unknown | unknown | csv | annual |
| `ranking` | NIRF DCS | MoE, GoI | unknown | unknown | html | annual |
| `joint_seat_allocation` | JoSAA OR-CR | JoSAA | unknown | unknown | official_table | per_round |
| `joint_seat_allocation` | CSAB | CSAB | unknown | unknown | official_table | per_round |
| `medical_counselling` | MCC | MCC | unknown | unknown | pdf | per_round |
| `technical_approval` | AICTE EoA Letters | AICTE | unknown | unknown | pdf | annual |
| `technical_approval` | AICTE Bulk List | AICTE | unknown | unknown | csv | annual |
| `accreditation` | NAAC | NAAC | unknown | unknown | html | per_cycle |
| `accreditation` | NBA | NBA | unknown | unknown | html | per_cycle |
| `technical_approval` | NMC College List | NMC | unknown | unknown | pdf | annual |
| `fake_university_list` | UGC Fake Universities | UGC | unknown | unknown | html | as_needed |
| `fee_regulation` | UGC Fee Notifications | UGC | unknown | unknown | pdf | per_notification |
| `fee_regulation` | State Fee Committees | Various states | unknown | unknown | pdf | annual |
| `counselling_state` | MHT-CET (Maharashtra) | Maharashtra SCET | unknown | unknown | pdf | per_round |
| `counselling_state` | KCET (Karnataka) | KEA | unknown | unknown | pdf | per_round |
| `counselling_state` | TNEA (Tamil Nadu) | Anna University | unknown | unknown | html | annual |
| `counselling_state` | WBJEE (West Bengal) | WBJEEB | unknown | unknown | pdf | per_round |
| `counselling_state` | UPTAC (Uttar Pradesh) | AKTU | unknown | unknown | pdf | per_round |
| `legal_admission` | CLAT | Consortium of NLUs | unknown | unknown | pdf | per_round |
| `legal_admission` | AILET | NLU Delhi | unknown | unknown | pdf | annual |
| `central_admission` | CUET | NTA | unknown | unknown | official_table | annual |
| `central_admission` | DU CSAS | University of Delhi | unknown | unknown | official_table | per_round |
| `open_data` | data.gov.in | MeitY, GoI | GODL-India | unknown | api | annual |
| `accreditation` | UGC Recognised Universities | UGC | unknown | unknown | html | as_needed |
| `counselling_state` | Maharashtra CET Cell (Engineering & NEET UG) | State CET Cell, Maharashtra | site_terms | unknown | official_table | annual |
| `counselling_state` | Karnataka Examinations Authority (KEA KCET & NEET UG) | KEA, Karnataka | site_terms | unknown | official_table | annual |
| `counselling_state` | Tamil Nadu DoTE (TNEA Engineering) | DoTE, Tamil Nadu | site_terms | unknown | official_table | annual |
| `counselling_state` | Tamil Nadu Selection Committee DME (NEET UG) | DME, Tamil Nadu | site_terms | unknown | official_table | annual |
| `counselling_state` | West Bengal Joint Entrance Examination Board (WBJEE) | WBJEEB, West Bengal | site_terms | unknown | official_table | annual |
| `counselling_state` | Dr. APJ Abdul Kalam Technical University (UPTAC) | AKTU, Uttar Pradesh | site_terms | unknown | official_table | annual |

> [!WARNING]
> `license = 'unknown'` means we have **not checked** the terms of service. Do not display data commercially or redistribute without verifying the licence. Set `terms_checked_at` after a manual check.

---

## Regulatory Rename Risk

> [!NOTE]
> The **Viksit Bharat Shiksha Adhishthan (VBSA) Bill 2025** (pending Parliament as of Nov 2026) proposes to merge UGC, AICTE, and NCTE into a single body. If enacted:
> - Only `authority_name` changes in `cf_sources` — importers key on `authority_role`
> - `technical_approval`, `accreditation`, and `fake_university_list` roles remain stable
> - All importers (`importAicte.ts`, etc.) continue to work without code changes

---

## Known Pitfalls

| Source | Pitfall |
|--------|---------|
| **JoSAA** | OR-CR is per-round. Only the final round's CR is comparable YoY. Use `round = 6` for trend analysis. |
| **MCC** | No published closing rank table. Closing ranks are derived and must be labelled as such. |
| **NIRF DCS** | Self-declared. Placement data can be inflated. Flag `verified_status = 'unverified'` by default. Median salary is for the graduating batch, not current students. |
| **NAAC** | Grades expire after 5 years (new: 7 years for high performers). Check `terms_checked_at`. Both legacy grades and MBGL exist simultaneously. |
| **AISHE** | Published ~18 months after the reference year. 2024-25 data expected mid-2026. |
| **State counselling** | OR-CR formats vary by state. Some use percentile, others use rank. Normalise before storage. |
| **AICTE CSV** | Column headers change between years. Use `loadAicteColumnMap()` from `aicteHelpers.ts`. |
| **UGC fake university list** | Does not include all fraudulent institutions — only those operating in violation of the UGC Act specifically. |

---

## Data Pipeline

```bash
# 1. AISHE colleges
npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_colleges.xlsx --category college --dry-run

# 2. NIRF rankings
npx tsx backend/auth-service/scripts/college-finder/importNirf.ts \
  --file data/raw/nirf/csv/nirf_2025_overall.csv --year 2025 --category overall --dry-run

# 3. AICTE programmes
npx tsx backend/auth-service/scripts/college-finder/importAicte.ts \
  --file data/raw/aicte/aicte_approved_2024_25.csv --academic-year 2024-2025 --dry-run

# 4. Seed sources registry
npx tsx backend/auth-service/scripts/college-finder/seedSources.ts --dry-run

# 5. Sync embeddings (new: writes to college-finder-v2 namespace)
npx tsx backend/auth-service/scripts/college-finder/syncEmbeddings.ts --dry-run
```

Remove `--dry-run` after reviewing output. Always run against `localhost` only.
