# CareerPilot Performance and Scalability Report

Date: 2026-03-13
Role: Senior Performance Engineer and Load Testing Expert
Scope: Real-world production load simulation planning and bottleneck analysis for auth, assessment, counselor, upload, AI search/chat, and database tier.

## 1) 10,000 Concurrent User Simulation

Workload model used (production-like mix):
- 45% discovery/search traffic (`/api/v1/ai/search`, counselor/teacher/college listings)
- 25% authentication/profile (`/api/v1/auth/profile`, token usage)
- 20% AI chat (`/api/v1/ai/chat`)
- 10% assessment workflows (`/api/v1/assessment/*`)

Concurrency profile:
- Sustained target: 10,000 concurrent virtual users with mixed arrival rates.
- Scripts created in `perf/k6` to execute this profile.

Artifacts created:
- `perf/k6/load-10k-users.js`
- `perf/k6/upload-spike.js`
- `perf/k6/README.md`

## 2) Fail-First APIs/Services Under Heavy Load

Expected fail order at 10k concurrent users (without full infra autoscaling):

1. AI chat endpoints (`/api/v1/ai/chat`, `/api/v1/ai/chat/stream`)
- Reason: external LLM latency/throughput dependency + vector search + session persistence per request.
- Typical symptom: request timeouts, rising p99 latency, queue buildup.

2. Upload endpoints (`/api/v1/upload/*`)
- Reason: memory-backed multipart handling + image processing + Cloudinary upstream dependency.
- Typical symptom: high memory pressure, 429/5xx spikes, GC pauses.

3. Search-heavy endpoints with LIKE filters
- Examples: counselor, teacher, college, coaching queries.
- Reason: non-sargable `%term%` pattern searches and sort-heavy listing requests.
- Typical symptom: DB CPU increase, slow query growth, connection pool saturation.

4. Auth-service proxy fan-out to accommodation service
- Reason: additional network hop and dependency on downstream availability.
- Typical symptom: 502/504 bursts under downstream degradation.

## 3) Slow Query Risks Under High Traffic

High-risk patterns:
- `LOWER(column) LIKE LOWER('%term%')` in listing/search APIs.
- `findAndCountAll` on large tables with complex filters and sorting.
- AI chat session update path under concurrent writes.

Improvements implemented now:
- Added index pack for high-volume access patterns:
  - `backend/database/performance-indexes.sql`
- Added AI chat/session indexes and search indexes:
  - `idx_chat_sessions_user_updated`
  - `idx_chat_sessions_expires`
  - coaching/counselor search indexes (location/rating/filter keys)

## 4) Crash, Memory Leak, and CPU Spike Risks

Likely hotspots:
- AI chat and streaming: sustained CPU/network load + external dependency jitter.
- Upload routes: in-memory buffering can increase heap usage under spikes.
- Node single-process CPU saturation for expensive serialization/JSON operations.

Defensive actions implemented:
- AI anonymous response caching (30s TTL) to reduce repeat expensive search/generation calls.
- Atomic upsert for chat session writes to reduce DB round trips and contention windows.

Code updated:
- `backend/ai-service/src/services/responseCache.ts`
- `backend/ai-service/src/controllers/ai.controller.ts`

## 5) Race Conditions in Async Operations

Detected race condition:
- AI chat session persistence previously used read-modify-write (`SELECT` then `UPDATE`), which can lose updates under concurrent writes to same session.

Fix implemented:
- Replaced with atomic `INSERT ... ON CONFLICT ... DO UPDATE` using JSONB append logic.
- Prevents lost updates and reduces DB pressure.

## 6) Authentication, API, and Upload Bottlenecks

Authentication bottlenecks:
- JWT verification itself is cheap; bottleneck is downstream DB/profile fetch and high request fan-out.
- Recommendation: token introspection cache and user-profile cache for frequently repeated lookups.

API bottlenecks:
- Heavy list endpoints with count+sort, and AI endpoints relying on external model calls.

Upload bottlenecks:
- Memory storage under high concurrency can pressure heap.
- Recommendation: direct-to-cloud signed upload for large clients; keep server as signed URL broker.

## 7) Caching Requirements and Placement

