# CareerPilot — Deployment & AI Strategy

## Deployment Recommendations

### Frontend: **Vercel** (Best) or Cloudflare Pages

| Platform | Free Tier | Cold Start | Global CDN | Deploy Speed | Cost (Production) |
|----------|-----------|-----------|------------|-------------|-------------------|
| **Vercel** ★ | 100GB bandwidth | 0ms (Edge) | 70+ PoPs worldwide | ~30s git push | $20/mo Pro |
| Cloudflare Pages | Unlimited bandwidth | 0ms (Edge) | 300+ PoPs | ~45s | $0 (generous free) |
| Netlify | 100GB bandwidth | 0ms | CDN | ~40s | $19/mo Pro |
| AWS Amplify | 15GB/mo free | 0ms | CloudFront | ~2min | $0.15/GB |

**Winner: Vercel** — Fastest build times, automatic preview deployments, React/Next.js optimizations, edge functions, image optimization, Web Analytics built-in. Your CRA React app deploys with zero config.

**Upgrade Path**: Migrate from CRA to **Next.js** for SSR/SSG → dramatically faster initial page loads, SEO-friendly, and server components reduce client-side JavaScript.

---

### Backend: **Railway** (Best for Speed) or **Google Cloud Run** (Best for Scale)

| Platform | Free Tier | Cold Start | Auto-Scale | Deploy | Cost |
|----------|-----------|-----------|-----------|--------|------|
| **Railway** ★ | $5 credit/mo | 0ms (always on) | Yes | Git push | ~$5-15/service/mo |
| **Google Cloud Run** ★★ | 2M requests/mo | 1-3s (cold) | 0→∞ | Container push | Pay-per-request |
| Render | 750hrs/mo | 30s+ (free) | Manual | Git push | $7/service/mo |
| DigitalOcean App Platform | - | 0ms | Manual | Git push | $5/container/mo |
| AWS ECS Fargate | - | 0ms | Yes | CI/CD | $0.04/vCPU/hr |
| Fly.io | 3 shared VMs | <1s | Yes | `fly deploy` | $1.94/shared VM/mo |

**For Day-One Launch: Railway**
- One-click deploys from GitHub
- Built-in PostgreSQL and Redis add-ons
- Private networking between services (free, fast)
- $5/mo hobby tier = run all 11 services for ~$15-30/mo total
- Zero DevOps needed

**For Production Scale: Google Cloud Run**
- Scale to zero (pay nothing when idle)
- Auto-scales to thousands of instances
- Perfect for microservices architecture
- Cloud SQL (managed PostgreSQL) + Memorystore (Redis)
- AI/ML integrations (Vertex AI, Gemini APIs natively fast)

---

### Database: **Supabase** (PostgreSQL + pgvector) + **MongoDB Atlas**

| Database | Free Tier | Vector Search | Max Connections | Latency | Cost |
|----------|-----------|--------------|-----------------|---------|------|
| **Supabase** ★ | 500MB, 2 projects | **pgvector built-in** | 60 (pooled: 200) | <10ms | $25/mo Pro |
| Neon | 512MB | pgvector | 100 pooled | <20ms | $19/mo |
| PlanetScale | 5GB (MySQL) | No | 1000 | <10ms | $29/mo |
| AWS RDS | 750hrs/mo (1yr) | pgvector manual | configurable | <5ms | $15+/mo |
| **MongoDB Atlas** ★ | 512MB | **Atlas Vector Search** | 500 | <15ms | $57/mo M10 |

**Winner: Supabase** for PostgreSQL — pgvector is built-in, meaning zero extra services for AI vector search. Your existing Sequelize code works with Supabase PostgreSQL. Real-time subscriptions, row-level security, and built-in auth are bonuses.

**MongoDB Atlas** for assessment data — Atlas Vector Search lets you do semantic search on assessment results, career recommendations, and student profiles directly in MongoDB.

---

### AI/LLM Provider: **Google Gemini** (Best Value) + **Groq** (Speed)

