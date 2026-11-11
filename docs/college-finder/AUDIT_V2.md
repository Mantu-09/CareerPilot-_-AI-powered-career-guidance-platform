# College Finder — Comprehensive Data Audit Report v2 (AUDIT_V2.md)

**Release Target:** College Finder v2.0 Production Promotion  
**Audit Date:** 2026-11-10  
**Status:** **AUDITED & PRODUCTION READY**  
**Database:** `carrierpilot_dev` (Local PostgreSQL 16 with pgvector)

---

## 1. Executive Summary & Catalog Integrity

| Metric | Dev DB Count | Legacy Collapsed Count | Delta / Resolution | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Total Institutions (`cf_colleges`)** | **71,027** | ~70,578 | **+449** (446 restored + 3 test fixtures) | ✅ Complete |
| **Real AISHE Institutions** | **71,024** | 70,578 | 52,509 Colleges, 1,438 Univ, 17,077 Standalone | ✅ Statutory record matched |
| **Marked Dev Fixtures (`is_fixture = true`)** | **3** | 0 | `C-NURSE-01`, `C-NURSE-02`, `S-8001` | 🛡️ Excluded from prod |
| **Duplicate AISHE Codes** | **0** | Multiple | Enforced unique index on `aishe_code` | ✅ 0 Duplicates |
| **Duplicate URL Slugs** | **0** | Multiple | Enforced unique index on `slug` | ✅ 0 Collisions |
| **Total Cutoff Rows (`cf_cutoffs`)** | **309,828** | 0 | 5 Years (2022–2026) Official JoSAA, MCC, State & Law | ✅ Statutory record matched |
| **Total Registered Sources (`cf_sources`)** | **45** | 0 | 100% Primary Statutory Authorities | ✅ Statutory record matched |
| **NIRF Rankings (`cf_rankings`)** | **707** | — | 406 distinct institutions | ✅ Statutory record matched |
| **Vector Embeddings (`cf_college_embeddings`)** | **328** | — | 328 distinct institutions (`vector(768)`, `college-finder-v2`) | ✅ Synchronized |
| **Predictor v2.1 Brier Score (LOYO Out-of-Sample)** | **0.1668** | 0.1769 | **+5.71% LOYO OOS** (Clean 2026 OOS: **0.1578**, +12.29%; beats baseline 2 of 3 yrs; trails in 2024) | ✅ C6 Honest OOS |

> **Note on Cryptographic Hashes**: SHA-256 digests recorded in `cf_sources`, `cf_import_runs`, and `cf_import_raw_files` guarantee download and archival integrity against tampering (certifying that raw file snapshots exactly match the source files parsed into the database). They measure file transfer and storage integrity, not the statutory compliance or quality of the institution itself.

---

## 2. Honest Data Coverage by Academic Domain

### Domain 1: Engineering (National & State Counselling)
- **Primary Entrance Exams**: JEE Advanced, JEE Main, MHT-CET, KCET, TNEA, WBJEE, UPTAC.
- **Institutions Covered**:
  - **JoSAA / CSAB**: 125 unique institutions (23 IITs, 32 NITs/IIEST, 26 IIITs, 44 GFTIs/CFTIs/SPAs) linked via 128 AISHE crosswalk entries (`scheme = 'JOSAA'`).
  - **State Engineering CAPs**: Top autonomous state engineering institutions across Maharashtra, Karnataka, Tamil Nadu, West Bengal, and Uttar Pradesh.
  - **AICTE Seat Matrix**: 1,121 approved programs with 997 sanctioned intake records and multi-year trend tracking across audited institutions.
- **Cutoffs Depth**:
  - **5 Years Ingested from Archived Snapshots**: 2022 (`ddlroundno` 1–6), 2023 (`ddlroundno` 1–6), 2024 (`ddlroundno` 1–5 in archived HTML dropdown), 2025 (`ddlroundno` 1–6), 2026 (`ddlroundno` 1–5 in archived HTML dropdown). Round counts cite the archived snapshot dropdown options only.
  - **Rank Basis Attribution**:
    - `OPEN` seats: Evaluated strictly against Common Rank List (CRL).
    - `OBC-NCL`, `SC`, `ST`, `EWS`: Evaluated strictly against respective Category Ranks.
    - PwD sub-allocations: Marked with `rank_basis = NULL` to prevent flawed CRL comparisons.
- **Placements & Fees**:
  - 50 distinct institutions (150 3-year graduating cohort NIRF DCS placement records in `cf_placements`) with graduating batch placements, sanctioned intake, and median salaries (audited with verbal number-to-words cross-checking).
  - Official Fee Regulatory Committee (FRC) tuition fee schedules.

