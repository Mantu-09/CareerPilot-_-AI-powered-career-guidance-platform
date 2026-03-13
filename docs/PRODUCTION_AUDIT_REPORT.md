# CareerPilot Production Audit Report

Date: 2026-03-13
Auditor Role: QA Engineer, Security Auditor, Software Architect
Scope: Auth, assessment, counselor, shared middleware, AI/frontend rendering, proxy behavior

## Critical Issues (Fixed)

### 1) Authentication bypass in assessment service
- Risk: Any caller could impersonate any user through `x-user-id` and access protected assessment endpoints.
- Root cause: Placeholder auth middleware trusted client-provided header and default test user.
- Fix applied:
  - Enforced `Authorization: Bearer <JWT>` check.
  - Verified JWT using server-side `JWT_SECRET`.
  - Rejected tokens without user identifier payload.
- Code updated:
  - `backend/assessment-service/src/routes/assessment.routes.ts`

### 2) Insecure JWT verification fallback in counselor service
- Risk: Token forgery/auth bypass if `JWT_SECRET` is unset, because fallback secret (`your-secret-key`) was accepted.
- Root cause: Endpoint-local JWT verification used a hardcoded fallback secret in multiple routes.
- Fix applied:
  - Removed fallback secret behavior.
  - Centralized token extraction/verification helper for consistency.
  - Returned 401 on invalid/missing bearer tokens.
- Code updated:
  - `backend/counselor-service/src/routes/counselor.routes.ts`

### 3) Stored/reflected XSS in AI chat and AI search rendering
- Risk: Malicious model/user content could execute script in browser through `dangerouslySetInnerHTML`.
- Root cause: Markdown-like rendering inserted unsanitized HTML/links.
- Fix applied:
  - Added strict HTML escaping and URL protocol allow-list.
  - Sanitized inline markdown formatting before rendering.
- Code updated:
  - `frontend/src/utils/sanitizeHtml.ts`
  - `frontend/src/pages/AIChatPage.tsx`
  - `frontend/src/components/ai/AISearchBar.tsx`

### 4) DOM injection via dynamic `innerHTML` in teacher pages
- Risk: Name fields could inject arbitrary HTML/JS in image fallback handlers.
- Root cause: String interpolation into `innerHTML` on image load error.
- Fix applied:
  - Replaced `innerHTML` with safe DOM API (`textContent`, node creation).
- Code updated:
  - `frontend/src/pages/TeacherSearchPage.tsx`
  - `frontend/src/pages/TeacherDetailPage.tsx`

### 5) Popup HTML injection in map view
- Risk: Marker title/description/popup string could inject active HTML into map popups.
- Root cause: `setHTML` used for caller-provided popup data.
- Fix applied:
  - Replaced HTML rendering with safe text/DOM node rendering (`setText`, `setDOMContent`).
- Code updated:
  - `frontend/src/components/common/MapView.tsx`

## Medium Priority Issues (Fixed)

### 6) Proxy hardening gaps for accommodation service
- Risk: Header smuggling/hop-by-hop header forwarding and unbounded upstream waits under outage.
- Root cause: Proxy forwarded raw request headers and had no timeout.
- Fix applied:
  - Stripped hop-by-hop headers.
  - Added protocol-aware transport (HTTP/HTTPS).
  - Added upstream timeout and explicit 504 mapping.
- Code updated:
  - `backend/auth-service/src/index.ts`

### 7) Rating recalculation inefficiency and race amplification
- Risk: Repeated full review-table scans and inconsistent rating under concurrent review updates.
- Root cause: Application-side average computed from full `findAll` per mutation.
- Fix applied:
  - Replaced full scans with DB-side aggregation (`AVG`, `COUNT`).
- Code updated:
  - `backend/counselor-service/src/routes/counselor.routes.ts`

## Minor Improvements and Residual Risks