| Provider | Free Tier | Speed (tokens/s) | Context Window | Cost (1M tokens) | Vector Embeddings |
|----------|-----------|------------------|----------------|-------------------|-------------------|
| **Google Gemini 2.0 Flash** ★ | 15 RPM free | ~150 tok/s | 1M tokens | $0.10 input/$0.40 output | text-embedding-004 (768d, FREE) |
| OpenAI GPT-4o | $5 credit | ~80 tok/s | 128K | $2.50/$10.00 | text-embedding-3-small ($0.02/1M) |
| **Groq (Llama 3.3 70B)** ★★ | 6000 RPD free | ~500 tok/s | 128K | $0.59/$0.79 | No embeddings |
| Anthropic Claude 3.5 | $5 credit | ~60 tok/s | 200K | $3.00/$15.00 | No embeddings |
| Mistral Large | - | ~100 tok/s | 128K | $2.00/$6.00 | mistral-embed ($0.10/1M) |

**Recommended Combo:**
1. **Google Gemini 2.0 Flash** — Primary LLM for RAG responses + FREE embeddings (`text-embedding-004`)
2. **Groq** — Backup/speed tier for simple queries (500 tok/s = instant responses)
3. **pgvector** — Vector storage (no Pinecone needed, saves $70+/mo)

This gives you: **FREE embeddings + $0.10/1M token LLM + zero vector DB cost** = AI at nearly zero cost.

---

### Vector Search: **pgvector** (NOT Pinecone)

Your codebase has Pinecone scaffolding, but **pgvector is better for CareerPilot** because:

| Factor | pgvector | Pinecone |
|--------|----------|----------|
| Cost | FREE (part of PostgreSQL) | $70/mo starter |
| Latency | <5ms (same DB) | 20-50ms (network hop) |
| JOINs with data | ✅ Vector + relational in one query | ❌ Separate service, fetch IDs then query DB |
| Setup | `CREATE EXTENSION vector;` | Separate service, API keys, SDK |
| Scale | 1M+ vectors easily | Unlimited (but costly) |
| Maintenance | Zero (managed by Supabase) | Separate monitoring |

**pgvector means**: One query can find "colleges similar to IIT Delhi with placement rate > 90% near Mumbai" — combining semantic similarity with SQL filters. Pinecone would need 2 round trips.

---

### Caching: **Upstash Redis** (Serverless)

| Service | Free Tier | Latency | Best For |
|---------|-----------|---------|----------|
| **Upstash Redis** ★ | 10K commands/day | <1ms (edge) | Session cache, rate limiting, chat memory |
| Redis Cloud | 30MB | <1ms | Same |
| Vercel KV | 3K/day | <1ms | Simple key-value |

---

## Recommended Production Stack Summary