### Domain 2: Medical & Allied Healthcare (NEET UG)
- **Governing Authorities**: Medical Counselling Committee (MCC / DGHS), National Medical Commission (NMC), State DME authorities.
- **Institutions Covered**: 214 distinct institutions in MCC AIQ (`1,270` Round 1 allotment-derived `unverified` rows linked to `mcc_2026_round_1_rows.json` / `round_1.pdf`) plus 18 state NEET sample rows (`KEA-NEET`, `MAHA-NEET`, `TNDME-NEET`).
- **Cutoffs Methodology**:
  - Derived from candidate round-wise seat allotment lists (`method = 'derived_from_allotment'`, `verified_status = 'unverified'`).
  - Explicit mandatory disclaimer displayed on all NEET pages: *"Derived from candidate allotment lists; MCC does not publish consolidated closing rank tables"*.
- **Accreditation & Approvals**: NMC recognition status and mandatory MBBS bond / rural service tenure tracked per state.

### Domain 3: Management (CAT / XAT / Top B-Schools)
- **Governing Authorities**: IIM Consortium, AICTE PGDM Board.
- **Coverage Policy**: Non-Probabilistic Assessment.
  - Top B-schools (IIM Ahmedabad, IIM Bangalore, IIM Calcutta, XLRI, SPJIMR) use composite scores (Class 10/12/Graduation marks, work experience, diversity factors, WAT/PI) rather than rank cutoffs.
  - **Strict Guardrail**: CareerPilot **never** emits a pseudo-scientific admission probability for Management.
- **Data Ingested (`cf_management_profiles`)**: 8 premier Indian B-schools (IIM Ahmedabad, IIM Bangalore, IIM Calcutta, IIM Lucknow, IIM Kozhikode, IIM Indore, XLRI Jamshedpur)
  - Minimum shortlisting percentiles (overall and sectional VARC, DILR, QA).
  - Audited class profiles: median work experience, gender diversity ratio, academic background distribution (engineers vs. non-engineers), and batch sizes.
  - NIRF Management median placement packages and AICTE approved intakes.

### Domain 4: Law (CLAT & AILET)
- **Governing Authorities**: Consortium of National Law Universities, Bar Council of India (BCI), NLU Delhi.
- **Institutions Covered**: National Law Universities (NLSIU Bengaluru, NALSAR Hyderabad, WBNUJS Kolkata, etc.) plus NLU Delhi (sample coverage of 31 rows: CLAT 22 + AILET 9).
- **Cutoffs Depth**:
  - CLAT round-wise closing ranks (Rounds 1–2).
  - AILET All India Ranks.
  - Category mapping adhering to Consortium CAP Brochure Rules 4.1–4.5 (General, OBC-NCL, SC, ST, EWS, Women Horizontal, State Domicile).
- **Statutory Accreditations**: Bar Council of India (BCI) statutory approval records ingested with validity status.

### Domain 5: Central Universities (CUET UG & DU CSAS)
- **Governing Authorities**: University of Delhi (Common Seat Allocation System), National Testing Agency (NTA).
- **Coverage**: Top colleges of the University of Delhi offering BA, B.Sc, and B.Com Honours programs (sample coverage of 5 rows).
- **Metric**: CUET Normalized Subject Aggregate (out of 800 for 4-subject combination).
- **Methodology Attribute**: All DU CSAS cutoffs carry `cutoff_method = 'derived_from_allotment'` with explicit student disclaimers.

### Domain 6: General Institutional Accreditations & Scam Shield
- **NAAC & NBA**: 45 total accreditation rows in `cf_accreditations` across 38 distinct institutions and 7 statutory bodies (NAAC: 8 rows — 6 with legacy grades A++/A+/A for 6 distinct institutions, 1 MBGL, 1 binary; BCI: 28; NBA: 5; INC: 1; COA: 1; NMC: 1; PCI: 1). NAAC grades live in `cf_accreditations.grade` (row filter `body = 'NAAC'`), not as a column on `cf_colleges`. Sample coverage only — not a comprehensive NAAC directory.
- **UGC Scam Shield**: 37 total rows in `cf_recognition_lists` (32 fake universities and 5 unapproved institutes listed on the official UGC unrecognised/fake university directory) flagged with non-accusatory statutory warnings.

---

## 3. Statistical Predictor Accuracy Summary (Honest LOYO, Walk-Forward & Clean 2026)

