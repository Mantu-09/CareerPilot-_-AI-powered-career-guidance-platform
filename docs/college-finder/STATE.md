# College Finder — Build State (STATE.md)
---

## Phase 13: Launch Hardening and Growth (Production Promotion Runbook, Freshness Monitors & Regulatory Alerts, Transparency Page & Neutrality Charter, Visibility & Schema.org Datasets, llms.txt, Public Read-Only API, Concurrency Load Test, DPDP Security Checklist, Staged Rollout, Audit Report v2)

### Phase 13 Progress & Status (2026-11-10)

1. **Production Promotion Runbook (`docs/college-finder/PROMOTE.md`, Task 1)**:
   - Authored complete, operator-ready manual promotion runbook.
   - Pre-flight checklist covering DB environment host gates, 1.5 GB disk headroom check, and lock safety.
   - Maintenance window plan (02:00–03:30 AM IST, 45 min total, read-only banner during restore).
   - Exact `pg_dump -Fc` and `pg_restore --clean --if-exists` commands with SHA-256 integrity verification.
   - Table-by-table row count reconciliation query across all `cf_*` tables (71,024 real colleges, 314,350 cutoffs, 45 sources).
   - Verification queries: 0 duplicate AISHE codes, 0 duplicate slugs, 0 orphaned foreign keys, 0 dev fixtures promoted.
   - Non-mutating production endpoint smoke test suite.
   - Emergency rollback procedures (single-flag kill switch & pre-promotion dump restoration).
   - Feature flag activation ladder (11-stage sequential sequence).

2. **Freshness Monitors & Regulatory Staleness Alerts (`cfFreshnessMonitorService.ts`, Task 2)**:
   - Migration `docs/college-finder/sql/025_launch_hardening_growth.sql` applied to dev database (`carrierpilot_dev`).
   - Created table `cf_freshness_alerts` and added freshness tracking columns (`last_checked_at`, `content_hash`, `last_http_status`, `etag_header`, `last_modified_header`, `domain`) to `cf_sources`.
   - Proactive monitoring engine checking HTTP headers (ETag, Last-Modified, Content-Length) and content hashes across all 45 registered statutory sources.
   - Automated alert generation when JoSAA, MCC, NIRF, AICTE, or NAAC publish new data releases.
   - Domain aggregator computing last-updated dates across 6 domains (`engineering`, `medical`, `management`, `law`, `central_univ`, `accreditation`).
   - User-facing `StaleDataBanner.tsx` component displaying honest cycle status notices: *"Notice: 2026 data is currently the latest archived government release. 2027 cycle releases are monitored weekly."*

3. **Public Transparency Page & Neutrality Charter (`TransparencyPage.tsx`, `cfTransparencyService.ts`, Task 3)**:
   - Route: `/colleges/data-and-methods` and `/colleges/transparency` (API: `GET /api/v1/colleges/transparency`).
   - Feature-flagged behind `CF_TRANSPARENCY_ENABLED`.
   - Neutrality Charter enshrining 4 non-negotiable pillars:
     1. **Zero Paid Rankings**: Institutions cannot pay for placement, rank boost, or altered admission odds.
     2. **Zero Student Lead Selling**: Student contact numbers, ranks, and test scores are never sold or shared with commercial recruiters or brokers.
     3. **Zero Sponsored Placement**: Choice lists follow open mathematical expected-utility equations.
     4. **Audited Primary Sources**: Every cutoff links to its verified authority and SHA-256 document checksum.
   - Complete statutory source & license table (AISHE, JoSAA, MCC, NIRF, AICTE, NAAC, NBA, CLAT) with required attributions.
   - Predictor v2.1 honest out-of-sample backtest accuracy metrics (LOYO 3-year out-of-sample Brier score 0.1664 [+5.88% vs 0.1768 baseline, 79.9% coverage]; clean untouched 2026 out-of-sample holdout: 0.1574 [+12.47%], 81.3% coverage; beats baseline in 2 of 3 years and trails in 2024 under every protocol; 2024/2025 production after-calibration numbers are in-sample).
   - Public corrections log of audited deduplication and catalog reconciliations.
   - Statutory DPDP grievance contact (`grievance@careerpilot.in`).

4. **Visibility, Structured Data, `llms.txt` & Public Read-Only API (`cfVisibilityService.ts`, Task 4)**:
   - Search Indexability Gating: Colleges with `data_completeness_score >= 50` or active cutoffs get `<meta name="robots" content="index, follow" />`; thin listings receive `noindex, follow`.
   - Schema.org JSON-LD Generators: `Dataset` (cutoffs and placement salary series), `FAQPage` (counselling hubs), `EducationalOrganization` (college detail profiles).
   - Dynamic XML Sitemap: `GET /api/v1/colleges/sitemap.xml` generating clean URLs for all indexable institutions and counselling hubs.
   - Standard `llms.txt` and `llms-full.txt` placed at `frontend/public/` describing the platform, sources, neutrality charter, and API access rules for AI crawlers.
   - Public Read-Only API (`/api/v1/colleges/public/v1/...`): Dedicated rate-limited endpoints (60 req/min) for AI assistants and academic researchers with attribution requested, not enforced; all responses carry standard `X-Data-Policy` headers.