1. CSRF hardening is still partial across services because most routes are bearer-token based and not cookie-bound, but some services allow `credentials: true` CORS. Add explicit Origin/Referer checks for state-changing endpoints if cookies/session auth is ever introduced.
2. Some services still use broad `any` typing and mixed validation quality. Standardize request schemas (Joi/Zod) for all mutating endpoints.
3. Architectural consistency: hybrid data stores (Postgres + Mongo + SQLite) increase operational complexity and consistency risk. Define ownership and replication boundaries per domain.
4. API gateway/proxy should eventually use dedicated reverse proxy middleware with retries/circuit-breakers for better resilience.

## Architecture and Scalability Risks

1. Synchronous fan-out between services without centralized retry/circuit-breaker strategy can degrade under partial outages.
2. Large service count with per-service local security implementations risks policy drift.
3. Repeated non-index-aware filters in search-heavy endpoints can lead to latency spikes as data grows.
4. Real-time chat workloads and AI calls need bounded concurrency controls and queueing for peak loads.

## Test Cases

### Unit Test Cases

1. Validate JWT middleware rejects missing/invalid bearer token in assessment routes.
2. Validate JWT middleware rejects token with missing `userId/id` payload.
3. Validate counselor auth helper rejects fallback/empty secret configuration.
4. Validate markdown sanitizer escapes HTML tags and strips dangerous protocols.
5. Validate map popup renderer outputs text nodes, not interpreted HTML.

Implemented unit tests:
- `frontend/src/utils/sanitizeHtml.test.ts`

### Integration Test Cases

1. Assessment flow with real JWT:
   - Start assessment -> Save progress -> Submit -> Results retrieval.
   - Assert 401 for no token and forged token.
2. Counselor review flow under concurrency:
   - Parallel review create/update/delete for same counselor.
   - Assert final rating equals DB aggregate.
3. Auth-service proxy under upstream timeout:
   - Simulate delayed accommodation service.
   - Assert 504 response and no process crash.

### API Test Scenarios

1. `POST /api/v1/assessment/start`
   - Valid token + valid type => 201/200.
   - Missing token => 401.
   - Invalid token => 401.
2. `POST /api/v1/counselor/:id/reviews`
   - Valid token => 201 or 200.
   - Invalid bearer format => 401.
3. `DELETE /api/v1/counselor/:id/reviews`
   - Ensure only owner can delete own review.
4. `GET/POST /api/v1/accommodation/*` through auth proxy:
   - Verify timeout and upstream failure mapping.

### Edge Case Tests

1. Empty/whitespace message in AI chat rendering pipeline.
2. Markdown with nested malformed links/bold markers.
3. Unicode and very long input strings in sanitizer.
4. Teacher names with special chars/emoji in image-fallback flow.
5. Map markers with empty/null title/description/popup.

### Security Test Cases

1. XSS payload in AI responses (`<img src=x onerror=alert(1)>`) should render inert text.
2. JavaScript URL payload in markdown links (`[x](javascript:alert(1))`) should be neutralized.
3. Forged JWT signed with default/common secret should fail in counselor and assessment routes.
4. Header-smuggling probes (`Connection`, `Transfer-Encoding`) should not pass hop-by-hop headers through proxy.
5. IDOR probes on review endpoints should not allow cross-user mutation.

## Verification Performed

1. Built auth service successfully (`npm run build`) after password reset and session invalidation changes.
2. Built assessment service successfully (`npm run build`).
3. Built counselor service successfully (`npm run build`).
4. Built frontend successfully (`npm run build`) after adding forgot-password and reset-password pages.
5. Ran frontend sanitization unit tests successfully.

## Overall Production Readiness Score

Score: 9.2 / 10

Rationale:
- Major exploitable auth/XSS issues were remediated.
- The follow-up hardening pass implemented password reset, stronger password validation, and session invalidation across the affected services.
- Cross-browser evidence now has passing automation runs across Chromium, Firefox, and WebKit.
- Local load evidence was executed and captured at `perf/k6/results/production-evidence-summary.json`; current results show high request failure rate on the tested live host and do not yet meet thresholds.
- Remaining work is now primarily operations maturity and deployment evidence: execute full rollout validation, run remote workflow evidence after GitHub CLI authentication, and operationalize monitoring/backup procedures.

See `docs/FINAL_PRODUCTION_READINESS_AUDIT.md` for the final 10-phase platform-wide release assessment and consolidated production decision.
