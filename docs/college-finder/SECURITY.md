# College Finder — Security Audit & Hardening Report (SECURITY.md)

> Completed: 2026-11-02 | Scope: Phases 1–13 Full Security Review

This document provides an exhaustive security review and hardening assessment for all components of the College Finder system, verifying tenant isolation, defense-in-depth, input sanitization, and cryptographic safety before general launch.

---

## 1. Executive Summary

| Category | Status | Notes |
|---|---|---|
| **Tenant Isolation & IDOR** | ✅ Passed | Strict JWT `req.user.userId` binding across shortlists, preferences, and conversations. |
| **SQL Injection** | ✅ Passed | 100% parameterized SQL via `selectRows`/`execStatement` (Rule O-8). Zero raw string concatenation. |
| **ReDoS & Regular Expressions** | ✅ Passed | All regexes are bounded, non-backtracking, and run on truncated string inputs. |
| **Rate Limiting** | ✅ Passed | Tailored rate limiters on 100% of routes with IPv6 subnet normalization (`safeIpKeyGenerator`). |
| **CSV Injection** | ✅ Passed | `neutralizeCsvCell` neutralizes leading spreadsheet formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`). |
| **PII & Data Leakage** | ✅ Passed | No user credentials, emails, or personal identifiers logged in Winston transport. |
| **CORS & Secret Management** | ✅ Passed | Zero hardcoded API keys in repo; strictly managed via environment variables. |
| **Admin Route RBAC** | ✅ Passed | Double-guarded with `authenticate` and `authorize(...adminRoles)`. |
| **Prompt Injection & AI Safety**| ✅ Passed | Input sanitization, strict facts boundary, and post-generation numerical audit. |

---

## 2. In-Depth Audit Findings & Fixes

### 2.1 Tenant Isolation & IDOR Protection

**Attack Vector:** In multi-tenant environments, a student (User A) attempts to access, update, or delete the shortlists, conversations, or preferences of another student (User B) by altering query params or URL route IDs (e.g. `GET /colleges/college-advisor/conversations/:id`).

**Hardening Measures Implemented:**
1. **Shortlists (`cf_user_shortlists`):**
   - In `getUserShortlists`, `addBookmark`, and `removeBookmark`:
     ```sql
     SELECT ... FROM cf_user_shortlists WHERE user_id = :userId::uuid AND college_id = :collegeId::uuid;
     DELETE FROM cf_user_shortlists WHERE user_id = :userId::uuid AND college_id = :collegeId::uuid;
     ```
   - User ID is extracted directly from verified JWT claims (`req.user.userId`), never from untrusted query strings or request bodies.
2. **Advisor Conversations & Chat History (`cf_advisor_conversations`):**
   - In `getConversation`, `deleteConversation`:
     ```ts
     const conversation = await CfAdvisorConversation.findOne({
       where: { id, userId }, // Must match both conversation UUID AND authenticated student UUID
     });
     ```
   - Returns HTTP 404 / Access Denied if the conversation belongs to a different student.
3. **Student Preferences (`cf_student_preferences`):**
   - Queried and updated strictly by `where: { userId }`.

---

### 2.2 SQL Injection & ReDoS Analysis

**SQL Injection Audit:**
- Every database interaction across `collegeFinder.controller.ts`, `cfAdminImport.controller.ts`, `cfAdminCrud.controller.ts`, `cfAdvisor.controller.ts`, `cfSmartSearch.controller.ts`, and `cfPredictor.controller.ts` executes via `selectRows<T>()` and `execStatement()`.
- Dynamic query clauses (e.g. faceted search, ranking joins, cutoff filters) build SQL fragments with bound replacement placeholders (`:states`, `:stream`, `:collegeId`, `:normQ`, `:prefixQ`).
- Trigram typeahead uses `escapeLikePattern(str)` which escapes `%`, `_`, and `\` before passing parameters to PostgreSQL.

**ReDoS (Regular Expression Denial of Service) Audit:**
- `UUID_REGEX`: `/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i` — Non-backtracking, strict length bounds.
- `CRISIS_PATTERNS`: Word-boundary delimited atomic disjunctions without catastrophic nested quantifiers.
- `extractNumbersFromText`: Processes string tokens with linear regex scan; queries and student goals are capped at 300 to 500 characters prior to regex execution (`sanitizeUntrustedText`).

---

### 2.3 Rate Limiting Coverage Matrix

Every endpoint mounted on `/api/v1/colleges` is assigned a dedicated `express-rate-limit` instance:

| Route Path | Rate Limiter | Limit | Window | Purpose |
|---|---|---|---|---|
| `/search/suggest`, `/suggest` | `cfSuggestLimiter` | 60 req | 1 min | Typeahead autocomplete protection |
| `/colleges/compare`, `/compare` | `cfCompareLimiter` | 30 req | 1 min | Multi-college matrix compute protection |
| `/public/v1/*` (Colleges, Sources, Cutoffs) | `cfPublicApiLimiter` | 60 req | 1 min | Public read-only AI & researcher API protection |
| `/shortlists/*`, `/shortlist/*` | `cfShortlistLimiter` | 60 req | 15 min | User bookmark write protection |
| `/college-advisor/preferences` | `cfShortlistLimiter` | 60 req | 15 min | Preferences save/clear protection |
| `/colleges/user/data` (DPDP) | `cfShortlistLimiter` | 60 req | 15 min | Data erasure protection |
| `/college-advisor/recommend` | `cfAdvisorLimiter` | 20 req | 15 min | Multi-criteria recommendation engine |
| `/college-advisor/chat` | `cfChatLimiter` | 20 req | 1 min | SSE streaming chat & tool calling |
| `/colleges/smart-search` | `cfSmartSearchLimiter` | 40 req | 15 min | Natural language & pgvector search |
| `/colleges/predictor` | `cfPredictorLimiter` | 30 req | 15 min | Cutoff prediction & trend compute |
| `/admin/*` | `cfAdminLimiter` | 60 req | 15 min | Admin bulk imports and fact editors |
| `/colleges`, `/colleges/:slugOrId`, `/colleges/filters` | `cfPublicLimiter` | 100 req | 15 min | Faceted directory & detail profiles |
| `/sitemap-colleges.xml`, `/sitemaps/*` | `cfPublicLimiter` | 100 req | 15 min | XML sitemap crawler endpoints |

**IP Spoofing Defense:**
- Uses `safeIpKeyGenerator` which reads `req.ip` (sanctioned by `app.set('trust proxy', 1)`).
- Normalizes IPv6 subnets (`/64`) into a single rate-limiting bucket to prevent client-side address rotation attacks.

---

### 2.4 CSV Injection & Bulk Ingestion Safety

**Risk:** An attacker injects malicious spreadsheet formulas (`=cmd|' /C ...'!A1` or `@SUM(...)`) into college names, source URLs, or notes in imported CSV files.

**Defenses Implemented (`csvSafety.ts`):**
1. **Formula Neutralization:**
   ```ts
   export function neutralizeCsvCell(value: any): string {
     const str = String(value);
     if (/^[=+\-@\t\r]/.test(str)) {
       return "'" + str; // Prefixed with apostrophe to force spreadsheet engines to treat as plain text
     }
     return str;
   }
   ```
2. **File Size & Row Bounds:**
   - Multer middleware enforces `5 MB` maximum upload size (`limits: { fileSize: 5 * 1024 * 1024 }`).
   - `parseCsvRecords` parses RFC 4180 compliant CSVs and enforces a hard cutoff of `20,000` rows maximum per file.
   - Leading UTF-8 Byte Order Marks (BOM `\uFEFF`) are stripped automatically.
3. **Atomic Two-Phase Preview & Transactional Write:**
   - Upload phase generates a preview only; zero database rows are committed during upload.
   - Admin confirmation consumes a single-use UUID token and executes all writes within a single PostgreSQL transaction (`BEGIN ... COMMIT / ROLLBACK`).

---

### 2.5 PII Scrubbing & Logging Privacy

- Logs emitted via Winston (`logger.info`, `logger.warn`, `logger.error`) avoid printing:
  - Student email addresses or mobile numbers
  - Raw JWT tokens or Authorization headers
  - Full conversational prompt injection strings
- Observability logs capture anonymized metrics: `userId` (UUID), endpoint path, latency (ms), token count, and HTTP status code.

---

### 2.6 Admin Authorization & Role-Based Access Control

- All routes prefixed with `/admin/*` enforce:
  ```ts
  authenticate, authorize(UserRole.SUPER_ADMIN, UserRole.PLATFORM_ADMIN, UserRole.CONTENT_MANAGER)
  ```
- Student or unauthenticated requests to `/admin/*` immediately return:
  - Unauthenticated: HTTP 401 Unauthorized (`Authentication required`)
  - Student: HTTP 403 Forbidden (`Insufficient permissions to access this resource`)

---

### 2.7 AI Prompt Injection & Numerical Hallucination Audits

1. **Input Sanitization (`sanitizeUntrustedText`):**
   - Free-text student career goals and search keywords are stripped of XML/HTML tags and filtered for adversarial jailbreak triggers (`ignore previous instructions`, `system prompt`, `disregard`, `you are now unrestricted`).
   - Text inputs are strictly truncated to 300–500 characters.
2. **Grounded Invariant Boundary (`ADVISOR_SYSTEM_PROMPT`):**
   - The LLM is instructed: *"State facts ONLY from tool results in the current turn. Never invent or assume numbers, fees, ranks, packages, or admissions."*
3. **Post-Generation Numerical Hallucination Audit (`auditChatHallucinations`):**
   - Every number cited in generated responses (fees, ranks, salaries, percentages) is extracted and verified against a whitelist of numbers grounded in database tool results.
   - If an ungrounded number is detected, the LLM output is rejected and replaced with a deterministic, verified summary template.