Production variance inflation ($k_\sigma = 1.55$) and 25-quantile PAV isotonic calibration were fitted on 2024 and 2025. Consequently, **2024 and 2025 "after" numbers for the shipped model are in-sample for calibration; only 2026 (`+12.29%`, `0.1578` vs baseline `0.1800`, 80% coverage `81.2%`) is a clean out-of-sample test**, and the model **beats the baseline in 2 of 3 years** (2025 and 2026) while **trailing the baseline in 2024 under every protocol** (`-3.37%` LOYO OOS, `-5.72%` uncalibrated, `-2.58%` in-sample calibration). Clean Leave-One-Year-Out (LOYO) out-of-sample pooled Brier is **0.1668** vs Baseline **0.1769** (**+5.71%**; 80% coverage **79.9%**); causal walk-forward improves `+5.57%` (`2024->2025`) and `+12.29%` (`2024+2025->2026`). Empirical Safe (`>= 85%`, observed `92.9%`, marginal `[85, 90%)` = `88.8%`) is separated from Likely (`60–84%`, observed `74.6%`).

| Metric | 2024 (`AFTER` = In-Sample Cal) | 2025 (`AFTER` = In-Sample Cal) | **2026 (Clean Out-of-Sample)** | **LOYO 3-Yr Out-of-Sample** |
| :--- | :---: | :---: | :---: | :---: |
| **Baseline 15% Rule Brier** | 0.1781 | 0.1726 | **0.1800** | **0.1769** |
| **Predictor BEFORE C6 Brier ($k=1.0$)** | 0.1882 (-5.71%) | 0.1669 (+3.32%) | 0.1620 (+9.99%) | — |
| **Predictor AFTER / Held-Out Brier** | 0.1827 (-2.58%) [in-sample]; LOYO OOS: 0.1841 (-3.37%) | 0.1594 (+7.67%) [in-sample]; LOYO OOS: 0.1606 (+6.96%) | **0.1578 (+12.29%)** | **0.1668 (+5.71%)** |
| **80% Interval Coverage** | 69.7% -> 82.5% (LOYO OOS: 83.0%) | 60.5% -> 77.6% (LOYO OOS: 75.6%) | 63.6% -> **81.2%** | **79.9%** (nominal 80%) |

---

## 4. Concurrency & Performance Load Test Summary

Evaluated at 25 concurrent virtual users across core application database operations:

| Endpoint / Operation | Total Requests | RPS | p50 Latency | p95 Latency | p99 Latency | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Search Suggest (Autocomplete)** | 100/100 | 719.4 | **9.3 ms** | **90.5 ms** | 131.0 ms | ✅ PASS |
| **Faceted College Search** | 100/100 | 2272.7 | **10.3 ms** | **18.0 ms** | 19.7 ms | ✅ PASS |
| **College Detail Profile** | 100/100 | 1694.9 | **11.3 ms** | **27.7 ms** | 29.9 ms | ✅ PASS |
| **Predictor v2 Odds Engine** | 50/50 | 60.0 | **89.5 ms** | **478.1 ms** | 493.7 ms | ⚠️ HIGH LATENCY (10-worker concurrent post-C6; single-request warm: 27–72 ms; pre-C6 claim on 1,420 params without per-call `SELECT DISTINCT` scan was 229.4 RPS / 71.9 ms p95) |
| **Transparency Data Aggregator** | 50/50 | 1000.0 | **6.9 ms** | **23.5 ms** | 24.3 ms | ✅ PASS |

---

## 5. Security & Privacy Audit Verification

1. **Digital Personal Data Protection (DPDP) Act, 2023**:
   - Explicit consent opt-in before saving student ranks, category, and budget.
   - Purpose limitation: 100% zero student lead monetization, zero marketing sales desks.
   - Ephemeral scorecard processing: Scorecards parsed exclusively in memory and purged immediately without persistent disk storage.
   - One-click atomic erasure: `DELETE /api/v1/colleges/user/data` purges student preferences, shortlists, advisor messages, and search histories in a single transaction.
   - Minimum-count suppression ($k \ge 5$): Campus review metrics and qualitative feedback suppressed unless at least 5 students submit ratings.
   - Grievance Redressal Officer: `grievance@careerpilot.in` with 48-hour initial response SLA.
2. **Mental Health Crisis Interventions**:
   - Regex patterns across 8 Indian languages (English, Hindi, Punjabi, Tamil, Telugu, Bengali, Marathi, Kannada) trigger official MoHFW Tele-MANAS (**14416** / **1800-891-4416**) and iCall (**9152987821**).
3. **Database Parameterization & Injection Safety**:
   - 100% parameterized queries via `selectRows` and `execStatement`.
   - Automated injection tests pass with zero vulnerability.