```
┌─────────────────────────────────────────────────────────┐
│                    PRODUCTION STACK                       │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Frontend:     Vercel (React/Next.js, Edge CDN)          │
│  Backend:      Railway (11 microservices, private net)    │
│  PostgreSQL:   Supabase (pgvector, connection pooling)    │
│  MongoDB:      Atlas (vector search, assessment data)     │
│  Cache:        Upstash Redis (serverless, edge)           │
│  LLM:          Google Gemini 2.0 Flash                    │
│  Embeddings:   Google text-embedding-004 (FREE)           │
│  Speed LLM:    Groq Llama 3.3 70B (500 tok/s)            │
│  Vector DB:    pgvector (in Supabase, zero extra cost)    │
│  File Storage: Cloudinary (already integrated)            │
│  Auth:         Firebase (already integrated)              │
│  Maps:         Mapbox (already integrated)                │
│                                                          │
│  Monthly Cost Estimate:                                   │
│  ├─ Vercel Pro:           $20                             │
│  ├─ Railway (11 services): $25-40                         │
│  ├─ Supabase Pro:         $25                             │
│  ├─ MongoDB Atlas M10:    $57 (or free tier to start)     │
│  ├─ Upstash Redis:        $0 (free tier)                  │
│  ├─ Gemini API:           $0-5 (generous free tier)       │
│  ├─ Groq API:             $0 (free tier)                  │
│  └─ TOTAL:                ~$70-150/mo                     │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## AI Architecture: Grok-like Platform-Wide AI Search

### How It Works

```
User asks: "Find me affordable coaching institutes for JEE near Delhi with good results"

                    ┌──────────────┐
                    │  User Query  │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │  AI Service  │
                    │  (Port 3012) │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
      ┌───────▼──────┐ ┌──▼────┐ ┌────▼─────┐
      │ Intent Router │ │Profile│ │Embeddings│
      │ (classify     │ │Fetch  │ │Generate  │
      │  query type)  │ │(user  │ │(convert  │
      └───────┬──────┘ │context│ │to vector)│
              │         └──┬────┘ └────┬─────┘
              │            │           │
      ┌───────▼────────────▼───────────▼─────────┐
      │         pgvector Semantic Search           │
      │  SELECT *, embedding <=> $query_vector     │
      │  FROM content_embeddings                   │
      │  WHERE entity_type IN ('coaching','college')│
      │  AND metadata->>'city' ILIKE '%delhi%'     │
      │  ORDER BY embedding <=> $query_vector      │
      │  LIMIT 10                                  │
      └───────────────────┬───────────────────────┘
                          │
      ┌───────────────────▼───────────────────────┐
      │         Gemini RAG Response                 │
      │  System: You are CareerPilot AI...          │
      │  Context: [top 10 vector search results]    │
      │  User Profile: [assessment scores, goals]   │
      │  Query: "affordable coaching JEE Delhi"     │
      │                                             │
      │  Response:                                  │
      │  "Based on your profile (PCM stream,        │
      │   budget ₹50K-1L), here are the best        │
      │   JEE coaching options near Delhi:           │
      │                                             │
      │   1. **Allen Delhi** - ₹85,000/yr           │
      │      [View Details](/coaching/allen-delhi)   │
      │      ⭐ 4.5/5 · 95% selection rate          │
      │                                             │
      │   2. **Aakash IIT-JEE Center** - ₹72,000    │
      │      [View Details](/coaching/aakash-delhi)  │
      │      ⭐ 4.3/5 · 92% selection rate"         │
      └──────────────────────────────────────────────┘
```

### What Gets Indexed (All Platform Data)

| Entity | Fields Embedded | Link Pattern |
|--------|----------------|-------------|
| Colleges | name + type + description + courses + placement data + location | `/colleges/{slug}` |
| Coaching Institutes | name + type + exam_types + description + courses + fees + results | `/coaching/{slug}` |
| Career Paths | title + description + skills + education + growth prospects | `/careers/{slug}` |
| Jobs | title + company + description + requirements + skills | `/jobs/{id}` |
| Question Papers | exam + board + subject + year + description | `/papers/{id}` |
| Home Tutors | name + subjects + bio + location + classes_taught | `/tutors/{id}` |
| PG/Accommodation | name + description + amenities + location + pricing | `/accommodation/{id}` |
| Counselors | name + specializations + bio + experience | `/counselors/{id}` |
| FAQs | question + answer + category | `/help` |
| Study Templates | name + description + subjects + exam_type | `/study-planner` |

### AI Features Enabled

1. **Platform-Wide Semantic Search** — "Find affordable engineering colleges in Rajasthan" → searches across colleges, coaching, careers, jobs semantically
2. **Personalized Recommendations** — AI knows your assessment scores (Big Five, Holland, Aptitude), career goals, budget, location → tailored results
3. **Direct Links to Results** — Every AI response includes clickable links to actual platform pages (like Grok linking to tweets)
4. **Multi-Entity Search** — One query can return colleges + coaching + jobs + tutors if relevant
5. **Context-Aware Chat** — Chat remembers your conversation history and profile
6. **Smart Suggestions** — AI proactively suggests based on your activity logs
7. **Assessment-Driven Matching** — "What career suits me best?" → uses your Big Five + Holland + Aptitude scores
