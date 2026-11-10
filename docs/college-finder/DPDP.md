# College Finder — Digital Personal Data Protection (DPDP) Compliance Guide

> Document: `docs/college-finder/DPDP.md` | Status: Complete & Active | Applicable Law: Digital Personal Data Protection Act (DPDPA) 2023 (India)

---

## 1. Overview & Regulatory Framework

The College Finder feature processes student profile attributes (academic stream, entrance exam ranks, category, state of residence, financial budget, and career interests) to provide personalized college recommendations, admission cutoff predictions, and counseling guidance.

Under the **Digital Personal Data Protection Act (DPDPA) 2023**, CareerPilot acts as a **Data Fiduciary**, and the student acts as the **Data Principal**. CareerPilot is committed to strict adherence to data minimization, purpose specification, opt-in consent, and full honoring of data principal rights.

---

## 2. Lawful Basis: Explicit Consent & Purpose Limitation

1. **Deterministic Discovery without Data Collection:**
   - Browsing colleges, faceted search, filtering, and checking public cutoff trends can be performed **anonymously** without creating an account or storing any personal data.
2. **Opt-in Preference Storage:**
   - In the Profile Wizard modal (`ProfileWizardModal.tsx`), preferences are saved to `cf_student_preferences` **ONLY** if the user explicitly checks the opt-in consent box:
     > *"Save my preferences for future personalized matching. Data is securely retained under DPDP consent and never shared."*
   - If the user leaves the box unchecked, the wizard computes recommendations in memory for that single session, and zero preference data is written to the database.
3. **Purpose Limitation:**
   - Student preferences and saved shortlists are used **strictly** to score and recommend relevant higher education institutions.
   - Student data is **never** sold, rented, or shared with commercial college recruiters, third-party marketing agencies, or unapproved educational brokers.

---

## 3. Data Principal Rights & Implementation

### 3.1 Right to Access & Review

Students can inspect all personal data held about them at any time:
- **Saved Preferences:** `GET /api/v1/colleges/college-advisor/preferences`
- **Shortlisted Colleges:** `GET /api/v1/colleges/shortlists`
- **Past Advisor Conversations:** `GET /api/v1/colleges/college-advisor/conversations`

### 3.2 Right to Correction & Update

Students can update or amend their preference criteria at any time:
- `PUT /api/v1/colleges/college-advisor/preferences`
- Updating rank, stream, or budget immediately recalculates subsequent recommendations.

### 3.3 Right to Complete Erasure ("Forget Me")

Students have the statutory right to wipe all personal data permanently:
- **Granular Erasure (Preferences only):**
  - `DELETE /api/v1/colleges/college-advisor/preferences`
  - Wipes `cf_student_preferences` for the authenticated student.
- **Granular Erasure (Single Conversation):**
  - `DELETE /api/v1/colleges/college-advisor/conversations/:id`
  - Deletes the conversation and cascades to its messages.
- **Complete DPDP Right to Erasure:**
  - `DELETE /api/v1/colleges/user/data`
  - Atomically purges:
    1. `cf_student_preferences` row
    2. All `cf_user_shortlists` entries
    3. All `cf_advisor_conversations` and associated `cf_advisor_messages`
    4. Anonymizes/erases `cf_ai_usage` entries linked to the student's `user_id`

---

## 4. Data Retention & Automatic Purge Schedule

1. **Student Preferences (`cf_student_preferences`):**
   - Retained as long as the user account remains active.
   - If an account is inactive for more than 12 consecutive months, preferences are automatically flagged and scheduled for deletion by the weekly hygiene job.
2. **Advisor Chat History (`cf_advisor_conversations` & `cf_advisor_messages`):**
   - Kept for a maximum rolling window of 90 days to provide conversational context, after which older conversations are pruned unless bookmarked.
3. **Operational AI Usage Logs (`cf_ai_usage`):**
   - Retained for aggregate cost and latency monitoring.
   - Token usage records older than 180 days have their `user_id` stripped and anonymized.

---

## 5. Launch Hardening DPDP Compliance Checklist (Phase 13)

| DPDP Statutory Requirement | Implementation & Technical Safeguards | Verification Status |
|:---|:---|:---|
| **1. Explicit Consent** | Granular opt-in checkbox before saving student preferences or processing admission ranks. Anonymous exploration supported without account creation. | ✅ Verified |
| **2. Purpose Limitation** | Data used exclusively for college recommendation and admission guidance. Zero student lead sales, zero commercial recruitment brokers. | ✅ Verified |
| **3. Ephemeral Document Parsing** | Exam scorecards (JEE Main, NEET) are parsed in-memory only and immediately purged from RAM without persistent disk or S3 storage. | ✅ Verified |
| **4. PII Scrubbing in Logs** | Candidate names, application numbers, roll numbers, phone numbers, and emails are scrubbed (`[REDACTED_NAME]`, `[REDACTED_APP_NO]`) from all application loggers. | ✅ Verified |
| **5. Atomic Right to Erasure** | `DELETE /api/v1/colleges/user/data` atomically wipes all preferences, chat histories, shortlists, and search memories in a single ACID transaction. | ✅ Verified |
| **6. Differential Privacy ($N \ge 5$)** | Student campus review ratings and qualitative insights are strictly suppressed unless at least 5 verified students submit ratings, preventing deanonymization. | ✅ Verified |
| **7. Statutory Grievance Redressal** | Designated Grievance Redressal Officer reachable at `grievance@careerpilot.in` with a 48-hour acknowledgement and 7-day resolution SLA. | ✅ Verified |
| **8. Breach Incident Protocol** | Formal incident response runbook notifying the Data Protection Board of India (DPBI) and affected users within 72 hours of any security breach. | ✅ Verified |