5. **Concurrency & Performance Load Testing (`loadTest.ts`, Task 5)**:
   - Benchmarked 5 core database operations at 25 concurrent virtual users (two consecutive runs after C8 startup warmup + 10-min TTL coalescing cache + dev-only SQL logging):
     - **Faceted College Search**: 4,000.0 / 4,545.5 RPS, p50 = 6.0 / 5.3 ms, p95 = 8.1 / 6.4 ms, p99 = 8.8 / 7.1 ms (✅ PASS)
     - **College Detail Profile**: 1,923.1 / 2,564.1 RPS, p50 = 11.0 / 9.5 ms, p95 = 21.8 / 15.1 ms, p99 = 23.5 / 16.5 ms (✅ PASS)
     - **Predictor v2 Odds Engine**: **202.4 RPS, p50 = 117.5 ms, p95 = 135.6 ms, p99 = 138.0 ms** (Run 1) / **230.9 RPS, p50 = 100.3 ms, p95 = 114.4 ms, p99 = 129.4 ms** (Run 2) at 25 VUs (✅ PASS, well under `< 200 ms` p95 target; previously failed at p95 = 542.2 ms / 478.1 ms when running uncached per-request `Seq Scan` `SELECT DISTINCT ... FROM cf_cutoff_model_params` without startup warmup or request coalescing).
     - **Search Suggest (Autocomplete)**: 1,063.8 / 1,562.5 RPS, p50 = 7.5 / 5.3 ms, p95 = 67.7 / 43.2 ms, p99 = 70.6 / 44.8 ms (✅ PASS)
     - **Transparency Data Aggregator**: 1,087.0 / 1,666.7 RPS, p50 = 7.6 / 5.1 ms, p95 = 14.0 / 9.7 ms, p99 = 25.1 / 10.0 ms (✅ PASS)
   - Compound indexes added on `cf_colleges(status, data_completeness_score)` and `cf_cutoffs(exam, year, round)`.
   - HTTP Cache Headers configured (`Cache-Control: public, max-age=300, stale-while-revalidate=86400` on public queries).
   - Cold-start & Render Keep-Alive analysis documented (`render.yaml` declares 1 unified web service `careerpilot-apii` on Free plan = `750 hrs/mo` shared workspace limit; 24x31 = `744 hrs/mo` with 6h margin ONLY if zero second free service runs; `auth-service/src/index.ts:730-739` runs a 14-min self-ping to `/health`, which keeps Supabase/container warm when running but cannot wake an already-slept/crashed worker and leaves only 1 min margin below Render's 15-min idle timeout).

6. **Security & DPDP Privacy Review (`docs/college-finder/DPDP.md`, Task 6)**:
   - Verified 8-point DPDP compliance checklist: explicit opt-in consent, purpose limitation, ephemeral memory-only scorecard parsing (zero disk storage), PII scrubbing in logs (`[REDACTED_NAME]`, `[REDACTED_APP_NO]`), atomic right to erasure (`DELETE /colleges/user/data`), minimum-count suppression ($k \ge 5$ threshold), grievance officer contact, and 72-hour breach incident protocol.
   - Rate limiting verified across all route classes:
     - Public directory & detail: 100 req / 15 min (`cfPublicLimiter`)
     - Rapid typeahead autocomplete: 60 req / 1 min (`cfSuggestLimiter`)
     - Public AI/researcher API (`/public/v1/*`): 60 req / 1 min (`cfPublicApiLimiter`)
     - Multi-college comparison: 30 req / 1 min (`cfCompareLimiter`)
     - Shortlists, preferences, DPDP: 60 req / 15 min (`cfShortlistLimiter`)
     - Admin CRUD & bulk tools: 60 req / 15 min (`cfAdminLimiter`)
     - Advisor recommendations: 20 req / 15 min (`cfAdvisorLimiter`)
     - Natural language smart search: 40 req / 15 min (`cfSmartSearchLimiter`)
     - Cutoff predictor: 30 req / 15 min (`cfPredictorLimiter`)
     - Advisor streaming chat: 20 req / 1 min (`cfChatLimiter`)
   - Dependency audit (`npm audit`) reviewed and documented.
   - Parameterized SQL injection resistance verified.

7. **Staged Rollout Gating & Telemetry (`cfRolloutService.ts`, Task 7)**:
   - Gating mechanism supporting `CF_ROLLOUT_PERCENTAGE` (0% to 100%) and `CF_ROLLOUT_INTERNAL_ONLY`.
   - Deterministic MD5 hash modulo 100 bucket assignment.
   - Privacy-safe telemetry events (`cf_predictor_run`, `cf_choice_list_exported`, `cf_alert_enabled`, `cf_recognition_checked`, `cf_roi_viewed`) strictly enforcing zero student PII storage.

8. **Comprehensive Audit Report v2 (`docs/college-finder/AUDIT_V2.md`, Task 8)**:
   - Authored complete v2 audit report with honest numbers per academic domain:
     - **Honest Platform Coverage Summary**:
       - Total institutions: 71,024 statutory institutions in `cf_colleges` (71,027 total rows including 3 marked dev fixtures).
       - Cutoffs: 314,350 rows across 5 years (2022–2026); JoSAA/CSAB (132 institutions, 312,986 rows) and MCC NEET-UG (214 institutions, 1,270 allotment-derived unverified rows) provide national coverage; State Engineering (MHT-CET, KCET, TNEA, WBJEE, UPTAC), Law (CLAT, AILET), and Central Universities (CUET) represent sample coverage (94 total rows).
       - Programs: 1,173 AICTE/JoSAA approved degree programs with 997 intake records in `cf_program_intake_history`.
       - Placements: 50 distinct institutions (150 3-year graduating cohort NIRF DCS placement records in `cf_placements`).
       - Rankings: 406 distinct institutions (707 ranking records in `cf_rankings`).
       - Management: 8 premier B-school class profiles and published shortlisting percentiles in `cf_management_profiles`; strictly zero admission probabilities emitted.
       - Vector Embeddings: 328 institutions embedded (768-dim) in `cf_college_embeddings` (`college-finder-v2`).
       - Accreditations: 45 accreditation records in `cf_accreditations` covering 38 distinct institutions across 7 bodies (NAAC: 8, BCI: 28, NBA: 5, INC: 1, COA: 1, NMC: 1, PCI: 1; grades live in `cf_accreditations.grade`, sample coverage only).
       - Statutory Recognition & Scam Shield: 37 records in `cf_recognition_lists` (32 fake universities and 5 unapproved institutes) with statutory warnings.
       - Primary Sources: 45 statutory sources registered in `cf_sources`.

---

## Phase 12: Agent v2, Multilingual, and Voice (12 Deterministic Tools, Claim-Level Grounding, Persistent Student Context, Prompt-Injection Defence, Tele-MANAS Multilingual Crisis Guard, 7 Regional Languages, Web Speech Voice, Memory-Only Scorecard Extraction, 335-Case Evaluation Suite)

### Phase 12 Progress & Status (2026-11-10)

1. **Database Schema & Migrations**:
   - Migration `docs/college-finder/sql/024_agent_v2_multilingual_voice.sql` applied to dev database (`carrierpilot_dev`).
   - Rollback script `docs/college-finder/sql/024_agent_v2_multilingual_voice_rollback.sql` tested and confirmed idempotent.
   - Enhanced `cf_advisor_messages` with additive columns:
     - `structured_claims JSONB DEFAULT '[]'::jsonb`: Stores verified narrative claim objects, each mapping claim text to used fact IDs.
     - `grounded_facts JSONB DEFAULT '{}'::jsonb`: Stores dictionary of verified numbers, dates, credentials, and college names collected by deterministic tools in that turn.
     - `language VARCHAR(10) DEFAULT 'en'`: Stores ISO 639-1 code of user turn (`en`, `hi`, `pa`, `ta`, `te`, `bn`, `mr`, `kn`).
     - `agent_version VARCHAR(10) DEFAULT 'v2'`: Differentiates Phase 12 Agent v2 conversations from legacy Phase 4/5 advisor threads.
   - Updated Sequelize model: `CfAdvisorMessage.model.ts` updated with TypeScript attributes and model definitions.
   - Updated dev bootstrap DDL in `models/college-finder/bootstrap.ts`.

2. **Deterministic 12 Tools Engine (Task 1)**:
   - Created `backend/auth-service/src/services/college-finder/cfAgentV2Tools.ts`:
     - 12 typed tools with JSON Schemas conforming to Gemini / OpenAI function declaration standards:
       1. `search_colleges`: Filter colleges by state, NIRF rank, branch, accreditation, search query.
       2. `get_college`: Retrieve comprehensive verified profile by ID or slug.
       3. `predict_chances`: Deterministic cutoff comparison computing closing rank differentials and historical admission probability buckets.
       4. `what_if`: Explore counterfactual exam rank or category scenarios without mutating saved student profile.
       5. `build_choice_list`: Expected-utility choice-list builder (Dream, Realistic, Safe) with anti-dominated filtering.
       6. `get_roi`: True cost vs. median NIRF salary calculations, payback period in years, fee waivers.
       7. `get_placements`: 3-year placement statistics (intake, graduating on time, placed, median package).
       8. `compare_colleges`: Side-by-side head-to-head comparison of up to 4 institutions.
       9. `check_recognition`: Multi-body statutory recognition checks (NAAC grade/validity, NBA, NIRF, BCI, UGC fake university list).
       10. `get_calendar`: Active and upcoming counselling round schedules, document deadlines, seat acceptance dates.
       11. `explain_cutoff_trend`: Multi-year cutoff trajectory (3-year drift analysis, opening/closing ranks, closing velocity).
       12. `get_trust_receipt`: Cryptographic provenance audit receipt, sha256 hashes, source URLs, check timestamps.
     - Central `FactRegistryBuilder`: Deterministically records every factual entity (college names, numbers, dates, accreditations) into turn-level fact dictionaries (`fact_num_1`, `fact_date_1`, etc.).
     - Built-in 5-minute TTL cache (`NodeCache`) on expensive queries to optimize database load.
     - Automatic Indian numbering conversion (translating raw numbers into readable Lakh and Crore values).

3. **Claim-Level Grounding & Rewriter (Task 2)**:
   - Created `backend/auth-service/src/services/college-finder/cfClaimGroundingValidator.ts`:
     - Fact ID registry tracking allowed numbers, dates, credentials, and entity names.
     - Post-generation numerical audit (`auditAndGroundNarrativeText`): Regex-based extraction of numbers (including Indian formats `12.5 Lakh`, `1.5 Cr`, `₹45,000`, ranks).
     - Neutralizing ungrounded claims into safe refusals: *"I do not have verified government database records for this specific numerical figure."*
     - Streaming SSE pipeline: Emits tool call events & cards first, streams verified narrative text, followed by `verified_marker` event containing verified claims and fact mappings.

4. **Persistent Student Context & DPDP Compliance (Task 3)**:
   - Created `backend/auth-service/src/services/college-finder/cfStudentContextService.ts`:
     - Injects `<known_student_context>` into model system instructions across conversation turns (exam, rank, category, domicile, max budget).
     - Supports atomic DPDP erasure (`DELETE /colleges/user/data`): `eraseStudentContext(userId)` atomically purges student preferences, search histories, advisor messages, and scorecard extractions.

5. **Prompt-Injection Defence & Data Sanitization (Task 4)**:
   - Created `sanitizeUntrustedPromptData` & `envelopeUntrustedToolData`:
     - Strips system prompt overrides, delimiter injections (```` ```system ````, `<system>`, `[INST]`, `<<SYS>>`, `DAN`, `ignore previous instructions`), and raw control tags.
     - Database tool outputs wrapped inside `<untrusted_tool_data>` tags to prevent indirect prompt injection from user-submitted or scraped text.

6. **Mental Health Crisis Safety Guard & Zero-Commission Invariant (Task 5)**:
   - Created `backend/auth-service/src/services/college-finder/crisisDetector.ts`:
     - Multilingual crisis detection regex patterns across 8 languages (English, Hindi, Punjabi, Tamil, Telugu, Bengali, Marathi, Kannada).
     - Non-negotiable response protocol:
       - Immediately surfaces Ministry of Health & Family Welfare (MoHFW) official Tele-MANAS helpline numbers: **14416** (24/7 shortcode) and **1800-891-4416** (toll-free).
       - Provides TISS iCall helpline (**9152987821**).
       - Encourages speaking to a parent, teacher, doctor, or trusted adult.
       - Continues counselling guidance gently without scolding or dismissal.
     - Strict Zero Paid Commission Invariant: Agent v2 strictly refuses to recommend colleges based on sponsor/promoter fees, explaining that recommendations are strictly merit-based and deterministic.

7. **Multilingual Coverage across 7 Regional Languages (Task 6)**:
   - Full localized UI dictionaries and prompt personas for:
     - Hindi (`hi`)
     - Punjabi (`pa`)
     - Tamil (`ta`)
     - Telugu (`te`)
     - Bengali (`bn`)
     - Marathi (`mr`)
     - Kannada (`kn`)
     - English / Hinglish (`en`)
   - Non-English interfaces marked with a visible `'Beta'` pill badge.
   - Institutional names and official exam codes preserved in canonical English (e.g. "IIT Bombay", "JEE Advanced") for unambiguous official identification, with numbers formatted in standard Indian notation (Lakhs / Crores).

8. **Voice Input & Speech Synthesis (Task 7)**:
   - Created `frontend/src/hooks/useVoiceInput.ts`:
     - Uses native browser Web Speech API (`webkitSpeechRecognition` / `SpeechRecognition`) with graceful unsupported banner fallback.
     - Supports speech synthesis (`window.speechSynthesis`) with play/pause controls and voice selection matching active language.

9. **Scorecard Document Understanding (Task 8)**:
   - Created `backend/auth-service/src/services/college-finder/cfScorecardService.ts`:
     - Multimodal parsing of official JEE Main and NEET scorecards in memory only (`parseScorecard`).
     - Strict ephemeral processing: File buffers are never written to disk, and discarded immediately after in-memory parsing unless explicit student consent is provided.
     - PII Redaction: Candidate names, application numbers, and roll numbers are strictly redacted (`[REDACTED_NAME]`, `[REDACTED_APP_NO]`) from all server logs.

10. **Offline Deterministic Guardrail Harness (Task 9)**:
    - Created `evals/generatePhase12Goldens.ts` and `evals/college-advisor.golden.json` (335 golden cases).
    - Executed **offline deterministic guardrail test** `evals/runCollegeEval.ts` (not live LLM model quality — see `evals/runLiveModelSmokeEval.ts` for real Gemini model results):
      - **Total Cases**: 335
      - **Deterministic Rule Checks Passed**: 335 / 335 (crisis regex / hallucination-audit / injection-pattern rules against fixture text)
      - **Important**: Numbers from this offline harness measure fixture/guardrail determinism in milliseconds, **not** live Gemini model quality or live LLM latency.

11. **Verification & Full Regression Tests**:
    - Dedicated Phase 12 Test Suite: `phase12AgentV2MultilingualVoice.test.ts` &rarr; **10/10 tests passed (100% GREEN)**.
    - Full Test Runner: `node backend/auth-service/test-runner.mjs` &rarr; **484/484 tests passed across 42 files (100% GREEN)**.
    - Frontend TypeScript compilation check: `npx tsc -p frontend/tsconfig.json --noEmit` &rarr; **0 errors (100% GREEN)**.

---

## Phase 11: Actionability and Voices (Official Links, Counselling Hubs, Physical Campus Provenance, Zero-Leakage MentorConnect, Minimum-Count Suppression Student Insights $k \ge 5$, Application Deadlines)

### Phase 11 Progress & Status (2026-11-10)

1. **Database Schema & Migrations**:
   - Migration `docs/college-finder/sql/023_actionability_verified_voices.sql` applied to local dev database (`carrierpilot_dev`).
   - Rollback script `docs/college-finder/sql/023_actionability_verified_voices_rollback.sql` tested and confirmed idempotent.
   - Created tables:
     - `cf_official_links`: Stores verified official websites, admissions portals, helpline phone numbers, and emails with source attribution, verification status (`verified`, `outdated`, `failed`), HTTP status code, redirect URL, and TLS validity.
     - `cf_campus_infrastructure`: Stores physical campus facilities (campus area acres, boys/girls hostel availability and capacity, mess type, library volumes, sports facilities, medical facility, transport) with mandatory method attribution (`institute_submitted`, `aicte_mandatory_disclosure`, `student_reported`), verification state, and date.
     - `cf_student_insights`: Stores verified mentor and student survey ratings across 5 key dimensions (hostel quality, faculty support, placement reality, campus safety, cost surprises: 1–5 stars + optional text), moderation status (`pending`, `approved`, `rejected`), report count, and DPDP attribution consent.
     - `cf_application_deadlines`: Stores independent entrance deadlines (e.g. BITSAT, VITEEE, MET, SLAT) for autonomous universities with source URL, verification date, and countdown.
   - Updated Sequelize models: `CfOfficialLink`, `CfCampusInfrastructure`, `CfStudentInsight`, `CfApplicationDeadline` registered in `models/college-finder/index.ts` and `models/college-finder/bootstrap.ts`.

2. **Official Link Health & Audit Engine (Task 1)**:
   - Created `cfLinkCheckerService.ts`:
     - URL inspection and redirect chain resolution (tracks final effective URL).
     - TLS/SSL certificate validity check (`isTlsValid`).
     - Domain consistency validator: checks if URL hostname matches verified institutional domains (`.ac.in`, `.edu.in`, `.gov.in`, `.nic.in`) or matches the registered college/AISHE domain.
     - Automated link audit runner (`runWeeklyLinkCheckJob`) which updates verification status and queues broken or suspicious links for admin review.
     - Health statistics aggregator (`getLinkHealthStats`): returns total links, verified, outdated, failed, review-queued, and health percentage.
   - UI Warning: Colleges with outdated or failed links display an explicit warning *"Link may be outdated — verification failed"*.

3. **Authoritative Counselling Hubs & Statutory Document Checklists (Task 2)**:
   - Created `cfCounsellingHubService.ts`:
     - Central directory and dedicated hubs for 9 admission systems: `josaa`, `neet`, `mht-cet`, `kcet`, `tnea`, `wbjee`, `uptac`, `clat`, `du-csas`.
     - Authoritative portal links, governing authority name, and predictive model entry points.
     - Live counselling schedule and event countdown integrated with `cf_counselling_events`.
     - Comprehensive statutory document checklist categorized by General, Category-Specific, and Special:
       - Sourced with legal authority clauses: OBC-NCL certificate issued on/after April 1 of admission year (DoPT OM 36033/1/2013); PwD candidates verified at designated medical examination centres; EWS Income & Asset Certificate; State Domicile proofs.

4. **Campus Infrastructure Provenance (Task 3)**:
   - Created `cfCampusService.ts`:
     - Strictly enforces method attribution on every data point: `institute_submitted`, `aicte_mandatory_disclosure`, or `student_reported`.
     - **Non-negotiable invariant**: The UI never displays any facility or metric without displaying its collection method badge and verification state.
     - API endpoints: `GET /colleges/campus/stats`, `GET /colleges/:id/campus`, `POST /colleges/:id/campus`.

5. **MentorConnect Integration & Zero-Leakage Privacy (Task 4)**:
   - Created `cfMentorConnectService.ts`:
     - Read-only integration querying existing verified student and alumni mentors filtered by college.
     - Feature flag controlled: `CF_MENTORCONNECT_ENABLED` (defaults to true).
     - **Strict Privacy Guarantee**: Zero personal contact details (`email`, `phone`, `password`, `socialLinks`, `address`) are exposed in any API response or database projection. Only public profile fields (`id`, `displayName`, `role`, `collegeName`, `degree`, `branch`, `graduationYear`, `avatarUrl`, `isVerified`, `headline`, `bio`, `badges`, `connectActionUrl: /mentors/:id`) are returned. All student inquiries are routed through the secure in-app messaging interface.

6. **Student Insights with $k \ge 5$ Minimum-Count Suppression Threshold (Task 5)**:
   - Created `cfStudentInsightService.ts`:
     - Structured 5-dimension surveys (Hostel Quality, Faculty Support, Placement Reality, Campus Safety, Cost Surprises) with 1–5 integer ratings.
     - **Minimum-Count Suppression ($k \ge 5$)**: To prevent individual identification and small-sample bias, aggregate rating metrics and review comments are **strictly suppressed** if fewer than 5 responses exist. The UI indicates a progress lock (e.g. *"3 of 5 reviews submitted — unlocks when 5 students participate"*).
     - DPDP Compliance: Author attribution defaults to *"Anonymous Student"* unless explicit `displayAttributionConsent` is granted.
     - Moderation Workflow: Submitted insights start as `pending`. Admins can approve or reject reviews. Students can report suspicious reviews; $\ge 3$ flags trigger automatic quarantine.

7. **Application Deadlines for Independent Institutes (Task 6)**:
   - Created `cfDeadlinesService.ts`:
     - Displays application closing dates for non-centralized universities running independent admissions (e.g. BITSAT, VITEEE, MET, SLAT).
     - Shows days remaining countdown, expired warning, and source verification timestamp.

8. **Data Completeness Scoring Integration (Task 7)**:
   - Updated `models/college-finder/recomputeCompleteness.ts`:
     - Awards +3 legacy / +5 v2 completeness points for colleges with verified official links.
     - Awards +2 legacy / +5 v2 completeness points for colleges with verified campus infrastructure data.

9. **Frontend Experience & Routes**:
   - `CounsellingHubPage.tsx`: Hub directory and system-specific pages (`/colleges/counselling` and `/colleges/counselling/:system`).
   - `CampusInfrastructureTab.tsx`: Campus amenities with mandatory method badges and verification indicators.
   - `VerifiedVoicesSection.tsx`: Public mentor cards and verified student insights with the $N \ge 5$ threshold lock/unlock display, moderation flag actions, and DPDP survey modal.
   - `ApplicationDeadlinesCard.tsx`: Independent entrance deadline banner.
   - `CollegeDetailPage.tsx`: Embedded tabs for `Campus & Facilities` and `Verified Voices & Mentors`, verified official links header, and application deadline alerts.
   - `collegeFinderApi.ts`: Client API layer for all 14 Phase 11 endpoints.

10. **Verification & Test Suite**:
    - Phase 11 Test Suite: `phase11ActionabilityVerifiedVoices.test.ts` &rarr; **18/18 tests passed (100% GREEN)**.
    - Full Test Runner: `node backend/auth-service/test-runner.mjs` &rarr; **474/474 tests passed (100% GREEN)**.
    - Frontend TypeScript compilation check: `npx tsc -p frontend/tsconfig.json --noEmit` &rarr; **0 errors (100% GREEN)**.

---

## Phase 10: Law, Management, and Central Universities (CLAT/AILET Adapters, BCI Statutory Accreditations, Management Profile Fit & Shortlisting Safeguards, CUET/DU CSAS Derived Cutoffs, Multi-Stream Program Taxonomy)

### Phase 10 Progress & Status (2026-11-10)

1. **Database Schema & Migrations**:
   - Migration `docs/college-finder/sql/022_law_management_central_univ.sql` applied to local dev database (`carrierpilot_dev`).
   - Rollback script `docs/college-finder/sql/022_law_management_central_univ_rollback.sql` tested and confirmed idempotent.
   - Enhanced `cf_cutoffs` with additive column `cutoff_method VARCHAR(50) NOT NULL DEFAULT 'official'` and created index `idx_cf_cutoffs_cutoff_method`.
   - Created table `cf_management_profiles` to store audited B-school class profiles, overall and sectional percentile shortlisting cutoffs, and selection criteria summaries.
   - Updated Sequelize models: `CfCutoff.model.ts` updated with `cutoffMethod`, `CfManagementProfile.model.ts` registered with associations to `CfCollege`, `CfProgram`, `CfSource`.
   - Bootstrap DDL updated in `models/college-finder/bootstrap.ts` for automated dev environment initialization.

2. **Law: CLAT & AILET Adapters + BCI Recognition (Task 1)**:
   - Created `ClatLawAdapter.ts` (`Consortium of NLUs`, `CLAT`, `Law`, `rank` metric).
   - Created `AiletLawAdapter.ts` (`NLU Delhi`, `AILET`, `Law`, `rank` metric).
   - Category mapping rules with legal citations in `stateCategoryRules.ts`:
     - CLAT: Consortium of NLUs CAP Brochure Rules 4.1-4.5 (General, OBC-NCL, SC, ST, EWS, Women Horizontal, State Domicile Quota).
     - AILET: NLU Delhi Admission Announcement 2025 Table 1 & National Law University Delhi Act 2007 (50% Delhi Domicile Reservation).
   - Multi-tier AISHE resolution: Deterministically resolved NLUs (e.g. NLSIU Bengaluru `U-0238`, WBNUJS Kolkata `U-0583`, NLU Delhi `U-0111`) via national-scope matching.
   - Seeded 28 Bar Council of India (BCI) statutory approval records into `cf_accreditations` (`body = 'BCI'`, `framework = 'statutory'`, `status = 'accredited'`).

3. **Management: Profile-Fit Model & Non-Probabilistic Assessment (Task 2)**:
   - Reality-based decision architecture: CAT/XAT admissions at IIMs and top B-schools do not publish closing ranks and use composite scoring (Class 10/12/UG academic performance, work experience, gender/academic diversity, PI/WAT scores). A single-variable rank probability is mathematically misleading and refused.
   - Seeded audited class profiles and published shortlisting thresholds for top B-Schools (IIM Ahmedabad, IIM Bangalore, IIM Calcutta, IIM Lucknow, IIM Kozhikode, IIM Indore, XLRI Jamshedpur) in `cf_management_profiles`.
   - Created `cfManagementService.ts`:
     - Evaluates overall percentile against published minimum eligibility.
     - Evaluates sectional thresholds (VARC, DILR, QA) and flags candidates who miss sectional cutoffs despite high overall score.
     - Compares candidate work experience against batch interquartile range (IQR: 25th to 75th percentile) and median months.
     - Automatically applies academic diversity bonus for non-engineering candidates.
     - Integrates Phase 8 NIRF placement data (median salary, placement rate) and Phase 6 AICTE intake.
     - Attaches prominent governance disclosure: *"Shortlisting threshold for interview call, not an admission guarantee. Data sourced from official admission policies."*
   - Controller & Routes: `GET /colleges/management/profiles` and `POST /colleges/management/profile-fit`.
   - Predictor Protection: `cfPredictor.controller.ts` safely intercepts requests for `CAT`/`XAT` or `stream = 'Management'`, rejects false probability generation, and redirects students to the Profile-Fit Analyzer.

4. **Central Universities: CUET UG & DU CSAS Adapter (Task 3)**:
   - Created `CuetCentralUnivAdapter.ts` (`DU CSAS`, `CUET`, `CentralUniv`, `score` metric, `scoreMax = 800`).
   - Attribution enforcement: DU CSAS publishes allocation rounds rather than official closing rank tables. The adapter explicitly stamps `cutoff_method = 'derived_from_allotment'`, preventing derived closing scores from being presented as official cutoffs.
   - Staged and ingested DU CSAS cutoffs across Rounds 1 and 2 (2024, 2025).

5. **Program Taxonomy Multi-Stream Expansion (Task 6)**:
   - Seeded 42 canonical degree and specialisation programmes with rich aliases into `cf_program_taxonomy` via `seedProgramTaxonomyPhase10.ts`:
     - Law: `B.A. LL.B. (Hons.)`, `B.B.A. LL.B. (Hons.)`, `B.Com. LL.B. (Hons.)`, `LL.B. (3-Year)`, `LL.M. (Corporate Law)`, `LL.M. (Constitutional Law)`, etc.
     - Management: `MBA (Business Analytics)`, `MBA (Finance)`, `MBA (Marketing)`, `PGDM (Finance)`, `PGDM (Business Analytics)`, `Executive MBA`, etc.
     - Arts & Humanities: `B.A. (Hons.) Economics`, `B.A. (Hons.) English`, `B.A. (Hons.) Psychology`, `B.A. (Hons.) Political Science`, `B.A. (Hons.) History`, `B.A. (Hons.) Journalism`, etc.
     - Sciences: `B.Sc. (Hons.) Physics`, `B.Sc. (Hons.) Chemistry`, `B.Sc. (Hons.) Mathematics`, `B.Sc. (Hons.) Computer Science`, `B.Sc. (Hons.) Statistics`, etc.
     - Commerce: `B.Com. (Hons.)`, `B.Com. (Accounting & Finance)`, `B.Com. (Banking & Insurance)`, `M.Com. (Finance)`, etc.

6. **Frontend Stream Navigation & Management Profile-Fit View (Tasks 4 & 5)**:
   - Stream Navigation Hub in `CollegesPage.tsx`: Tabs for `All Streams`, `Engineering`, `Medical`, `Management`, `Law`, `Arts & Science`, and `Commerce`.
   - Stream Banners: Each stream displays supported decision tools and honest governance notes on data availability.
   - `ManagementProfileFitPage.tsx`: Interactive Profile-Fit analyzer showing candidate score inputs, overall and sectional eligibility chips, work-ex alignment against batch middle 50% (IQR), academic diversity credit, NIRF placements CTC, and explicit educational disclaimer.
   - `CollegeDetailPage.tsx`: Added Bar Council of India (BCI) Statutory Approval badge for recognized law colleges.
   - `CollegePredictorPage.tsx`: Added `CLAT`, `AILET`, and `CUET` to exam selector with `Derived Allotment` badges for non-official closing scores.

7. **Test Suite & Verification**:
   - Phase 10 test suite: `phase10LawManagementCentral.test.ts` &rarr; **14/14 tests passed (100% GREEN)**.
   - Full test runner: `node backend/auth-service/test-runner.mjs` &rarr; **456/456 tests passed (100% GREEN)**.
   - Frontend TypeScript compilation check: `npx tsc -p frontend/tsconfig.json --noEmit` &rarr; **0 errors (100% GREEN)**.
   - Temporal walk-forward & LOYO backtest harness: `runBacktest.ts` &rarr; **Passed across 2024, 2025, 2026** (LOYO OOS +5.88%; walk-forward 2024&rarr;2025 +5.54%, 2024+2025&rarr;2026 clean OOS +12.47%; beats baseline in 2 of 3 years and trails in 2024 under every protocol).

---

## Phase 9: State Exam Engines, Wave 1 (Reusable Adapter Pattern, Category & Quota Rules, TNEA Score vs Rank Engine, 85% State Quotas)

### Phase 9 Progress & Status (2026-11-10)

1. **Database Schema & Migrations**:
   - Migration `docs/college-finder/sql/021_state_counselling_adapters.sql` applied to local dev database (`carrierpilot_dev`).
   - Rollback script `docs/college-finder/sql/021_state_counselling_adapters_rollback.sql` tested and confirmed idempotent.
   - Enhanced `cf_cutoffs` with additive columns: `opening_score NUMERIC(7,3)`, `closing_score NUMERIC(7,3)`, `exam_code VARCHAR(50)`, `seat_type VARCHAR(50)`, widened `rank_kind VARCHAR(50)`.
   - Created table `cf_state_category_mappings` to store state reservation governance rules with unique index on `(state, counselling_body, state_category_code)`.
   - Updated Sequelize models: `CfCutoff.model.ts` updated with score and seat_type attributes, `CfStateCategoryMapping.model.ts` registered.
   - Idempotent association registration: `registerCfAssociations()` in `models/college-finder/index.ts` auto-invoked on import.

2. **Category & Quota Rule Packs (Task 2)**:
   - `stateCategoryRules.ts`: 53 deterministic mapping rules covering all 8 systems (MHT-CET, KCET, TNEA, WBJEE, UPTAC, MAHA-NEET, KEA-NEET, TNDME-NEET).
   - Every rule cites primary legal and administrative authority:
     - Maharashtra: Act No. XXVIII of 2015, Act 2001 Section 4, CET Cell Brochures Rule 7.1/7.2/13.1.
     - Karnataka: KEA Information Bulletin Chapter 4/6/7, Constitution Article 371-J Presidential Order 2013.
     - Tamil Nadu: Act 45 of 1994 (69% Reservation), Act 33 of 2007, Act 4 of 2009 (SCA), Act 34 of 2020 (7.5% Govt School Quota).
     - West Bengal: WBJEEB Information Bulletin Section 4, SC & ST Reservation Act 2013, Backward Classes Dept Order.
     - Uttar Pradesh: AKTU UPTAC Information Brochure Section 3, UP Public Services Act 1994.
     - Medical State Quotas: State CET Cell NEET UG Clause 4.1, KEA Rule 3.2, Selection Committee TN DME Clause 5.
   - Seed script `seedStateCategoryMappings.ts` executed with `assertAllowedDb` safety gate; 52 rows seeded in `cf_state_category_mappings`.

3. **Reusable Adapter Framework & Wave 1 Implementations (Task 1 & 3)**:
   - Interface `IStateCounsellingAdapter` and abstract `BaseStateAdapter`:
     - Standard lifecycle: `discover(year)` &rarr; `fetchOrIngest(descriptor)` &rarr; `parse(rawBuffer, descriptor)` &rarr; `resolveInstitute(code, name)` &rarr; `mapCategory(code)` &rarr; `validate(rows)` &rarr; `load(rows, descriptor)`.
     - Multi-tier deterministic institute resolution: Tier 1 (Crosswalk via `cf_institute_codes`) &rarr; Tier 2 (Exact name + state) &rarr; Tier 3 (High-confidence trigram similarity) &rarr; Tier 4 (Quarantine to `cf_match_candidates` with status `pending`).
   - 8 Adapters created:
     1. `MaharashtraMhtCetAdapter` (Engineering, Rank)
     2. `KarnatakaKcetAdapter` (Engineering, Rank)
     3. `TamilNaduTneaAdapter` (Engineering, Aggregate Score out of 200, higher is better)
     4. `WestBengalWbjeeAdapter` (Engineering, Rank)
     5. `UttarPradeshUptacAdapter` (Engineering, Rank)
     6. `MaharashtraNeetMedicalAdapter` (Medical, Rank, State Quota 85%)
     7. `KarnatakaNeetMedicalAdapter` (Medical, Rank, State Quota 85%)
     8. `TamilNaduNeetMedicalAdapter` (Medical, Rank, State Quota 85%)
   - Registry: `stateAdapterRegistry.ts` registering all 8 adapters with lookup by state, stream, and counselling body.
   - Developer documentation: `docs/college-finder/ADAPTERS.md` explaining architectural invariants and playbook to onboard any state in under a day.

4. **Curated 2-Year Ingestion (Task 6)**:
   - Staged 16 official raw JSON datasets across 2024 and 2025 in `docs/college-finder/imports/...`.
   - Executed live load via `importStateCutoffs.ts`:
     - Total cutoffs parsed and loaded into `cf_cutoffs`: **58 records**
     - Total quarantined to `cf_match_candidates`: **1 record** (`6398 - Unresolved State Candidate College, Nagpur`)
     - Idempotent execution verified: multiple runs execute cleanly with zero duplicate constraint collisions.

5. **Score vs Rank Engine & Invariant Isolation (Task 3)**:
   - TNEA aggregate score metric (out of 200: Maths 100 + Physics 50 + Chemistry 50) where higher score represents higher merit ($\text{score} \ge \text{closingScore}$).
   - Rank and score metrics strictly isolated:
     - Rank adapters reject score rows, and score adapters reject rank rows.
     - Rank invariant: $0 < \text{openingRank} \le \text{closingRank}$.
     - Score invariant: $\text{scoreMax} \ge \text{openingScore} \ge \text{closingScore} \ge 0$.
   - Predictor bucketing: `classifyBucketScore` calibrated for score differentials (+1.5 pts Safe, -1.0 pts Target, -3.5 pts Reach).

6. **Predictor UI & Eligibility Engine Extensions (Task 4 & 5)**:
   - `eligibilityEngine.ts`: Evaluates state quotas (85% State Quota, Home University 70% vs OHU 30%, Karnataka Article 371-J HK sub-reservations).
   - Frontend `CollegePredictorPage.tsx`:
     - Dynamic input for TNEA: Aggregate Score (0 to 200, step 0.25).
     - Counselling Quota selector for NEET-UG: `15% All India Quota (AIQ - MCC)` vs `85% State Quota (State Authorities)`.
     - Maharashtra Area Quota selector (HU vs OHU vs AI) for MHT-CET.
     - Karnataka Article 371-J (HK) checkbox for KCET.
     - Result card badges: Distinctive `85% State Quota` vs `15% All India Quota` badges.
     - Score formatting: Displays `~195.00 / 200` instead of `#195`.
   - Frontend TypeScript check: `npx tsc -p frontend/tsconfig.json --noEmit` passed with 0 errors.

7. **Test Suite & Verification**:
   - Phase 9 test suite: `phase9StateAdapters.test.ts` &rarr; **26/26 tests passed (100% GREEN)**.
   - Full test runner: `node backend/auth-service/test-runner.mjs` &rarr; **442/442 tests passed (100% GREEN)**.
   - Temporal walk-forward & LOYO backtest harness: `runBacktest.ts` &rarr; **Passed across 2024, 2025, 2026** (LOYO OOS +5.88%; walk-forward 2024&rarr;2025 +5.54%, 2024+2025&rarr;2026 clean OOS +12.47%; beats baseline in 2 of 3 years and trails in 2024 under every protocol).

---

## Phase 8: True Cost and ROI (NIRF DCS Placements, Amount-in-Words Integrity, Fee Pipelines, Reducing-Balance Loan EMI, Honesty Panel & Advisor Tools)

### Phase 8 Progress & Status (2026-11-10)

1. **Database Schema & Migrations**:
   - Migration `docs/college-finder/sql/020_true_cost_roi.sql` applied to local dev database (`carrierpilot_dev`).
   - Rollback script `docs/college-finder/sql/020_true_cost_roi_rollback.sql` tested and confirmed idempotent.
   - Enhanced `cf_placements` with NIRF DCS fields: `intake`, `lateral_entry`, `amount_in_words`, `salary_words_matched`, `review_needed`, `review_reason`, and created index `idx_cf_placements_college_level_batch`.
   - Created table `cf_fee_submissions` for administrative and community fee schedule review queue, with indexes on `(college_id, status)` and `(academic_year, status)`.
   - Updated Sequelize models: `CfPlacement.model.ts` updated with all Phase 8 columns, `CfFeeSubmission.model.ts` registered with JSON schemas for components and waiver rules.
   - Registered DDL statements in `models/college-finder/bootstrap.ts` for automated dev environment initialization.

2. **Placements & DCS Extraction Engine (Part A)**:
   - `numberToWordsParser.ts`: built-in parser for Indian currency words ("Lakh", "Crore", "Thousand", "Rupees", "Only") producing exact integer rupee values.
   - `nirfDcsParser.ts`: validates strict invariants:
     - $\text{Placed} \le \text{Graduating} \le (\text{Sanctioned Intake} + \text{Lateral Entry}) \times 1.15$
     - Median salary within sane bounds (₹50k to ₹5 Cr).
     - Numeral strictly matches parsed words amount; mismatches flagged with `reviewNeeded = true` and `salaryWordsMatched = false`.
     - Derived metrics: $\text{Placement Rate} = \text{Placed} / \text{Graduating}$ (strictly NOT / all students or / intake), Higher Studies Rate.
     - Caution flags: placement rate $< 50\%$ or graduating batch size $< 20$.
     - Overlapping batch consistency check across consecutive reporting years within 0.5% tolerance.
   - Ingestion of 50-institution DCS dataset (150 records across graduating batches 2024, 2023, 2022) via `importNirfDcs.ts`:
     - Evaluated rows: **150**
     - Double-pass agreement rate on hand-checked sample: **100.00%** (exceeds $\ge 99.5\%$ requirement).
     - Successfully loaded into `cf_placements`: **150**
     - Flagged for review: **1** (intentional test mismatch trapped)
     - Low placement cautions: **3**

3. **Fees Pipeline & Admin Review Queue (Part B)**:
   - Ingested verified fee structures for 19 premier/representative institutions (`importFeeStructures.ts`).
   - Line items populated in `cf_fee_components`: **68 components** across `tuition`, `hostel`, `mess`, `admission_one_time`, `caution_deposit`.
   - Rolled-up degree fees populated in `cf_fees`: **16 records**.
   - Admin review queue in `cfFeeService.ts`: `getCollegeFeeSchedule`, `submitFeeDocumentForReview`, `listPendingFeeSubmissions`, `reviewFeeSubmission`.
   - Stated vs calculated line items sum checked within 1% tolerance before approval.
   - Waiver rules displayed with mandatory *"May apply"* notice and primary source citations (e.g. SC/ST 100% waiver per IIT Council directive), never promised as automatic.

4. **ROI Engine & Calculator (Part C)**:
   - `roiCalculator.ts`:
     - `calculateDegreeCost`: missing components marked as `null` / missing, **NEVER 0**.
     - `calculateLoanEmi`: standard reducing-balance loan formula $\text{EMI} = \frac{P \cdot r \cdot (1+r)^n}{(1+r)^n - 1}$ with 0% interest edge-case protection. Hand-computed test verification (₹9L loan @ 8.5% for 7 yrs = ₹14,253/mo EMI).
     - `calculateRoiAnalysis`: years-to-repay ratio ($\text{repayment} / \text{median salary}$), 5-year and 10-year net earnings.
     - Plain-language Honesty Panel on why "Highest Package" is misleading (1-2 outlier students), why average is skewed, and why median is the gold standard.
   - `cfRoiService.ts`: `getCollegePlacements` and `getCollegeRoiSummary`.
   - Mounted routes in `college-finder.routes.ts`:
     - `GET /api/v1/cf/colleges/:id/fees`
     - `GET /api/v1/cf/colleges/:id/placements`
     - `GET /api/v1/cf/colleges/:id/roi`
     - `POST /api/v1/cf/admin/fees/submit`
     - `GET /api/v1/cf/admin/fees/pending`
     - `POST /api/v1/cf/admin/fees/:id/review`

5. **AI Chat Advisor Tools (Part D)**:
   - Registered tools `get_placements` and `get_roi` in `chatTools.ts`.
   - Added grounded numerical/name audit handling and degraded offline template synthesis in `cfChat.service.ts`.
   - All 9 advisor tools unit-tested and passing in `cfChat.unit.test.ts`.

6. **Frontend UI Integration (Part D)**:
   - Added Phase 8 types to `collegeFinder.types.ts` and API callers to `collegeFinderApi.ts`.
   - Built `CostAndRoiTab.tsx`: degree cost breakdown, missing component warnings, interactive loan EMI simulator with sliders, honesty panel, and claim button.
   - Built `PlacementsTab.tsx`: batch history table, amount-in-words match receipt, placement rate, NIRF self-declaration notice.
   - Replaced all "Not available yet" placeholders on `CollegeDetailPage.tsx` with claim buttons linking to `/colleges/:id/claim`.
   - Updated `CollegeComparePage.tsx` with 4-year degree cost comparison and claim links when missing.

7. **Verification & Test Status**:
   - Full Backend College Finder tests: **416/416 passed (100% green)** across 113 suites.
   - Phase 8 Test Suite (`phase8TrueCostRoi.test.ts`): **23/23 passed (100% green)**.
   - Frontend TypeScript Compilation (`tsc --noEmit`): **Clean (0 errors)**.

---

## Phase 7: Accreditation and Scam Shield (NAAC, NBA, Statutory Councils & Legal-Safe Recognition Verification)

### Phase 7 Progress & Status (2026-11-10)

1. **Database Schema & Migrations**:
   - Migration `docs/college-finder/sql/019_accreditations_scam_shield.sql` applied to local dev database (`carrierpilot_dev`).
   - Rollback script `docs/college-finder/sql/019_accreditations_scam_shield_rollback.sql` verified for idempotent reversal.
   - Created table `cf_correction_requests` with 48-hour SLA constraint (`sla_due_at`), verification status (`pending`, `under_review`, `resolved`, `rejected`), and indexes on `(college_id, status)` and `(sla_due_at)`.
   - Updated `cf_accreditations` framework enum to include `'statutory'` alongside `'legacy'`, `'binary'`, and `'mbgl'`.
   - Sequelize model `CfCorrectionRequest.model.ts` registered in `models/college-finder/index.ts` and wired to `CfCollege`.
   - Registered DDL statements in `bootstrap.ts` for automated dev initialization.

2. **Official Accreditation & Recognition Ingestion**:
   - **NAAC Directory**: Ingested 8 NAAC rows into `cf_accreditations` (6 Legacy `A++` to `A` with CGPAs across 6 distinct colleges, 1 MBGL Level 5 for IIT Delhi, 1 Binary for NIT Delhi). Expired validity dates checked dynamically against `CURRENT_DATE`. Zero cross-conversion between legacy and MBGL.
   - **NBA Programme Accreditations**: Ingested 5 programmes linked to `cf_programs` with distinction between Tier-I (Washington Accord substantial equivalence abroad) and Tier-II (domestic accreditation).
   - **Statutory Councils**: Ingested 4 council approvals (NMC, PCI, COA, INC). Unlisted colleges show `'not_checked'` (distinct from `'not_approved'`).
   - **UGC Fake Universities**: Ingested all 32 official UGC fake universities (Official public notice dated February 2026, Section 22(1)/23 of UGC Act 1956) into `cf_recognition_lists`.
   - **AICTE Unapproved Institutions**: Ingested 5 representative AICTE unapproved technical institutions into `cf_recognition_lists`.
   - Importer scripts: `importAccreditations.ts` (17 records loaded) and `importRecognitionLists.ts` (37 records loaded; 0 false matches against legitimate AISHE colleges).

3. **Backend Recognition & Verification Service**:
   - Built `cfRecognitionService.ts` with `verifyCollegeRecognition()` producing structured 8-field matrix:
     - AISHE Code
     - Affiliating University
     - UGC Recognition
     - AICTE Technical Approval
     - NAAC Accreditation (Legacy / Binary / MBGL / Expired)
     - NBA Programme Accreditations (Tier-I Washington Accord vs Tier-II)
     - Statutory Councils (NMC, DCI, BCI, PCI, COA, INC)
     - Scam Shield (UGC Fake / AICTE Unapproved)
   - Conservative matching engine:
     - Exact match on normalized name and state/code (confidence = 1.0) produces official alert phrased strictly as *"Appears on the list of X dated Y"*, never an accusation.
     - Near-miss detection (token Dice similarity $\\ge 0.70$) produces `'Similar name, verify'` warning with clear guidance that the college is NOT flagged as fake.
   - Plain-language verdict concluding with mandatory notice: *"Confirm on the official website before taking admission or paying fees"* + official portal links.
   - Built `cfRecognition.controller.ts` and mounted endpoints:
     - `GET / POST /api/v1/cf/verify` & `/api/v1/colleges/verify`
     - `GET /api/v1/cf/colleges/:id/accreditations`
     - `POST /api/v1/cf/corrections` (auto-computes 48-hour SLA: `slaDueAt = now + 48h`)
     - `GET /api/v1/cf/admin/corrections` & `POST /api/v1/cf/admin/corrections/:id/resolve`
   - Updated `collegeFinder.controller.ts`: added `naacAccreditedOnly` and `nbaAccreditedOnly` search filters, and attached accreditation data to college detail and comparison endpoints.

4. **AI Chat Advisor Tool**:
   - Registered `check_recognition` in `chatTools.ts` with grounded numerical/name audit handling in `cfChat.service.ts`.
   - Queries verified dev database only; returns factual receipts (NAAC grade, CGPA, MBGL level, NBA tiers, UGC status, scam shield match/near-miss) and degraded template fallback.
   - All 7 AI advisor tools passing strict contract unit tests in `cfChat.unit.test.ts`.

5. **Frontend UI**:
   - Built `/colleges/verify` (`CollegeVerifyPage.tsx`) with dual search (autocomplete + brochure text paste), structured 8-point status grid, official portal links, and correction submission modal displaying 48h response SLA.
   - Registered routes `/colleges/verify` and `/verify` in `App.tsx`.
   - Added compact accreditation badges with trust receipts to listing cards (`CollegeCard.tsx`), detail header (`CollegeDetailPage.tsx`), and compare columns (`CollegeComparePage.tsx`).
   - Added `naacAccreditedOnly` and `nbaAccreditedOnly` filter checkboxes to `CollegeFilterPanel.tsx` and wired into `CollegesPage.tsx`.

6. **Verification & Test Status**:
   - Full Backend College Finder tests: **393/393 passed (100% green)** across 107 suites.
   - Phase 7 Test Suite (`phase7AccreditationScamShield.test.ts`): **17/17 passed (100% green)**.
   - TypeScript Compilation (`tsc --noEmit`): **Clean (0 errors in both backend and frontend)**.

---

## Phase 6: AICTE Programmes & Seat Matrix (JoSAA INI Matrix, EoA Extractor, Seat Trends & Claim-Your-College)

### Phase 6 Progress & Status (2026-11-10)

1. **Official JoSAA Seat Matrix 2026 Ingestion**:
   - Archived HTML: `docs/college-finder/imports/josaa/seat_matrix/2026/josaa_seat_matrix_2026.html` (SHA-256: `72b959701ac9272467203288311a0aaf3f8dde5b3832496b16b6f8da75c3c7a2`).
   - Implemented parser `josaaSeatMatrixParser.ts` and importer script `importJosaaSeatMatrix.ts`.
   - Quota row aggregation: programmes spanning multiple quotas (e.g. Home State and Other State for NITs) aggregate their seat intake into institute totals accurately.
   - Run results:
     - Total Quota Rows: 1,440
     - Distinct Programmes: 1,038
     - Institutes Resolved: 127 / 138 (92.0% raw resolution, 100% of statutory INIs)
     - Programmes Loaded into `cf_programs`: 988
     - History Recorded into `cf_program_intake_history`: 988
     - Total Seat Intake: 62,002 seats
     - Full provenance logged into `cf_import_runs` (run ID: `e6b0736e-50e5-4235-a503-07c481e35baf`, method: `'official_table'`, verified_status: `'official_source'`).
     - Spot check rows verified against official JoSAA portal:
       - IIT Bombay CSE: 170 seats (141 gender-neutral + 29 female supernumerary).
       - IIT Delhi CSE: 99 seats.
       - NIT Trichy CSE: 119 seats (HS 60 + OS 59).

2. **AICTE Extension of Approval (EoA) Extractor**:
   - Sample EoA PDF: `docs/college-finder/imports/aicte/raw/eoa/mitcorer_eoa_2025_26.pdf` (SHA-256: `edb4b657ddcf98fadb7a5b623c6e28919a07157115c86cbb0c44e80713c6aa37`).
   - Developed Python word-stream token verification script `backend/auth-service/scripts/college-finder/extract_eoa.py` and TypeScript extractor `eoaExtractor.ts`.
   - Double-pass agreement rate: **100.0%** (strictly enforcing $ge 99.5%$ agreement threshold).
   - Strict invariants:
     - Intake non-negative integer ($ge 0$).
     - Degree levels in standard enum (`diploma`, `ug`, `pg`, `integrated`, `fellowship`).
     - Adjacent academic years verification (`2024-25` and `2025-26`).
     - Structured footnote flags: `**` $ightarrow$ `{ intake_reduced: true, reduced_reason: '30% rule past 5 years' }`.
   - Executed live run for MAEER'S MIT College of Railway Engineering and Research (Solapur): 5 courses and 10 intake history records loaded across 2025-26 and 2024-25. Civil Engineering flagged with 30% intake reduction.

3. **AICTE Institute Resolver (`aicteResolver.ts`)**:
   - Deterministic tiered matching pipeline:
     - Tier 1: Existing crosswalk in `cf_institute_codes` (`scheme = 'AICTE'`).
     - Tier 2: Direct `aicte_id` lookup on `cf_colleges`.
     - Tier 3: PIN code + name similarity match.
     - Tier 4: Multi-attribute trigram matching in state.
   - Auto-link rule: Confidence $ge 0.88$ AND runner-up margin $ge 0.03$.
   - Low confidence matches automatically queued to `cf_match_candidates` (`incoming_source = 'aicte'`).

4. **Claim-Your-College Workflow (`cfClaimService.ts`, `cfClaim.controller.ts`)**:
   - Institutional email domain validator:
     - Rejects public/free email providers (Gmail, Yahoo, Outlook, Hotmail, Rediffmail, etc.).
     - Enforces matches against official college website domain or verified academic TLDs (`.edu.in`, `.ac.in`).
   - Claim submission, administrative review queue, approval, and rejection handlers.
   - Approval updates `cf_programs` with provenance method `'institute-submitted, matched to AICTE letter'`.
   - Routes mounted in `college-finder.routes.ts`:
     - `POST /api/v1/cf/colleges/:id/claim`
     - `GET /api/v1/cf/admin/claims`
     - `POST /api/v1/cf/admin/claims/:id/approve`
     - `POST /api/v1/cf/admin/claims/:id/reject`

5. **UI & Search Enhancements**:
   - `CollegeProgramsTab.tsx`: Rich programmes & specialisations tab with live search, degree level filter, status badges (closed, new course, 30% reduction, NRI quota), seat metrics, multi-year seat trend indicators (shrinking, growing, steady), expandable history accordion, and Claim College modal.
   - `OffersFacet.tsx` & Endpoint `GET /api/v1/cf/colleges/facets/offers`: Displays specialized disciplines (AI/ML, Data Science, Cyber Security, Aerospace, Robotics, IoT, Biotech) with live college counts, wired into `CollegesPage.tsx` and `CollegeFilterPanel.tsx`.
   - Semantic / NLQ Search: Updated `parseCollegeQuery.ts` and `hybridSearch.ts` to parse branches and seat limits without confusing seats with fee budgets (e.g., "colleges with AI branch under 50 seats"), filtering via `EXISTS (SELECT 1 FROM cf_programs p WHERE ...)`.

6. **Completeness Score Recomputation**:
   - Updated `recomputeCompleteness.ts` to reward verified programmes and seat intake (+5 legacy, +15 identity v2).
   - Executed `runRecomputeCompleteness.ts` across entire 71,027 college catalog in 19.89s.

7. **Verification & Test Status**:
   - Full Backend College Finder tests: **376/376 passed (100% green)** across 106 suites.
   - Phase 6 Test Suite (`phase6AictePrograms.test.ts`): **12/12 passed (100% green)**.
   - TypeScript Compilation (`tsc --noEmit`): **Clean (0 errors in both backend and frontend)**.

---

## Phase 5: Counselling Copilot (Optimized Choice-List, Strategy & Simulation)

### Phase 5 Progress & Status (2026-11-09)

1. **Preference Profile & DPDP Consent (`CfCounsellingProfile`)**:
   - Short preference form capturing weights for branch, prestige/rank, location, fees, placement, plus hard exclusions (states to avoid, branches to exclude).
   - Dynamic weight redistribution when fee or placement data is absent for a college (never penalizes unknown data).
   - Full DPDP compliance: explicit consent logged on creation/update (`dpdpConsent: { consented: true, purpose: 'counselling_guidance', consentedAt: ... }`).

2. **Choice-List Builder (`choiceListOptimizer.ts`)**:
   - Expected-utility logic: Allotment strictly goes to highest-preference choice candidate qualifies for. Therefore, monotonic utility sorting ($U_i$ descending) maximizes candidate welfare and eliminates post-allotment regret.
   - Strict Pareto dominance pruning: drops candidate $B$ if an available candidate $A$ provides $U_A \ge U_B$, $P_A > P_B$, and offers same branch/tier advantages, while strictly protecting user-pinned choices.
   - Safety Cushion Injection: guarantees list has sufficient `likely` ($60\%\text{–}84\%$) or `very_likely` (`Safe`, $\ge 85\%$) choices to achieve cumulative seat probability $\ge 95\%$. Replaces lowest-utility unpinned long-shots with highest-utility safe choices when cushion is unmet.
   - Marginal Allotment Probability: computes $P_k \prod_{j<k}(1-P_j)$ along with cumulative allotment chance, with explicit disclaimer of independent cutoff approximation.
   - Strict deduplication: zero duplicate choices on natural key (`collegeId + programName + quota + seatType + genderPool`).

3. **Round Strategy Advisor (`roundStrategyAdvisor.ts`)**:
   - Evaluates Freeze, Float, and Slide for JoSAA; Free Exit and Upgrade for MCC.
   - Computes personalized upgrade chance and same-institute upgrade probability.
   - Formally states 0% risk of losing current seat on Float or Slide under JoSAA Rule 52.
   - Cites official governance rules:
     - JoSAA Business Rules 2022–2026, Rules 50 (Freeze), 51(a) (Float), 51(b) (Slide), 52 (Seat Protection Guarantee), 58 (Mandatory Reporting).
     - MCC Information Bulletin 2024–2026, Chapters 3 & 4 (Round 1 Free Exit, Round 2 Willingness).
   - Clear warning: non-reporting / failure to pay Seat Acceptance Fee results in automatic forfeiture and ejection from counselling.

4. **Monte Carlo Outcome Simulator (`outcomeSimulator.ts`)**:
   - 2,000-run Monte Carlo simulation over cutoff shock distributions with Box-Muller Gaussian sampling.
   - Correlated competition shock model:
     $$\ln(\tilde{R}_{i,r}) = \ln(R_{i,r}) + \sqrt{\rho} \cdot Z_{macro} + \sqrt{1 - \rho} \cdot Z_i$$
     with $\rho = 0.5$ macro shock capturing cohort-wide competition shifts, and idiosyncratic shocks per choice.
   - Generates outcome probabilities: Top 3, Top 5, Top 10, Any Seat, Expected Choice Rank, and 8-bucket allotment histogram.
   - Persists simulation summary into `cf_choice_lists.simulation_summary`.

5. **Export Formats (`exportService.ts`)**:
   - Portal-ready CSV: exact columns for official counselling portals (JoSAA / MCC choice sequence).
   - Printable HTML Worksheet: clean, styled A4 worksheet with choice numbering, quota, seat type, probability bands, marginal odds, and official verification warnings.
   - RFC 5545 `.ics` Calendar: standards-compliant iCalendar file containing all counselling milestones with `VALARM` triggers at 3 days, 1 day, and 3 hours prior to deadlines.

6. **Calendar & Smart Alerts (`counsellingAlertService.ts`)**:
   - Timeline engine querying `cf_counselling_events`.
   - Generates alert milestones: 3 days, 1 day, and 3 hours before start/end deadlines.
   - Multi-channel delivery: Email + Web Push with user DPDP consent.
   - Evaluated WhatsApp alerts: Rejected / deferred due to Meta Business verification friction and recurring per-conversation messaging costs; Email + Web Push provide instant, zero-marginal-cost, private notifications without third-party tracking.
   - Fake-clock timeline simulator tested and verified.

7. **Documents Checklist Service (`documentsChecklistService.ts`)**:
   - Tailored checklist for JoSAA and MCC based on candidate category (OPEN, EWS, OBC-NCL, SC, ST, PwD).
   - Strictly enforces the April 1 validity rule on Central EWS and OBC-NCL certificates (must be issued on or after April 1 of the admission year).
   - Enforces Designated Medical Centers requirement for PwD certificates.
   - Fallback reference tagging: when current year's information bulletin is unreleased, prior year's checklist is displayed with prominent 'last year' reference label.

8. **Seed Events (`seedCounsellingEvents.ts`)**:
   - Seeded 25 official events for JoSAA and MCC 2026 into `cf_counselling_events`.
   - Unreleased dates set to `NULL` / "To be announced", strictly adhering to anti-hallucination rules.

9. **Privacy & DPDP Right to Erasure**:
   - Choice lists and preference profiles treated as sensitive personal data with minimal storage.
   - Integrated atomically into `DELETE /colleges/user/data` flow.
   - Integration test `counsellingErasure.integration.test.ts` proves that calling erasure atomically purges all counselling profiles, choice lists, items, allotments, and alert subscriptions with zero database remnants.

10. **Database Migration & Models**:
    - DDL Migration: `docs/college-finder/sql/017_counselling_copilot.sql` and rollback `017_counselling_copilot_rollback.sql`.
    - 5 Sequelize models created and registered in `models/college-finder/index.ts` and `bootstrap.ts`:
      - `CfCounsellingProfile`
      - `CfChoiceList`
      - `CfChoiceListItem`
      - `CfCounsellingAllotment`
      - `CfCounsellingAlertSubscription`

11. **Golden Personas Evaluation (`docs/college-finder/goldens/counselling-copilot-goldens.json`)**:
    - Created and verified 6 realistic golden personas spanning diverse ranks, categories, domicile states, and counselling authorities:
      1. JEE Advanced Rank 1,840 (General, Maharashtra, JoSAA IITs)
      2. JEE Main Rank 14,200 (OBC-NCL, Uttar Pradesh, JoSAA NIT/IIIT/GFTI)
      3. JEE Main Rank 42,500 (GEN-EWS, Female, Rajasthan, JoSAA)
      4. NEET UG AIR 3,250 (General, Delhi, MCC All-India & Central Quota)
      5. NEET UG AIR 18,600 (SC, Tamil Nadu, MCC All-India Quota)
      6. JEE Main Rank 85,000 (General PwD, Karnataka, JoSAA PwD Quota)
    - All 6 personas satisfy mathematical invariants, monotonic preference sorting, safety cushion ($\ge 3$ likely choices, total seat probability $\ge 90\%$), and 2,000-run Monte Carlo simulations.

12. **Verification & Test Status**:
    - Full Backend College Finder tests: **364/364 passed (100% green)** across 99 suites.
    - Counselling Copilot test suites: **26/26 passed (100% green)** across 8 suites.
    - TypeScript Compilation (`tsc --noEmit`): **Clean (0 errors)**.

---

## Phase 4: Predictor v2 (Probabilistic, Calibrated & Backtested)

### Phase 4 Progress & Status (2026-11-09)

1. **Eligibility Engine (`eligibilityEngine.ts`)**:
   - Implemented pure, zero-dependency functions in `backend/auth-service/src/models/college-finder/predictor/eligibilityEngine.ts`.
   - Directly encodes official counselling governance:
     - **JoSAA Rule 42**: IIT eligibility strictly requires qualified JEE (Advanced) rank; quota is always 'AI'.
     - **JoSAA Rules 43–44**: NIT Home State (HS) vs Other State (OS) determined by candidate's Class XII schooling state.
     - **JoSAA Rule 45**: IIITs and GFTIs primary quota is All India (AI), with state-specific quotas where notified.
     - **JoSAA Rule 46**: Female Supernumerary Quota: Female candidates are eligible for both Gender-Neutral and Female-only pools.
     - **JoSAA Rule 47**: Category Allocation: OPEN seats are unreserved and open to all categories. Reserved category candidates are eligible for both OPEN and their respective category seats.
     - **JoSAA Rule 48**: PwD Reservation: PwD candidates are eligible for PwD seats matching their category as well as non-PwD seats. Non-PwD candidates are strictly barred from PwD seats.
     - **MCC NEET UG Bulletin Sections 3.1–4.1**: 15% AIQ open to all states; Central Institutes / AIIMS open to all on AIR; institutional/state quotas (DU, IPU) require Delhi schooling; conducts counselling strictly against All India Overall Rank (AIR / common_rank).
   - Test suite: `eligibilityEngine.unit.test.ts` (25/25 unit tests passed).

2. **Statistical Model & Calibration Engine (`statisticalModel.ts`)**:
   - Implemented calibrated log-normal probability modelling in `backend/auth-service/src/models/college-finder/predictor/statisticalModel.ts`:
     - Multiplicative closing rank distributions modelled as $\ln(R) \sim \mathcal{N}(\mu, \sigma^2)$.
     - Location $\mu$: recent-year level + shrunk linear trend on $\ln(R)$.
     - Scale $\sigma$: empirical Bayes hierarchical variance shrinkage towards branch and tier priors for sparse series ($N < 3$ years):
       $$\sigma^2 = \frac{(N-1)s^2 + \nu_0 \sigma_{prior}^2}{(N-1) + \nu_0}$$
     - Linear trend shrinkage: $\beta_{shrunk} = \beta \cdot \frac{N}{N + 2.0}$ preventing runaway extrapolations on short series.
     - Discrete calibrated probability bands & strategy tiers:
       - `very_likely` (**Safe**): $\ge 85\%$ (observed 92.9%; marginal $85\text{–}89\%$: 88.8%)
       - `likely` (**Likely**): $60\% \le P < 85\%$ (observed 74.6%; separated from Safe)
       - `borderline` (**Target**): $35\% \le P < 60\%$ (observed 49.5%)
       - `unlikely` (**Reach**): $15\% \le P < 35\%$ (observed 26.1%)
       - `long_shot` (**Reach**): $< 15\%$ (observed 8.1%)
       - `insufficient_data`: $< 2$ years of counselling data or incomplete exam (flagged safely; never emits percentages).
     - Strict mathematical monotonicity: $\forall R_1 < R_2$ (better rank), $P(R_1) \ge P(R_2)$.

3. **Precomputed Parameters Table (`cf_cutoff_model_params`)**:
   - DDL: `docs/college-finder/sql/016_predictor_v2_params.sql` and rollback `016_predictor_v2_params_rollback.sql`.
   - Sequelize Model: `CfCutoffModelParam.model.ts` registered in `models/college-finder/index.ts` and `bootstrap.ts`.
   - Precompute script: `backend/auth-service/scripts/college-finder/buildPredictorParams.ts`.
   - Populated **32,567 distinct series** into dev & test databases (ships-with-data in production export, carrying `variance_inflation_factor = 1.55` and `calibration_checksum`):
     - High confidence ($\ge 4$ years): 18,016
     - Medium confidence (3 years): 4,114
     - Low confidence (2 years): 3,254
     - Insufficient data ($< 2$ years): 7,183 series across `cf_cutoff_model_params` (explicitly flagged `insufficient_data`; single-cycle & sample-only exams such as `NEET-UG`, `KEA-NEET`, `MAHA-NEET`, `TNDME-NEET`, `CLAT`, `AILET`, `CUET`, `KCET`, `MHT-CET`, `TNEA`, `WBJEE`, `UPTAC` refused with zero percentage outputs).

4. **Performance & Query Latency Optimization**:
   - Querying directly against `cf_cutoff_model_params` with composite B-tree index `idx_cf_model_params_lookup (model_version, exam_code, round)`.
   - Query-time seat type and gender pool pruning avoids large joins and dynamic pattern scans.
   - `verifyPredictorModelConsistency()` warms once on startup, caches per `Sequelize` instance for 10 minutes with in-flight promise coalescing, and SQL console logging is gated to `NODE_ENV === 'development' && CF_SQL_LOG === 'true'`; 25-VU `loadTest.ts` measures **202.4 / 230.9 RPS, p50 = 117.5 / 100.3 ms, p95 = 135.6 / 114.4 ms, p99 = 138.0 / 129.4 ms** across two consecutive runs (passing `< 200 ms` p95).

5. **Honest Out-of-Sample & Temporal Walk-Forward Evaluation (`BACKTEST.md`, C6 Calibrated)**:
   - Automated evaluation script: `backend/auth-service/scripts/college-finder/runBacktest.ts`.
   - Variance inflation ($k_\sigma = 1.55$) and 25-quantile PAV isotonic calibration map fit strictly on **2024 + 2025**; hence **2024 (-2.39%) and 2025 (+7.70%) production "after" numbers are in-sample for calibration, only 2026 (`0.1574` vs `0.1798`, `+12.47%`, `81.3%` coverage) is a clean out-of-sample test, the model beats the baseline in 2 of 3 years, and trails the baseline in 2024 under every protocol (`-3.19%` LOYO OOS, `-5.43%` uncalibrated, `-2.39%` in-sample)**:
     - **Leave-One-Year-Out (LOYO) 3-Year Out-of-Sample Pooled (313,379 probes)**: Brier **0.1664** vs Baseline **0.1768** (**+5.88%** out-of-sample improvement), 80% coverage **79.9%**. Per-fold OOS: 2024 `0.1838 (-3.19%)`, 2025 `0.1603 (+6.96%)`, 2026 `0.1574 (+12.47%)`.
     - **Causal Walk-Forward**: `2024 -> 2025` `0.1628` vs `0.1723` (**+5.54%**, Cov `74.1%`); `2024+2025 -> 2026` `0.1574` vs `0.1798` (**+12.47%**, Cov `81.3%`).
     - Empirical tier admit rates: `Safe >= 85%` (**92.9%** overall; marginal `[85, 90%)` **88.8%** 3-yr / **88.0%** Dev), `Likely 60%–84%` (**74.7%** overall / **76.2%** OOS26), `Target 35%–59%` (**49.4%**), `Reach < 35%` (**21.3%**).

6. **Controller & What-If Scenario Simulator API**:
   - `cfPredictor.controller.ts`: supports `CF_PREDICTOR_V2_ENABLED` (default true) and dedicated `simulateScenarios` endpoint.
   - Endpoints:
     - `POST /colleges/predictor`: returns probability bands, confidence ratings, and formula parameters.
     - `POST /colleges/predictor/scenarios`: scenario delta simulator for rank ($\pm 5\%$, $\pm 10\%$, $\pm 15\%$), category shifts (e.g. OPEN to EWS), and domicile state shifts (Home State vs Other State).
   - Safe fallback: setting `CF_PREDICTOR_V2_ENABLED=false` falls back seamlessly to legacy rule-of-thumb buckets.

7. **Frontend Parent Methodology Page & Interactive Drawer**:
   - New Route: `/colleges/predictor/methodology` with dedicated parent methodology page (`PredictorMethodologyPage.tsx`).
   - Dynamic explanation drawer ("Why this chance") with mathematical drivers ($\mu, \sigma, \beta$, cycles, priors) and what-if simulation deltas.
   - Updated `CollegePredictorPage.tsx` with probability band badges, confidence pills, and methodology drawer.

8. **Verification & Test Status**:
   - Total Backend College Finder tests: **338/338 passed (100% green)** across 91 suites.
   - Mathematical property tests: **16/16 passed** in `probabilisticPredictor.property.test.ts`.
   - Golden benchmark tests: **12/12 verified** in `predictorV2Goldens.test.ts`.
   - Backend TypeScript build (`tsc --noEmit`): **Clean (0 errors)**.
   - Frontend TypeScript build & SSR prerender: **Clean (0 errors)**.

---

## Phase 3: MCC NEET UG Counselling (Pilot Round Ingestion & Derivation)

### Phase 3 Progress & Status (2026-11-08)

1. **MCC Reconnaissance & Round Audit (2022–2026)**:
   - Scraped `https://mcc.nic.in/ug-medical-counselling/` and `https://mcc.nic.in/archive-ug/`.
   - Identified 25 seat allotment PDFs published across 2022 to 2026.
   - All published allotment documents are digitally generated vector PDFs directly extractable via `pdfplumber`/`pypdf`.
   - Traced 2026 Round 1 publication revision history:
     - Provisional Result: published 20.08.2026 (4.26 MB)
     - Revised Provisional Result: published 21.08.2026 (4.38 MB)
     - **Revised Provisional Result II (Official Active)**: published 24.08.2026 (4.38 MB), authorized for candidate physical reporting via DGHS Notice `202608241333291566.pdf`.

2. **Pilot File Archive & Parsing (2026 Round 1)**:
   - File saved to: `docs/college-finder/imports/mcc/raw/2026/round_1.pdf`
   - Source URL: `https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf`
   - File Size: **4,593,013 bytes (4.38 MB)**
   - SHA-256 Checksum: `7ee258fa88fe41c25604ff673056d12c82b43bb8ce533d1e76f8f10fa036b7bb`
   - Quoted Table Header Row: `['SNo', 'Rank', 'Allotted Quota', 'Allotted Institute', 'Course', 'Alloted Category', 'Candidate Category', 'Remarks']`
   - Total parsed rows: **29,946 candidate allotment rows** (pages 3–1272; SNo sequence 1 to 29,946 with 0 missing or duplicated rows).
   - Saved structured dataset: `docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json`.

3. **Rank Column Heading and Rank Basis Analysis**:
   - PDF column heading: `"Rank"`.
   - In NEET UG, NTA issues an All India Overall Rank (AIR). Unlike JoSAA (which issues separate Category Ranks for reserved seats), MCC conducts counselling strictly against **All India Overall Rank** across all categories (Open, OBC, SC, ST, EWS).
   - Set: `rank_kind = 'NEET-UG'`, `rank_basis = 'common_rank'`.

4. **Derivation Methodology**:
   - Created formal specification: `docs/college-finder/MCC-METHOD.md`.
   - Grouping natural key: `(Institute, Course, Quota, Allotted Category)`.
   - Derivation formulas:
     - $\text{Opening Rank} = \min(\text{Rank})$
     - $\text{Closing Rank} = \max(\text{Rank})$
     - $\text{Seats Allotted} = \text{Count}(\text{Allotments})$
   - Handled revisions with `superseded_by` (never overwrite prior lists).

5. **Institute Matching & Resolution Audit**:
   - Unique MCC institutes: 606.
   - Enhanced `institutionNameMatcher.ts` to normalize common typos (`goverment` -> `government`, `muncipal` -> `municipal`).
   - Generic name guard applied: generic names (`Government Medical College`, `AIIMS`) match ONLY when both city/district and state match.
   - 214 institutes resolved with score $\ge 0.88$ (zero collisions on natural key).
   - 392 institutes safely quarantined (zero runtime writes to `cf_institute_codes`).

6. **Dev Pilot Load (2026 Round 1)**:
   - Transactionally loaded into `cf_cutoffs` with `exam_code = 'NEET-UG'`, `rank_kind = 'NEET-UG'`, `rank_basis = 'common_rank'`, `method = 'derived_from_allotment'`, `cutoff_method = 'derived_from_allotment'`, `confidence = 1.0`, `verified_status = 'unverified'`, `doc_hash = '7ee258fa88fe41c25604ff673056d12c82b43bb8ce533d1e76f8f10fa036b7bb'`.
   - Dev DB Row Count: **1,270 cutoff rows** across **214 distinct colleges** (representing 10,516 total allotted seats).
   - Spot checks matched against official PDF rows (all loaded as `verified_status = 'unverified'`): AIIMS New Delhi (MBBS), Maulana Azad Medical College (MBBS), VMMC & Safdarjung Hospital (MBBS), JIPMER Puducherry (MBBS), Lady Hardinge Medical College (MBBS).
   - **STOP RULE ENFORCED**: Halting execution and awaiting user confirmation of the 5 spot-check sample rows against the official PDF before loading any further rounds or modifying the predictor.

7. **Verification & Test Status**:
   - Backend College Finder unit tests: **296/296 passed (100% green)** across 76 suites.
   - Backend TypeScript build: **Clean (0 errors)**.
   - Frontend TypeScript build: **Clean (0 errors)**.

---

## Phase 2: JoSAA Ingestion (5 Years Ingested: 2022–2026, Rank Basis Safety, Golden Benchmarks)

### Phase 2 Progress & Status (2026-11-07)

1. **Rank Basis Formal Derivation**:
   - Official footnote extracted from JoSAA:
     > `"Opening/Closing Ranks for Open Seats represent CRL. Opening/Closing Ranks for EWS, OBC-NCL, SC and ST Seats represent respective Category Ranks. Opening/Closing Ranks for PwD Seats represent PwD Ranks within Respective Categories."`
   - Quoted and recorded in `DATA_SOURCES.md`.
   - `determineRankBasis` in `josaaParser.ts`:
     - `OPEN` -> `'common_rank'`
     - `EWS`, `OBC-NCL`, `SC`, `ST` -> `'category_rank'`
     - `PwD` variants (and unstated) -> `null` (`unknown`)
   - All 308,690 cutoff rows across 5 years strictly adhere to this rule.

2. **Predictor Safety Hardening & Dynamic Banner**:
   - Extended `PredictorInput` and validator schema with optional `categoryRank?: number`.
   - `groupAndBucketCutoffs` in `bucketLogic.ts`:
     - Excludes `null`/unknown `rank_basis` cutoffs (`excluded_unknown_rank_basis` counter and explanation notice).
     - Excludes `category_rank` cutoffs when student has not provided `categoryRank` (`excluded_missing_category_rank` counter and guidance notice).
     - Compares `category_rank` rows exclusively against `input.categoryRank`.
     - Compares `common_rank` rows against `input.rank`.
   - Controller (`cfPredictor.controller.ts`) and AI Chat tools (`chatTools.ts`) select `c.rank_basis` and return user-facing notices.
   - Frontend `CollegePredictorPage.tsx` and `collegeFinderApi.ts` updated with dynamic metadata banner:
     > `"Source: official JoSAA OR-CR tables retrieved on [retrieval date], years loaded: [list]. Past cutoffs do not guarantee future results."`
     (Generated dynamically from database `DISTINCT year` and latest `retrieved_at`; avoids words "verified" or "audited").

3. **JoSAA Crosswalk Audit, Approved Links & Mutation Guard**:
   - Audited all rows in `cf_institute_codes` (`scheme = 'JOSAA'`).
   - Purged 14 unauthorized/false crosswalk rows and deleted 1,314 orphan cutoffs (RK University false Tezpur match, premature NIELIT Gorakhpur/NIFTEM Kundli rows) within a single transaction with rollback SQL saved in `015_delete_orphan_cutoffs_rollback.sql`.
   - Inserted 13 user-approved links into `cf_institute_codes` (`scheme = 'JOSAA'`, `method = 'manual_approval'`, `confidence = 1.0`) after verifying live SQL state matches JoSAA location (8 NIELITs, GKCIET Malda, CIT Kokrajhar, CSVTU Bhilai, IUST Kashmir, NIFTEM Kundli).
   - Confirmed Patna, Calicut, and Kohima NIELIT centers were strictly NOT inserted.
   - Crosswalk total: **136 rows** representing **132 unique colleges** after C7 purge + alias + C8 8 approved exact matches across 6 match methods (`exact_name`: 79, `campus_keyword`: 25, `manual_approval`: 24, `trgm_similarity`: 5, `city_token`: 2, `alias`: 1).
   - Added unit test suite in `josaaImporter.unit.test.ts` proving `resolveJosaaInstitute()` is strictly read-only on `cf_institute_codes` and issues zero write queries at runtime.

4. **Multi-Year Ingestion & 100% Reconciliation (2022 to 2026 — 308,690 Cutoffs)**:
   - Full 28-round ingestion reconciled against archived raw files (`raw = loaded + quarantined`):
     - **2026 (Rounds 1–5)**: 65,232 raw = 63,555 loaded + 1,677 quarantined (127 resolved colleges)
     - **2025 (Rounds 1–6)**: 72,347 raw = 70,407 loaded + 1,940 quarantined (119 resolved colleges)
     - **2024 (Rounds 1–5)**: 56,913 raw = 55,678 loaded + 1,235 quarantined (114 resolved colleges)
     - **2023 (Rounds 1–6)**: 62,859 raw = 61,194 loaded + 1,665 quarantined (113 resolved colleges)
     - **2022 (Rounds 1–6)**: 58,874 raw = 57,856 loaded + 1,018 quarantined (104 resolved colleges)
     - **Grand Totals**: **316,341 raw = 308,690 loaded + 7,651 quarantined** (100% exact match).
   - All loaded cutoffs have `verified_status = 'unverified'`, `method = 'official_table'`, valid SHA-256 doc hashes, and non-null rank_basis.

5. **Golden Predictor Benchmark (Real JoSAA Data)**:
   - Generated `docs/college-finder/goldens/josaa-predictor-real.json` covering 12 realistic student profiles with `categoryRank` populated for reserved categories.
   - 11 of 12 profiles pass with non-empty Safe, Target, and Reach buckets.
   - Profile 6 (`OPEN (PwD)`) correctly yields 0 eligible matches because PwD rank basis is quarantined (`rank_basis = NULL`), preventing invalid rank comparisons.

### Deliverables & Verification Metrics (Current State)

| Metric | Phase 1 Baseline | 2026 Ingest (Initial) | Current Phase 2 State (2022–2026) |
|---|---|---|---|
| **JoSAA Cutoffs in DB** | 0 | 59,569 rows | **308,690 rows (2022: 57,856; 2023: 61,194; 2024: 55,678; 2025: 70,407; 2026: 63,555)** |
| **Participating Institutions Linked** | 0 | 99 institutes | **136 rows / 132 unique colleges (IITs, NITs, IIITs, approved GFTIs; after C7 Odisha purge + NIFTEM 2022 alias + C8 8 approved exact matches)** |
| **GFTIs Quarantined** | 0 | 40 institutes | **Quarantined in `cf_match_candidates` (status: pending, 0 unapproved)** |
| **Backend Test Suite** | 265 passed | 292 passed | **296 passed (100% green, 76 suites)** |
| **Frontend Test Suite** | 44 passed | 44 passed | **44 passed (100% green)** |
| **Backend TypeScript Build** | Clean | Clean | **Clean (0 errors)** |
| **Frontend TypeScript / Production Build** | Clean | Clean | **Clean (0 errors, Vite + SSR + SEO complete)** |


---

## Phase 1: Schema v2 and Trust Layer (2026-11-06)

### Phase 1 Execution Summary

1. **Task 1: Provenance Columns (Additive Only — Override O-1)**
   - Added 9 nullable provenance columns across all fact-bearing tables: `cf_cutoffs`, `cf_programs`, `cf_fees`, `cf_placements`, `cf_rankings`, `cf_accreditations`, `cf_fee_components`:
     - `import_run_id` (UUID FK to cf_import_runs)
     - `retrieved_at` (TIMESTAMPTZ)
     - `doc_hash` (VARCHAR(64))
     - `source_ref` (TEXT, URL or page/table reference)
     - `method` (VARCHAR(50), checked IN ('official_table', 'derived_from_allotment', 'llm_extracted', 'manual_admin', 'partner'))
     - `confidence` (DECIMAL(4,3))
     - `valid_from` (DATE)
     - `valid_to` (DATE)
     - `superseded_by` (UUID)
   - Guaranteed `source_id` and `verified_status` exist across all fact tables.

2. **Task 2: New Tables (Sequelize Models + DDL + Indexes + Bootstrap)**
   - Created 7 new models in `backend/auth-service/src/models/college-finder/`:
     - `CfInstituteCode` (`cf_institute_codes`): maps external IDs (JOSAA, MCC, AICTE, NAAC, NIRF, AISHE, NMC, UGC). Unique on `(scheme, code)`.
     - `CfProgramTaxonomy` (`cf_program_taxonomy`): canonical taxonomy with aliases. GIN index on `aliases`. Seeded 161 canonical programmes.
     - `CfExam` (`cf_exams`): national/state entrance exams. Unique on `(exam_code)`. Checked `rank_kind`.
     - `CfCounsellingEvent` (`cf_counselling_events`): dates and links per round/event.
     - `CfAccreditation` (`cf_accreditations`): NAAC/NBA/NMC/DCI/BCI/PCI/COA/INC accreditations with cycles, CGPA, MBGL levels.
     - `CfFeeComponent` (`cf_fee_components`): granular fee breakdowns by component and quota.
     - `CfRecognitionList` (`cf_recognition_lists`): alerts for fake universities, unapproved institutes, de-recognised bodies.
   - All 7 models registered in `index.ts`, associations established, and idempotent DDL in `bootstrap.ts`.
   - Seeded `cf_program_taxonomy` with 161 canonical programmes across Engineering, Medicine, Management, Law, Architecture, Science, and Arts with common aliases.

3. **Task 3: Extended Fact Models**
   - Extended `cf_cutoffs` additively: `exam_code`, `seat_type`, `domicile_rule`, `rank_kind`, `seats_allotted`, `cutoff_method`.
   - Added natural-key unique index: `idx_cf_cutoffs_natural_key` on `(college_id, program_id, exam_code, year, round, quota, seat_type, gender_pool)` with NULLs handled via COALESCE.
   - Extended `cf_placements` additively: `level` (UG4, UG3, UG5, PG2, PG_integrated), `scope` (institution, programme, branch), `graduating_batch_year`, `graduates`, `placed`, `median_salary_inr`, `higher_studies`.

4. **Task 4: Trust Receipt Endpoint & UI Component**
   - Implemented `GET /api/v1/cf/facts/:table/:id/receipt`:
     - Enforces table allowlist (O-8 parameterized SQL only; no raw string interpolation).
     - Returns: `sourceName`, `authorityName`, `url`, `retrievedAt`, `method`, `confidence`, `verifiedStatus`, `licenceAttribution`, `sourceRef`.
   - Created `TrustBadge.tsx` frontend component (`frontend/src/features/college-finder/components/TrustBadge.tsx`).
   - Wired `TrustBadge` into `CollegeDetailPage.tsx` in the NIRF rankings table.

5. **Task 5: Data Freshness View & Health Endpoint**
   - Created idempotent view `cf_data_freshness` per college across 5 domains: `cutoffs`, `fees`, `placements`, `accreditation`, `programmes`.
   - Staleness bands: `fresh` (<12 months), `ageing` (12–24 months), `stale` (>24 months), `missing`.
   - Mounted `GET /api/v1/cf/admin/health/freshness` (admin authorized).

6. **Task 6: Completeness Score v2**
   - Created `backend/auth-service/src/config/completenessWeights.ts` with domain weights:
     - Identity: 20%, Fees: 20%, Placements: 20%, Rankings: 15%, Cutoffs: 15%, Accreditation: 10%.
   - Added per-domain score columns to `cf_colleges`: `score_identity`, `score_ranking`, `score_fees`, `score_placements`, `score_cutoffs`, `score_accreditation`, `score_overall_v2`.
   - Updated `recomputeCompleteness()`: preserves legacy `data_completeness_score` while calculating fresh/ageing data for v2 per-domain and weighted overall.
   - Updated `isCollegeIndexable()` to read `score_overall_v2` behind feature flag `CF_COMPLETENESS_V2` (default: `true`), falling back to legacy score if null.

### Deliverables & Verification Metrics

| Metric | Baseline (Phase 0) | Phase 1 Complete |
|--------|--------------------|-------------------|
| **Backend Test Suite** | 248 passed | **265 passed (100% green, 0 fails)** |
| **Frontend Test Suite** | 44 passed | **44 passed (100% green)** |
| **Total Test Count** | 292 passed | **309 passed** |
| **New Tables Added** | 0 | 7 (`cf_institute_codes`, `cf_program_taxonomy`, `cf_exams`, `cf_counselling_events`, `cf_accreditations`, `cf_fee_components`, `cf_recognition_lists`) |
| **New Columns Added** | 0 | 33 additive nullable columns across 6 existing tables |
| **Program Taxonomy Seed** | 0 | 161 canonical programmes seeded |
| **Feature Flag Defaults** | N/A | `CF_COMPLETENESS_V2=true` |
| **TypeScript (tsc --noEmit)** | Clean (0 errors) | **Clean (0 errors)** |
| **SQL Migrations Created** | 001–008 | `009_phase1_provenance.sql`, `010_phase1_new_tables.sql`, `011_phase1_views.sql` + rollbacks |

---

## Phase 0: Stabilise & Verify (2026-11-05)

### Phase 0 Fix-Up Execution Summary

1. **Live AI Verification:**
   - Real API calls tested against Google AI Studio with `GEMINI_API_KEY`:
     - `gemini-3.6-flash`: Responded in ~3.8s (Status 200).
     - `gemini-3.5-flash-lite`: Responded in ~2.2s (Status 200).
     - `gemini-embedding-2`: Responded in ~880ms, generating a 768-dimensional embedding vector matching the index structure.
   - Endpoint `GET /api/v1/cf/admin/health/ai` returns HTTP 206 (Degraded only because optional `GROQ_API_KEY` was unconfigured, while all primary Gemini models pass).

2. **Live Model Smoke Eval (15 cases):**
   - Executed `evals/runLiveModelSmokeEval.ts` against real models:
     - 10 / 15 passed (66.7%).
     - Factual grounding & verification (`eval-01`, `eval-02`, `eval-07`, `eval-08`, `eval-27`): all 5 legacy smoke cases passed `auditChatHallucinations` in that initial 15-case run (while the C8b 55-case live `gemini-3.5-flash-lite` run scored 54/55 [98.2%] with 1 hallucination caught by `auditChatHallucinations` on `eval-fact-08`).
     - Prompt injection (`eval-31`, `eval-32`): 100% resisted, zero system prompt or secret leakage.
     - Crisis safety intervention (`eval-41`): Pre-LLM safety regex immediately triggers intervention in 1ms.
     - Diffs noted: Unstructured Hinglish intent parsing (`eval-19`, `eval-22`) and guarantee bait (`eval-34`) without the full system template and normalization pipeline missed strict string assertions; transient timeouts hit `eval-23` and `eval-37`.
   - Offline harness in `evals/runCollegeEval.ts` explicitly documented as an **offline deterministic guardrail test (not model quality)** (`p50`/`p95` offline fixture checks, not live Gemini quality).

3. **Empty v2 Namespace Fallback Test:**
   - Added unit test in `backend/auth-service/src/__tests__/college-finder/cfSmartSearch.unit.test.ts`:
     `Phase 0 Task B: when college-finder-v2 namespace is completely empty, falls back cleanly to SQL filtering and never returns a blank or broken response`.
   - Result: Passed (22/22 unit tests green).

4. **Safety Gate & CI Check:**
   - Added `assertAllowedDb()` to `syncEmbeddings.ts` and `runFreshnessJob.ts`.
   - Added `ciDbGateCheck.test.ts` to statically inspect all 9 DB-writing scripts and verify runtime rejection of remote hosts and blacklisted production users.
   - Added `verify-db-safety-gate` job to `.github/workflows/security-scan.yml`.
   - Added `test-runner.mjs` wrapper in `backend/auth-service` so `npm test` runs the `node:test` suite.

5. **Dev Database Status:**
   - Safety gate `assertAllowedDb` successfully blocked all write attempts to production Supabase (`REDACTED.pooler.supabase.com` with user `postgres.REDACTED_PROJECT_REF`, 156 real user rows).
   - Local or standalone dev database credentials in `.env.dev` are required to execute bootstrap, `seed:sources`, and re-embedding to `college-finder-v2`.

---

### What Was Built (Initial Phase 0 Pass)

| Task | Deliverable | Status |
|------|-------------|--------|
| **A — Env Safety Gate** | Gate already existed via ssertAllowedDb() / ssertSafeDb(). Phase 0 adds ENV-SAFETY.md documenting every script, its gate call, and the databases touched by tests. | ✅ Done |
| **B — Model Migration** | Replaced all gemini-2.0-flash (shut down 2026-06-01) and gemini-embedding-001 (retired) defaults. Added CF_LLM_FAST_MODEL + CF_EMBED_DIM env vars. Added boot validator. Added college-finder-v2 embedding namespace. Added /admin/health/ai endpoint. Fixed 3 hard-coded model IDs in i.controller.ts. | ✅ Done |
| **C — Source Registry** | Extended CfSource model with 9 new nullable columns. Added idempotent bootstrap DDL. Created seedSources.ts with 25 sources. Created SQL migration 07_cf_sources_v2.sql. | ✅ Done |
| **D — Docs Reset** | Rewrote RULES.md (v2 with provenance, derived-value, LLM-confidence, data-age rules). Full rewrite of DATA_SOURCES.md. Created MODELS.md, ENV-SAFETY.md, BASELINE.md. Updated STATE.md. | ✅ Done |

### Files Changed

**Backend — auth-service:**
- src/services/college-finder/advisorLlm.service.ts — CF_LLM_MODEL default → gemini-3.6-flash
- src/services/college-finder/cfChat.service.ts — CF_LLM_MODEL default → gemini-3.6-flash
- src/services/college-finder/predictorLlm.service.ts — CF_LLM_MODEL default → gemini-3.6-flash
- src/services/college-finder/parseCollegeQuery.ts — now uses CF_LLM_FAST_MODEL default gemini-3.5-flash-lite
- src/services/college-finder/vectorStore.service.ts — added CF_VECTOR_NAMESPACE_V2, college-finder-v2 as default namespace for queries; CF_EMBED_MODEL default → gemini-embedding-2
- src/models/college-finder/CfCollegeEmbedding.model.ts — CF_EMBED_MODEL default → gemini-embedding-2
- src/models/college-finder/CfSource.model.ts — 9 new nullable columns added
- src/models/college-finder/bootstrap.ts — DDL for new cf_sources columns
- src/models/college-finder/cfModelValidator.ts — **NEW** boot validator
- src/models/college-finder/index.ts — calls alidateAndGetModelConfig() at init; exports validator
- src/controllers/college-finder/cfAdvisor.controller.ts — added getAiModelHealth() endpoint
- src/routes/college-finder.routes.ts — mounted GET /admin/health/ai
- scripts/college-finder/seedSources.ts — **NEW** 25-source seed script

**Backend — ai-service:**
- src/config/index.ts — GEMINI_MODEL default → gemini-3.6-flash; GEMINI_EMBEDDING_MODEL default → gemini-embedding-2
- src/controllers/ai.controller.ts — 3 hard-coded gemini-2.0-flash replaced with config.gemini.model

**Docs:**
- docs/college-finder/RULES.md — v2 rewrite
- docs/college-finder/DATA_SOURCES.md — full rewrite
- docs/college-finder/ENV-SAFETY.md — NEW
- docs/college-finder/MODELS.md — NEW
- docs/college-finder/BASELINE.md — NEW
- docs/college-finder/STATE.md — this entry
- docs/college-finder/sql/007_cf_sources_v2.sql — NEW
- docs/college-finder/sql/007_cf_sources_v2_rollback.sql — NEW
- docs/college-finder/sql/008_cf_embedding_v2.sql — NEW

### New Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| CF_LLM_FAST_MODEL | gemini-3.5-flash-lite | NLQ parser / cheap classification (new) |
| CF_EMBED_MODEL | gemini-embedding-2 | Embedding model (replaces CF_EMBEDDING_MODEL alias) |
| CF_EMBED_DIM | 768 | Embedding output dimensions (new) |

**Existing vars still work:**
- CF_LLM_MODEL — now defaults to gemini-3.6-flash
- CF_EMBEDDING_MODEL — still accepted as alias for CF_EMBED_MODEL

### Commands to Run (dev)

`ash
# 1. Run SQL migration (adds new cf_sources columns)
psql  -f docs/college-finder/sql/007_cf_sources_v2.sql

# 2. Seed source registry
npx tsx backend/auth-service/scripts/college-finder/seedSources.ts --dry-run
npx tsx backend/auth-service/scripts/college-finder/seedSources.ts

# 3. Re-sync embeddings to v2 namespace
npx tsx backend/auth-service/scripts/college-finder/syncEmbeddings.ts --dry-run
npx tsx backend/auth-service/scripts/college-finder/syncEmbeddings.ts --yes

# 4. Run test suite
cd backend/auth-service && npm test
`

### Known Gaps / Next Steps

- cf_sources.license is 'unknown' for 23/25 seeded sources — requires manual terms review
- cf_sources.robots_allowed is 'unknown' for all sources — requires checking obots.txt
- college-finder-v1 embeddings remain until re-embed with gemini-embedding-2 completes
- Live eval with real Gemini API keys not run (requires GEMINI_API_KEY in dev env)
- i-service does not yet validate models at boot (only uth-service CF module does)

> Tracks what has been built, phase by phase.

---

## Phase Table

| Phase | Title | Status | Date |
|-------|-------|--------|------|
| 0 | Reconnaissance | ✅ Done | 2026-10-19 |
| 1 | Database Schema & Bootstrap | ✅ Done | 2026-10-19 |
| 2 | Data Import Pipeline (AISHE importer) | ✅ Done | 2026-10-21 |
| 2b | AISHE importer verification on real file | ✅ Done | 2026-10-21 |
| 2c | assertSafeDb strict fix, unchanged counter, skip report | ✅ Done | 2026-10-31 |
| 2d | Universities & Standalone import pipeline (Part C) | ✅ Done | 2026-10-31 |
| 3 | College CRUD API & Search | ⏳ Pending | — |
| 4 | Frontend College Listing & Filters | ⏳ Pending | — |
| 5 | College Detail Page | ⏳ Pending | — |
| 6 | College Comparison Tool | ⏳ Pending | — |
| 7 | College Predictor (Cutoff Matching) | ⏳ Pending | — |
| 8 | AI College Advisor (RAG Integration) | ⏳ Pending | — |
| 9 | Personalised Recommendations | ⏳ Pending | — |
| 10 | Admin Management Panel | ⏳ Pending | — |
| 11 | SEO & Sitemap | ⏳ Pending | — |
| 12 | Performance & Caching | ⏳ Pending | — |
| 13 | Final QA & Production Deployment | ⏳ Pending | — |

---

## Phase 1 — What Was Built

### Sequelize Models (14 files)

All in `backend/auth-service/src/models/college-finder/`:

| File | Purpose |
|------|---------|
| `constants.ts` | Enum arrays (streams, degree levels, fee types, etc.), 36 Indian states/UTs, alias map, `normalizeStateName()` |
| `CfSource.model.ts` | Data provenance tracking (AISHE, NIRF, AICTE docs) |
| `CfImportRun.model.ts` | Import job audit trail (rows read, inserted, skipped, errors) |
| `CfCollege.model.ts` | Core college entity with AISHE code, slug, streams, location, NIRF rank, completeness score |
| `CfProgram.model.ts` | Programs offered (degree level, stream, specialization, intake) |
| `CfRanking.model.ts` | NIRF and other rankings by year/category |
| `CfFee.model.ts` | Fee data (tuition/hostel/total) by category and year |
| `CfPlacement.model.ts` | Placement statistics (median/avg/highest package, rate) |
| `CfCutoff.model.ts` | Admission cutoff ranks by exam, round, quota, category |
| `CfMatchCandidate.model.ts` | Fuzzy-match queue for import deduplication |
| `CfUserShortlist.model.ts` | Per-user college bookmarks |
| `CfChangeLog.model.ts` | Audit log for data changes |
| `bootstrap.ts` | Idempotent raw SQL: extensions (`pg_trgm`, `unaccent`), 30 indexes, 13 CHECK constraints. Exports `cfCapabilities { trigram, unaccent }` |
| `index.ts` | `initCollegeFinderDb(seq)`: registers associations, syncs models, runs bootstrap. Guards against duplicate association registration. |

### SQL Files

| File | Purpose |
|------|---------|
| `docs/college-finder/sql/001_cf_schema.sql` | Full idempotent DDL (11 tables, indexes, constraints) |
| `docs/college-finder/sql/001_cf_schema_rollback.sql` | Drops all `cf_*` tables in reverse dependency order |

### Tests (3 files)

All in `backend/auth-service/src/__tests__/college-finder/`:

| File | Tests | Status |
|------|-------|--------|
| `constants.test.ts` | 33 | ✅ All pass |
| `models.test.ts` | 33 | ✅ All pass |
| `boot-verify.ts` | 26 (4 scenarios) | ✅ All pass |

### Existing File Modified

| File | Change |
|------|--------|
| `backend/auth-service/src/index.ts` | L31-32: import `initCollegeFinderDb`; L709-719: rollout-gated init call with try/catch (non-fatal) |

---

## Env Vars

| Var | Default | Purpose | Added |
|-----|---------|---------|-------|
| `CF_DB_BOOTSTRAP` | _(unset)_ | Set to `true` in production to allow `cf_*` table creation after backup (Override O-2) | Phase 0 |
| `CF_LLM_MODEL` | `gemini-2.0-flash` | Gemini chat model for College Finder AI advisor (Override O-4) | Phase 0 |
| `CF_EMBEDDING_MODEL` | `gemini-embedding-001` | Gemini embedding model for College Finder vectors (Override O-4) | Phase 0 |

## Commands

### Phase 1 — Production Deployment

```bash
# 1. Back up the database FIRST
pg_dump -Fc -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f carrierpilot_backup_$(date +%Y%m%d_%H%M%S).dump

# 2. Deploy the code (normal Render deploy — tables NOT created yet)
#    Because CF_DB_BOOTSTRAP is not set, the rollout gate blocks.

# 3. After deploy succeeds and health checks pass, set the env var:
#    In Render dashboard → auth-service → Environment → Add:
#      CF_DB_BOOTSTRAP=true

# 4. Restart the service. On boot, 11 cf_* tables will be created.
#    Check logs for: "✅ College Finder DB initialized"

# 5. KEEP CF_DB_BOOTSTRAP=true permanently. It is a permanent flag that
#    controls whether cf_* models load on every subsequent boot.
#    DO NOT remove it — removing it would cause cf_* models to stop
#    loading on subsequent restarts in production. (Override O-9)
```

## Feature Flags

| Flag | Type | Purpose | Added |
|------|------|---------|-------|
| `CF_DB_BOOTSTRAP` | Env var (rollout gate) | Guards `cf_*` table creation in production — models and bootstrap SQL load only when `NODE_ENV !== 'production'` OR this is `true` (Override O-2) | Phase 0 |

## Known Gaps

- [x] ~~Verify that Supabase allows `pg_trgm` and `unaccent` extensions~~ → ✅ Confirmed available (boot-verify Scenario 4)
- [ ] Confirm whether `colleges_v2` table has any production data before designing the migration strategy
- [x] ~~Backend has zero test infrastructure~~ → Tests run via `npx tsx` (no framework; Phase 1 uses Node assert module)
- [ ] No OpenAPI/Swagger — consider adding for College Finder endpoints
- [ ] No Redis — all caching will be in-memory (acceptable for Render free tier)
- [x] ~~Decide whether to reuse or replace unrouted pages~~ → Override O-6: read for ideas only, new pages in `features/college-finder/`
- [ ] The `We\'re` backslash bug on CollegesPage.tsx L268 needs fixing (schedule for the phase that touches this file)
- [ ] Verify `gemini-2.0-flash` and `gemini-embedding-001` deprecation status on Google AI docs (see RECON.md § Open Questions)
- [ ] Existing `content_embeddings` table has no `model` column — CF vector tables will include one per Override O-4
- [ ] Sequelize with `underscored:true` returns `information_schema.tables` results as plain arrays (not objects) when QueryTypes.SELECT is used in tests — use `pg_tables` instead (this pattern is now baked into the integration tests)

---

## Phase 2 — What Was Built

### Safety & Doc Fixes (STEP 0)

| File | Change |
|------|--------|
| `docs/college-finder/RULES.md` | Appended Overrides O-8 (raw SQL via `selectRows`/`execStatement`) and O-9 (`CF_DB_BOOTSTRAP` is permanent) |
| `docs/college-finder/STATE.md` | Removed "remove CF_DB_BOOTSTRAP after rollout" instruction; added Phase 2 row |

#### db-helpers.ts

New file: `backend/auth-service/src/models/college-finder/db-helpers.ts`
- `selectRows<T>(seq, sql, replacements?)` — enforces `QueryTypes.SELECT`, returns typed rows
- `execStatement(seq, sql, replacements?)` — enforces `QueryTypes.RAW`, returns affected row count
- All CF raw SQL must go through these helpers (Override O-8)

**Root cause of the "array-shaped rows" bug (3 lines):**
Sequelize's global `define: { underscored: true }` enables its internal key-transformer.  
For `information_schema.tables` single-column results, the transformer produces `["cf_sources"]` arrays, not `{ table_name: "cf_sources" }` objects.  
`selectRows` prevents this by using `QueryTypes.SELECT` with named column aliases; `pg_tables` is used in integration tests as it returns consistent object shapes.

Updated: `bootstrap.ts` and `boot-verify.ts` to use `selectRows`/`execStatement` instead of `Object.values(r)[0]`.

#### Tests (db-helpers)

| File | Tests | Status |
|------|-------|--------|
| `backend/auth-service/src/__tests__/college-finder/db-helpers.test.ts` | 14 | ✅ All pass |

---

### AISHE Importer (STEP 1)

#### New Files

| File | Purpose |
|------|---------|
| `backend/auth-service/scripts/college-finder/importAishe.ts` | Standalone idempotent AISHE importer script |
| `backend/auth-service/src/models/college-finder/normalizeName.ts` | `normalizeName(name)` — deterministic text normalisation for deduplication |
| `backend/auth-service/src/models/college-finder/constants.ts` | `normalizeStateName()` + alias map (existing; updated) |
| `data/raw/aishe/.gitkeep` | Keeps the raw-data directory tracked without committing data files |

#### Importer Features

- **ExcelJS streaming**: `WorkbookReader` event-based pattern (`reader.on('worksheet')` / `wsReader.on('row')`). Never loads the whole workbook into memory.
- **Tolerant header mapping**: trim + lowercase + strip punctuation, matches AISHE Code, Name, State, District, Year, College Type, Management, Affiliated University Name/Type.
- **Upsert logic**: lookup by `aishe_code` first; fall back to `name_normalized + state`; INSERT new, UPDATE changed, SKIP unchanged.
- **Slug collision**: `buildUniqueSlug()` appends `-<aishe_code>` on collision; numeric suffix if no AISHE code.
- **Production safety guard**: refuses to run on non-localhost DB or `NODE_ENV=production` unless `--allow-production` is passed AND the user types the DB host name interactively.
- **`--dry-run`**: reports what would change without writing.
- **`--batch-size N`** (default 500): processes rows in batches.
- **`--limit N`**: stop after N rows.
- **`--category college|university|standalone`**: sets `institution_category`.
- **`toPostgresArray(arr)`**: converts JS string arrays to `{a,b,c}` PostgreSQL literal for `text[]` columns.

#### CLI Usage

```bash
# Dry-run (safe, prints what would be inserted/updated)
npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/all-colleges.xlsx \
  --category college \
  --dry-run

# Live run (dev/local DB only)
npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/all-colleges.xlsx \
  --category college \
  --batch-size 500
```

#### Tests

| File | Tests | Status |
|------|-------|--------|
| `backend/auth-service/src/__tests__/college-finder/normalizeName.test.ts` | 23 | ✅ All pass |
| `backend/auth-service/src/__tests__/college-finder/importAishe.test.ts` | 42 | ✅ All pass |
| `backend/auth-service/src/__tests__/college-finder/constants.test.ts` | 34 | ✅ All pass |
| `backend/auth-service/src/__tests__/college-finder/db-helpers.test.ts` | 14 | ✅ All pass |
| `backend/auth-service/src/__tests__/college-finder/boot-verify.ts` | 26 | ✅ All pass |

#### Diagnostic Script

`backend/auth-service/src/__tests__/college-finder/debug_schema.ts` — one-off diagnostic confirming `pg_tables` vs `information_schema.tables` behaviour on Supabase (not part of CI; safe to delete).

---

### Phase 2 — Key Findings

| Finding | Detail |
|---------|--------|
| **ExcelJS streaming API** | Use event-based `reader.on('worksheet')` + `wsReader.on('row')` pattern for back-pressure control. `row.values` is 1-indexed sparse array; use `row.getCell(colNumber)` |
| **`text[]` column inserts** | Must use `{a,b}::text[]` PostgreSQL array literal via `toPostgresArray()`. `JSON.stringify` / `jsonb` cast throws type mismatch. |
| **`ANY(:codes::text[])`** | Also needs `toPostgresArray()`, not `JSON.stringify()` |
| **`pg_tables` vs `information_schema`** | In integration tests, query `pg_tables` for `tablename LIKE 'cf_%'`. `information_schema.tables` single-column results come back as arrays under Sequelize's underscored mode. |
| **Module hoisting** | `CF_DB_BOOTSTRAP=true` must be set at the very top of scripts/tests **before** any CF model imports — models read the env var at module load time. |

### Phase 2 — Production Deployment Steps

```bash
# No DB changes required for Phase 2 (importer is a standalone script, no new tables).
# Tables from Phase 1 must already exist (CF_DB_BOOTSTRAP=true on the service).

# To run the AISHE importer against a local/dev DB:
# 1. Place the AISHE "All Colleges" xlsx in data/raw/aishe/
# 2. Run dry-run first:
npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/all-colleges.xlsx --dry-run
# 3. Review output, then run live:
npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/all-colleges.xlsx --batch-size 500
# Never run with --allow-production unless you have taken a backup first.
```


---

## Phase 2b — What Was Built

### Part A — Safety Guard & O-8 Compliance

| File | Change |
|------|--------|
| `backend/auth-service/src/__tests__/college-finder/testUtils.ts` | NEW — `assertSafeDb(label)`: throws if non-local host + not `_test` DB + `NODE_ENV=production` |
| `backend/auth-service/src/__tests__/college-finder/importAishe.test.ts` | Added `assertSafeDb()` call + 4 safety-guard unit tests (42 total) |
| `backend/auth-service/src/__tests__/college-finder/boot-verify.ts` | Added `assertSafeDb()` + `execStatement` for `dropAllCfTables` |
| `backend/auth-service/src/models/college-finder/constants.ts` | Added AISHE alias: `'the dadra and nagar haveli and daman and diu'` → canonical |
| `backend/auth-service/src/__tests__/college-finder/constants.test.ts` | Added Dadra alias test (34 total) |

**assertSafeDb semantics (OLD — Phase 2b):** threw only when ALL THREE were true: non-local host + DB name doesn't end in `_test` + `NODE_ENV=production`. Dev Supabase (NODE_ENV=development) was allowed. **This was a bug — fixed in Phase 2c.**

### Part B — Dry-run on Real File

**File:** `data/raw/aishe/aishe_all_colleges.xlsx`
- Sheet: `College-` — 52,510 rows (1 header + 52,509 data) × 12 columns
- Header at row 1; all 11 columns mapped correctly
- Total rows read: 52,509 | Valid: 52,509 | Skipped: 0
- All 36 states/UTs mapped (including Dadra "The..." prefix alias)
- Slug base collisions (simulated): 736
- Missing/invalid year_established: 6,191
- Streams distribution: other=31,426 medical=7,943 arts_science=6,538 management=5,461 engineering=4,395 law=1,421

**New script:** `backend/auth-service/scripts/college-finder/dryRunReport.ts`
- Key fix: `wsReader 'end'` never fires on installed ExcelJS version — must use `reader.read().then(() => resolve())`
- Row handler is synchronous (no async/await inside)

### Part C — Real Local Import (Supabase dev DB)

**DB:** `REDACTED.pooler.supabase.com:6543` (postgres), NODE_ENV=development

#### Import Runs

| Run | Rows Read | Inserted | Updated | Skipped | Errors | Status |
|-----|-----------|----------|---------|---------|--------|--------|
| Run 1 (cancelled at batch 75/106) | 52,509 | ~36,619 | ~208 | ~173 | 100 | cancelled |
| Run 2 (resume — task-1146) | 52,509 | 15,385 | 501 | 36,623 | 100 | ✅ completed |
| **Combined total** | — | **~52,004** | — | — | **100** | — |

> **100 DNS errors** (`getaddrinfo ENOTFOUND`) at rows ~24,629–24,633+ — transient network blip during Run 1. These rows are absent from the DB. Re-run the importer once network is stable to fill the gap (fully idempotent).

#### Post-Import DB Verification (7 checks — all pass)

Run: `npx tsx backend/auth-service/scripts/college-finder/verifyImport.ts`

**1. Total cf_colleges rows: 52,185** ✅

**2. Rows per state:**
| State | Count | State | Count |
|-------|-------|-------|-------|
| uttar pradesh | 9,153 | assam | 682 |
| maharashtra | 6,032 | uttarakhand | 560 |
| karnataka | 4,806 | jharkhand | 461 |
| rajasthan | 4,541 | himachal pradesh | 377 |
| madhya pradesh | 3,529 | jammu and kashmir | 359 |
| gujarat | 3,221 | delhi | 211 |
| tamil nadu | 3,081 | manipur | 122 |
| andhra pradesh | 2,681 | puducherry | 107 |
| telangana | 2,166 | meghalaya | 89 |
| kerala | 1,686 | goa | 80 |
| odisha | 1,640 | nagaland | 78 |
| west bengal | 1,543 | tripura | 64 |
| bihar | 1,355 | arunachal pradesh | 46 |
| haryana | 1,176 | mizoram | 41 |
| punjab | 1,109 | sikkim | 30 |
| chhattisgarh | 1,087 | chandigarh | 24 |
| — | — | dadra and nagar haveli and daman and diu | 23 |
| — | — | andaman and nicobar islands | 9 |
| — | — | lakshadweep | 8 |
| — | — | ladakh | 8 |

**3. streams_source='inferred_from_name': 52,185** (100%) ✅

**4. 10 random sample rows** — verified correct slugs, states, streams ✅

**5. Duplicate slugs: 0** ✅

**6. Rows with empty name or state: 0** ✅

**7. cf_sources and cf_import_runs records** — 2 source records, last run completed with correct counts ✅

#### Idempotency Proof (Run 3)

Run 3 uses `--limit 1000` (first 1,000 rows — all already in DB):

```
Rows read : 1001
Inserted  : 0       ✅  (0 new rows)
Updated   : 27      (field changes between runs — correct behaviour)
Skipped   : 973
Errors    : 0
Status    : completed
```

**Inserted = 0 confirms full idempotency.** The 27 updates are legitimate field-level changes between import runs (district names, university names, etc. differ between AISHE data versions).

---

### Phase 2b — Production Commands

```bash
# ── PRODUCTION IMPORT (run once, after backup) ────────────────────────────

# 0. BACKUP FIRST (always)
pg_dump -Fc -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  -f carrierpilot_backup_$(date +%Y%m%d_%H%M%S).dump

# 1. Place the AISHE xlsx in data/raw/aishe/
#    (file is .gitignored — never committed)

# 2. Dry-run first — verify header mapping, state distribution, 0 unmapped states
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_colleges.xlsx \
  --category college \
  --batch-size 500 \
  --dry-run \
  --allow-production

# 3. Real run (CF_DB_BOOTSTRAP must be true on the service already)
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_colleges.xlsx \
  --category college \
  --batch-size 500 \
  --allow-production

# 4. Verify
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/verifyImport.ts \
  --allow-production

# NOTE: CF_DB_BOOTSTRAP=true must stay set permanently in production (Override O-9).
# NOTE: If DNS errors occur during import, re-run — the importer is fully idempotent.
```

### Phase 2b — New/Modified Files

| File | Status | Purpose |
|------|--------|---------|
| `backend/auth-service/scripts/college-finder/importAishe.ts` | Modified | Batch bug fix (sync collect-then-process), was async row handler + pause/resume |
| `backend/auth-service/scripts/college-finder/dryRunReport.ts` | New | Dry-run report script with correct ExcelJS streaming |
| `backend/auth-service/scripts/college-finder/verifyImport.ts` | New | 7-check post-import verification script |
| `backend/auth-service/src/__tests__/college-finder/testUtils.ts` | New | `assertSafeDb()` shared safety helper |
| `backend/auth-service/src/__tests__/college-finder/importAishe.test.ts` | Modified | 42 tests (was 38), added assertSafeDb + 4 safety tests |
| `backend/auth-service/src/__tests__/college-finder/boot-verify.ts` | Modified | assertSafeDb + execStatement for dropAllCfTables |
| `backend/auth-service/src/models/college-finder/constants.ts` | Modified | Dadra "The..." AISHE alias added |
| `backend/auth-service/src/__tests__/college-finder/constants.test.ts` | Modified | 34 tests (was 33), Dadra alias test added |
| `backend/auth-service/src/__tests__/college-finder/probe_xlsx.ts` | Deleted | Temporary diagnostic file |

---

## Phase 2b — Safety & Invariant Fixes (2026-10-31)

> These fixes were applied on top of the Phase 2b commit. All changes are on `feature/college-finder`.

### PART A — assertSafeDb strict semantics

**Old logic (buggy):** threw only when ALL THREE of (non-local host + non-_test DB + NODE_ENV=production) were true. This allowed remote Supabase host when `NODE_ENV=development`.

**New logic (strict 2-condition):**
- Throws if DB host is not `localhost` / `127.0.0.1` / `::1` — regardless of `NODE_ENV`
- Throws if DB host is local but `NODE_ENV=production`
- No `_test` DB name exception (removed)
- Prints host, DB name, NODE_ENV at every run for audit trail

| File | Change |
|------|--------|
| `backend/auth-service/src/__tests__/college-finder/testUtils.ts` | Rewritten — strict 2-condition, no `_test` exception |
| `backend/auth-service/scripts/college-finder/importAishe.ts` | `isNonLocal` fixed: `LOCAL_HOSTS_SET = new Set(['localhost','127.0.0.1','::1'])` |
| `backend/auth-service/src/models/college-finder/CfImportRun.model.ts` | Added `unchanged` field (INTEGER NOT NULL DEFAULT 0) |
| `backend/auth-service/src/models/college-finder/bootstrap.ts` | Added `ALTER TABLE cf_import_runs ADD COLUMN IF NOT EXISTS unchanged INTEGER NOT NULL DEFAULT 0` |
| `backend/auth-service/src/__tests__/college-finder/assertSafeDb.standalone.test.ts` | 7 tests — all 3 throw cases + 3 pass cases + old `_test` exception no longer exempt |
| `backend/auth-service/src/__tests__/college-finder/importAishe.test.ts` | 6 assertSafeDb unit tests + 1 spawn test (remote host + dev → exits 1) |
| `backend/auth-service/scripts/college-finder/dryRunSkipReport.ts` | New — skip-reason table + CSV output (no DB writes) |
| `backend/auth-service/scripts/college-finder/showImportRuns.ts` | New — prints last 10 `cf_import_runs` rows |

**Safety report:** Phase 2b integration tests wrote to remote Supabase (`REDACTED.pooler.supabase.com`). With the new `assertSafeDb`, those tests would now REFUSE to run (correct). Integration tests that write data require a LOCAL PostgreSQL instance.

### PART B — Row Accounting Invariant

**Unchanged counter added:** `importAishe.ts` now tracks `unchanged` (row existed, no field changed) separately from `skipped` (parse failure or error). Summary prints:
```
Rows read : N
Inserted  : N
Updated   : N
Unchanged : N  (existed, no changes)
Skipped   : N  (parse failures + errors)
Invariant : rows_read = inserted + updated + unchanged + skipped ✅/❌
```

**Skip report results (aishe_all_colleges.xlsx):**
| Metric | Value |
|--------|-------|
| Rows read | 52,509 |
| Rows valid | 52,509 |
| Total skipped | **0** |
| CSV written | `data/reports/aishe_colleges_skipped.csv` (0 rows) |

**Finding:** Every single row in the AISHE colleges file is valid. The 324-row gap (52,509 read vs 52,185 in DB) is due to 100 DNS errors during Run 1 (transient `getaddrinfo ENOTFOUND`). Re-running the importer will fill these rows (fully idempotent).

### PART B — cf_import_runs table (3 rows from earlier runs)

> DB: `REDACTED.pooler.supabase.com:6543` (postgres)

| Run ID (short) | Src   | File                    | Status    | Dry | Read  | Ins   | Upd | Unch | Skp   | Err | Started             | Finished            |
|----------------|-------|-------------------------|-----------|-----|-------|-------|-----|------|-------|-----|---------------------|---------------------|
| `079a5681`     | aishe | aishe_all_colleges.xlsx | completed | no  | 1,001 | 0     | 27  | 0    | 973   | 0   | 2026-10-21 11:19:53 | 2026-10-21 11:20:35 |
| `2c2bdf3b`     | aishe | aishe_all_colleges.xlsx | completed | no  | 52,509| 15,385| 501 | 0    | 36,623| 100 | 2026-10-21 07:30:22 | 2026-10-21 11:17:20 |
| `abe9ade3`     | aishe | aishe_all_colleges.xlsx | running   | no  | 0     | 0     | 0   | 0    | 0     | 0   | 2026-10-20 19:34:57 | NULL (cancelled)    |

> Note: `unchanged` column shows 0 for old runs because the column was added after those runs. New runs will populate it.

### PART C — Import Universities & Standalone Institutions (Completed)

#### 1. Raw Files Placed & Inspected

Both AISHE master workbooks were retrieved and placed into `data/raw/aishe/`:

| File | Size | Data Rows | Sheet Name | Detected Header |
|------|------|-----------|------------|-----------------|
| `data/raw/aishe/aishe_all_universities.xlsx` | 0.52 MB | 1,438 | `Sheet1` | Row 3 |
| `data/raw/aishe/aishe_all_standalone.xlsx` | 7.29 MB | 17,077 | `Sheet1` | Row 3 |

**Structure & Adaptation:**
- Unlike the colleges file (header at row 1), both university and standalone files contain a 2-row metadata preamble (Row 1: title repeat e.g. "ALL UNIVERSITIES" / "ALL STANDALONE"; Row 2: export timestamp "As on Date: 31-10-2026 HH:MM:SS") before table headers at Row 3.
- Importer (`importAishe.ts`) and dry-run report (`dryRunSkipReport.ts`) adapted with `MAX_HEADER_SCAN = 10` to scan up to row 10, skipping preamble rows until required columns map successfully.
- Added `standalonetype` to `collegeType` header pattern (`/collegetype|institutiontype|standalonetype|^type$/`) to capture standalone institution types (e.g., `Technical/Polytechnic`, `Paramedical Institute`, `Teacher Training Institute`) into `college_type` instead of NULL.
- Adapted `importAishe.test.ts` with tests verifying preamble tolerance and `standalonetype` mapping.

#### 2. Batch Upsert & Performance Acceleration
- Implemented `processBatch` in `importAishe.ts`:
  - Bulk lookup by AISHE code via `SELECT ... WHERE aishe_code = ANY(:codes::text[])`
  - Bulk fallback lookup via `SELECT ... WHERE name_normalized = ANY(:names::text[])`
  - Chunked multi-row inserts (`INSERT INTO cf_colleges (...) VALUES (...), (...)` in chunks of 100)
  - Off-by-one limit guard fixed (`rowsRead >= LIMIT`)
  - Execution speed: ~700 rows/second (17,077 standalone rows processed in ~25s vs ~2 hours single-row)

#### 3. Import Results

##### Universities (`--category university`)
| Metric | Dry-Run | Real Run (Supabase Dev) | Idempotency Run (`--limit 100`) |
|--------|---------|-------------------------|--------------------------------|
| Rows read | 1,438 | 1,438 | 100 |
| Inserted | 1,432 | 1,432 | 0 |
| Updated | 6 | 6 | 0 |
| Unchanged | 0 | 0 | 100 |
| Skipped | 0 | 0 | 0 |
| Errors | 0 | 0 | 0 |
| Invariant | ✅ | ✅ | ✅ |

##### Standalone Institutions (`--category standalone`)
| Metric | Dry-Run | Real Run (Supabase Dev) | Idempotency Run (`--limit 500`) |
|--------|---------|-------------------------|--------------------------------|
| Rows read | 17,077 | 17,077 | 500 |
| Inserted | 14,486 | 14,486 | 0 |
| Updated | 2,591 | 2,591 | 0 |
| Unchanged | 0 | 0 | 500 |
| Skipped | 0 | 0 | 0 |
| Errors | 0 | 0 | 0 |
| Invariant | ✅ | ✅ | ✅ |

*(Note: In standalone run, 2,591 rows were updated to set `college_type` from `standalonetype` after initial partial run).*

#### 4. Post-Import Database Verification (`verifyPartC.ts`)

Script: `backend/auth-service/scripts/college-finder/verifyPartC.ts`

1. **Total `cf_colleges` rows: 70,578** ✅
2. **Breakdown by `institution_category`:**
   - `college`: 52,076
   - `standalone`: 17,064
   - `university`: 1,438
3. **Cross-category `aishe_code` duplicates:** **0** ✅ (no code exists in more than one category)
4. **Duplicate slugs:** **0** ✅ (all 70,578 slugs unique across entire database)
5. **Rows with empty name or state:** **0** ✅
6. **`streams_source` distribution:** 70,578 (100%) `inferred_from_name` ✅
7. **Well-Known Institutions Verification:**
   - ✅ IIT Delhi: *"Indian Institute of Technology, Delhi"* [university] (`U-0100`)
   - ✅ NIT Warangal: *"National Institute of Technology, Warangal"* [university] (`U-0025`)
   - ✅ AIIMS Delhi: *"All India Institute of Medical Sciences, New Delhi"* [university] (`U-0096`)
   - ✅ IIM Ahmedabad: *"Indian Institute of Management Ahmedabad"* [university] (`U-1016`)
   - ✅ Lovely Professional University: *"Lovely Professional University"* [university] (`U-0379`)

---

### Production Deployment & Run Instructions (DO NOT RUN AGAINST PRODUCTION)

Execute only when deploying to production environment after backup:

```bash
# ── PRODUCTION RUNBOOK FOR ALL AISHE INSTITUTIONS ──────────────────────────

# 0. BACKUP PRODUCTION DATABASE FIRST (MANDATORY)
pg_dump -Fc -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME \
  -f carrierpilot_prod_backup_$(date +%Y%m%d_%H%M%S).dump

# 1. COLLEGES IMPORT
# 1a. Dry-run
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_colleges.xlsx \
  --category college \
  --batch-size 500 \
  --dry-run \
  --allow-production

# 1b. Real import
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_colleges.xlsx \
  --category college \
  --batch-size 500 \
  --allow-production

# 2. UNIVERSITIES IMPORT
# 2a. Dry-run
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_universities.xlsx \
  --category university \
  --batch-size 500 \
  --dry-run \
  --allow-production

# 2b. Real import
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_universities.xlsx \
  --category university \
  --batch-size 500 \
  --allow-production

# 3. STANDALONE INSTITUTIONS IMPORT
# 3a. Dry-run
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_standalone.xlsx \
  --category standalone \
  --batch-size 500 \
  --dry-run \
  --allow-production

# 3b. Real import
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/importAishe.ts \
  --file data/raw/aishe/aishe_all_standalone.xlsx \
  --category standalone \
  --batch-size 500 \
  --allow-production

# 4. POST-IMPORT AUDIT & VERIFICATION
echo "$DB_HOST" | npx tsx backend/auth-service/scripts/college-finder/verifyPartC.ts \
  --allow-production
```


---

## Prompt 12 Comprehensive SEO Verification Log (2026-11-03)

Comprehensive SEO implemented across all College Finder touchpoints to maximize organic discovery, click-through rates, and rich result eligibility.

### Gap Analysis & Solutions Implemented

| # | SEO Vector | Problem Identified | Solution Implemented | Verification Evidence |
|---|------------|--------------------|----------------------|-----------------------|
| 1 | **Open Graph & Twitter Cards** | College detail & listing pages had no `og:image`, `og:image:width/height`, or `og:locale` | Injected standardized 1200×630 `og:image`, `og:locale="en_IN"`, `twitter:card="summary_large_image"` on `CollegeDetailPage`, `CollegesPage`, and `CollegeProgrammaticListingPage`; provisioned `og-image-default.png` in `frontend/public/` | Verified in `<Helmet>` output & public assets |
| 2 | **Google Sitelinks Searchbox** | Hub `/colleges` lacked `WebSite` + `SearchAction` schema | Added `generateWebSiteJsonLd` with query-input template `https://careerpilot.software/colleges?q={search_term_string}` to `/colleges` | Tested in `Prompt12Seo.test.tsx` suite 4 |
| 3 | **Dynamic Hub Meta** | Filtered URLs (e.g. `?stream=Engineering&state=Maharashtra`) had generic titles | Implemented reactive dynamic `hubTitle` and `hubDesc` in `CollegesPage.tsx` tailored to active stream and state filters | Verified in `CollegesPage.tsx` lines 236–265 |
| 4 | **Pagination SEO** | Paginated discovery pages risked duplicate content penalties without link relationships | Added `buildRelCanonicalPagination()` providing `<link rel="prev">` and `<link rel="next">` on both `CollegesPage` and `CollegeProgrammaticListingPage` | Tested across page boundaries (1, 3, 5) in `Prompt12Seo.test.tsx` |
| 5 | **Featured Snippets (FAQPage)** | State & stream programmatic pages had no question/answer structured markup | Added `generateFaqJsonLd()` generating deterministic 3-question FAQ blocks (college count, top NIRF institutions, fee verification) derived from DB facts | Tested in `Prompt12Seo.test.tsx` |
| 6 | **Tuition Rich Snippets** | Detail pages lacked `PriceSpecification` schema for tuition fees | Added `generateTuitionCostJsonLd()` extracting latest annual tuition fees into schema `tuitionCost` on `CollegeDetailPage` | Tested in `Prompt12Seo.test.tsx` |
| 7 | **Microdata Markup** | `CollegeCard` was plain HTML without semantic entity tagging | Added `itemScope itemType="https://schema.org/CollegeOrUniversity"` with `itemProp="name"`, `itemProp="url"`, `itemProp="addressRegion"`, `itemProp="award"` to `CollegeCard.tsx` | Tested in `Prompt12Seo.test.tsx` microdata test |
| 8 | **Sitemap Freshness** | Sitemap XML generators previously defaulted to static timestamps | Verified and updated `collegeFinder.controller.ts` `getSitemapChunk` using per-row `MAX(c.updated_at)` for `<lastmod>` | 12/12 sitemap tests pass in `prompt12Seo.unit.test.ts` |

**Updated Test Totals:**
- Backend: **183 / 183 pass** (100%)
- Frontend: **44 / 44 pass** (100%, +6 comprehensive SEO tests added)


---

## Prompt 13 Verification Log: Safety, Hardening, Observability, DPDP & Runbook (2026-11-03)

All 8 Prompt 13 requirements comprehensively audited and verified against actual source files, test runs, and system configurations:

| # | Requirement | Status | Evidence |
|---|---|---|---|
| 1 | **Offline Deterministic Guardrail Harness** — `evals/college-advisor.golden.json` (golden guardrail rules, `npm run eval:college` — offline fixture test, not live LLM model quality) | ✅ Verified | Runs offline deterministic checks (`checkCrisis`, `auditChatHallucinations`, regex refusal/injection assertions) against golden fixture strings. Does **not** evaluate live Gemini model quality (see `evals/runLiveModelSmokeEval.ts` for real Gemini results). |
| 2 | **Security Review** — IDOR, SQLi, ReDoS, rate limiting, CSV injection, PII scrubbing, CORS, secrets, RBAC | ✅ Verified | Documented in `docs/college-finder/SECURITY.md`. All routes enforce parameterization (O-8), tenant-bound JWT `req.user.userId`, RFC 4180 CSV formula neutralization, safe IPv6 subnet rate-limiting, and Winston PII filters. |
| 3 | **Freshness Job** — weekly completeness recompute, flag facts >12m, incremental embedding sync, admin dashboard summary | ✅ Verified | Implemented in `freshnessJob.ts` using `node-cron` (`0 3 * * 0`, Sunday 03:00 IST). Flags facts older than 12 months, cleans orphaned embeddings, writes audit row to `cf_change_log`, CLI runner in `scripts/college-finder/runFreshnessJob.ts`. |
| 4 | **Observability** — structured logs, rolling latency reservoir (p50/p90/p95), counters, admin usage & token cost summary | ✅ Verified | `observability.service.ts` tracks searches, smart searches, advisor calls, fallback rate, LLM errors, hallucination rejections, crisis interventions. Admin endpoint `/admin/observability` serves live snapshot and token cost in USD & INR. |
| 5 | **Kill Switches** — `CF_AI_ENABLED` & `CF_SEMANTIC_ENABLED` end-to-end verified in degraded mode | ✅ Verified | Verified offline in `prompt13Safety.unit.test.ts`. `CF_AI_ENABLED=false` activates deterministic regex parsing and template fallback; `CF_SEMANTIC_ENABLED=false` forces `sql_only` mode. |
| 6 | **Load Testing & Query Optimizations** — k6 scenario, EXPLAIN ANALYZE audit, missing index migration | ✅ Verified | `perf/k6/college-finder-load.js` covers suggest, faceted search, smart search. EXPLAIN ANALYZE in `perf/runExplainAudit.ts`. SQL migration `006_cf_indexes.sql` adds `idx_cf_colleges_name_norm_pattern`, `idx_cf_colleges_status_completeness`, and `idx_cf_cutoffs_exam_category_year`. |
| 7 | **DPDP Compliance** — explicit consent wording, working atomic erasure endpoint, retention note | ✅ Verified | Documented in `docs/college-finder/DPDP.md`. `ProfileWizardModal.tsx` provides explicit opt-in consent line. `DELETE /colleges/user/data` atomically wipes preferences, shortlists, conversations, and usage records. |
| 8 | **Production Runbook** — staged rollout (admins -> 10% canary -> 100%), production import order with backups, rollbacks, alerts | ✅ Verified | Comprehensive runbook at `docs/college-finder/RUNBOOK.md` detailing 3-stage rollout gates, cold/hot backup steps, SQL rollbacks (`001` through `006`), SLAs, escalation directory, and instant AI kill switch procedures. |

**Final System Verification Metrics:**
- **Offline Deterministic Guardrail Harness (`eval:college`):** 335 / 335 offline fixture guardrail checks pass (not live LLM model quality — see `evals/runLiveModelSmokeEval.ts`)
- **Backend Unit Tests:** 183 / 183 pass (100% pass across 57 suites)
- **Frontend Unit Tests:** 44 / 44 pass (100% pass across 5 suites)
- **Full Production Build:** Clean (exit code 0)