Immediate caching layers:
1. AI search response cache (implemented for anonymous traffic, 30s TTL).
2. Redis cache for hot listing endpoints:
- counselor search
- teacher search
- college list
3. Edge CDN cache for static assets and public metadata APIs.

Recommended TTLs:
- Search/list APIs: 30-120 seconds.
- AI search anonymous responses: 15-60 seconds.
- Profile-related data: 10-30 seconds with explicit invalidation on writes.

## 8) Improvements to Reach 10/10 Readiness

Applied improvements:
- Caching: added AI search response cache.
- Database indexing: added production index script for hot query paths.
- Concurrency safety: atomic chat session upsert.

Infrastructure improvements required for full 10/10 at runtime:
- Load balancing:
  - put auth/ai/counselor behind L7 load balancer.
  - enable health-check based outlier detection.
- Horizontal scaling:
  - run at least 3 replicas for auth and AI services.
  - autoscale by CPU + p95 latency + request queue depth.
- Connection management:
  - use PgBouncer transaction pooling for PostgreSQL.
- Caching tier:
  - Redis cluster for shared cache and rate-limit counters.

## 9) Scaling Plan to 100,000 Users

Target architecture:
1. API Gateway
- Centralized auth, rate limiting, and routing.

2. Stateless service replicas
- Auth, assessment, counselor, teacher, and AI services run multi-replica.

3. Dedicated async layer
- Queue heavy jobs (embedding sync, media post-processing, long AI tasks).

4. Data tier scaling
- Read replicas for query-heavy workloads.
- Partition/TTL strategy for chat/search logs.
- PgBouncer + tuned pool sizes per service.

5. Cache-first reads
- Redis for hot keys and list pages.
- CDN for static/public responses.

## Load Testing Scripts Generated

k6 scripts:
- `perf/k6/load-10k-users.js`
- `perf/k6/upload-spike.js`
- `perf/k6/README.md`

## Performance Monitoring Suggestions

1. Instrument all services with OpenTelemetry.
2. Export metrics to Prometheus and visualize with Grafana.
3. Use distributed tracing across auth->service->DB calls.
4. Add database slow query logging and plan capture for top N queries.
5. Configure alerting for latency/error/SLA regressions.

## Metrics to Track in Production

Service/API metrics:
- RPS, active requests, p50/p95/p99 latency.
- 4xx/5xx rate and timeout rate.
- Request queue length and saturation.

Node runtime metrics:
- Heap used, old-space growth, GC pause time.
- Event loop lag.
- CPU utilization per pod and throttling.

Database metrics:
- Connection pool usage and wait time.
- Query latency histogram (top endpoints).
- Deadlocks, lock wait time, sequential scan ratio.
- replication lag (if replicas enabled).

Infrastructure metrics:
- Pod restarts, OOM kills, autoscale events.
- Network errors, upstream dependency latency.

AI-specific metrics:
- LLM call latency, timeout rate, token usage/cost.
- Vector search latency and cache hit ratio.

## Bottleneck Summary

### Critical bottlenecks
1. AI chat and AI stream under peak concurrency.
2. Upload endpoints under burst traffic using in-memory buffering.
3. Search endpoints with broad LIKE filters at scale.

### Medium performance issues
1. Count+sort patterns on growing tables (`findAndCountAll`).
2. Proxy fan-out sensitivity to downstream service health.
3. Shared DB contention across many microservices.

### Optimization suggestions
1. Add Redis cache for search/list/profile hot paths.
2. Run `backend/database/performance-indexes.sql` in production.
3. Shift upload-heavy clients to signed direct cloud uploads.
4. Use PgBouncer and tune pool sizes per service profile.
5. Enable autoscaling triggers on latency and queue depth.

## Estimated Maximum Users Capacity

Current (single-region, no aggressive autoscaling, after code-level improvements):
- Estimated stable concurrent users: 12,000 to 18,000
- Estimated with occasional degradation: up to ~25,000

After recommended infra scaling (load balancer + Redis + autoscaling + DB pooling + replicas):
- Estimated stable concurrent users: 80,000 to 120,000

Notes:
- Real maximum depends on cloud instance class, DB tier, and LLM provider throughput limits.
- Validate with staged load tests: 10k -> 25k -> 50k -> 100k.
