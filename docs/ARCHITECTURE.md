# CareerPilot — Architecture Overview

## Deployment Architecture

```
┌────────────────────────────────────────────────────────────┐
│                     CareerPilot Platform                   │
├───────────────────────────┬────────────────────────────────┤
│  Frontend (Vercel)        │  Backend (Render)              │
│  careerpilot.software     │  careerpilot-apii.onrender.com │
│                           │                                │
│  React 19 + Vite          │  Node.js + Express             │
│  TypeScript               │  TypeScript                    │
│  TailwindCSS              │  PostgreSQL (Supabase)         │
│  PWA (Workbox)            │  MongoDB (Assessments)         │
│  Firebase Auth            │  Cloudflare R2 (PDFs)          │
│  Config: vercel.json      │  Config: render.yaml           │
└───────────────────────────┴────────────────────────────────┘
```

## Backend — Single Unified Process

All backend modules run in **one Node.js process** (`auth-service` as the entry point).

| Module | Mount Path | Description |
|--------|-----------|-------------|
| `auth-service` | `/api/auth`, `/api/users`, `/api/admin` | Authentication, user management, JWT |
| `accommodation-service` | `/api/v1/accommodation` | PG listings, RentMate, notifications |
| `ai-service` | `/api/v1/ai` | AI chat, search, embeddings (Gemini + Groq) |
| `notes-service` | `/api/notes` | Notes, PDF uploads, Razorpay payments |
| `study-groups-service` | `/api/groups` | Study groups, real-time Socket.IO |
| `papers` *(embedded)* | `/api/papers` | Previous year papers, exams |
| `college routes` *(embedded)* | `/api/colleges` | College listings and search |
| `teacher routes` *(embedded)* | `/api/teachers`, `/api/coaching`, `/api/home-tutors` | Teacher/tutor search |
| `job routes` *(embedded)* | `/api/jobs` | Job and internship listings |
| `profile routes` *(embedded)* | `/api/profile` | User profiles, assessments |
| `shared` | — | Shared types, database config |

**Entry point:** `backend/auth-service/src/index.ts`

## Frontend — React SPA

```
frontend/
├── src/
│   ├── pages/          # Route-level page components
│   ├── components/     # Reusable UI components
│   ├── context/        # React contexts (Auth, etc.)
│   ├── hooks/          # Custom React hooks
│   ├── services/       # API clients (fetch wrappers)
│   ├── utils/          # Utility functions
│   └── sw.js           # Service worker (Workbox)
├── public/             # Static assets, manifest.json
├── vercel.json         # Vercel deployment config
└── vite.config.ts      # Vite + PWA build config
```

## Database

| Database | Provider | Used By |
|----------|----------|---------|
| PostgreSQL | Supabase | All core data (users, colleges, teachers, accommodation, etc.) |
| MongoDB | MongoDB Atlas | Assessment results |
| Cloudflare R2 | Cloudflare | Notes PDFs and thumbnails |

## Build & Deploy Flow

```
git push origin main
        │
        ├── Vercel detects frontend/ changes
        │   └── npm run build:nocheck (CI=false)
        │       └── vite build + postbuild.js (SEO pages)
        │           └── Deploys to careerpilot.software
        │
        └── Render detects backend changes
            └── Builds all services in sequence
                └── node backend/auth-service/dist/index.js
                    └── Live at careerpilot-apii.onrender.com
```

## Environment Variables

**Backend (Render):** See `render.yaml` for all env var keys.
Sensitive values are stored in Render's dashboard (marked `sync: false`).

**Frontend (Vercel):** See `frontend/vercel.json` and Vercel dashboard.
Firebase config, API URLs configured via Vercel Environment Variables.
