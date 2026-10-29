<div align="center">

# 🧭 CareerPilot

### AI-Powered Career Guidance Platform

*Empowering students from Class 10 to employment with personalized career recommendations, psychometric assessments, and intelligent mentorship.*

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-careerpilot.software-2563eb?style=for-the-badge)](https://careerpilot.software)

<br/>

[![React](https://img.shields.io/badge/React-18.3-61dafb?style=flat-square&logo=react&logoColor=white)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-4169e1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![Render](https://img.shields.io/badge/Backend-Render-46e3b7?style=flat-square&logo=render&logoColor=white)](https://render.com)
[![License](https://img.shields.io/badge/License-Proprietary-ef4444?style=flat-square)](LICENSE)

</div>

---

## 📖 Overview

**CareerPilot** is a full-stack, microservices-based platform that guides Indian students through every stage of their academic and career journey. It combines AI-powered tools, verified expert networks, and community features into a single, unified experience.

> 🎓 *Developed by students of [Lovely Professional University](https://www.lpu.in)*

### 🌐 Live at **[careerpilot.software](https://careerpilot.software)**

---

## ✨ Features

### 🎯 Core Platform

| Feature | Description |
|:--------|:------------|
| 🧠 **AI Career Guide** | GPT-4 powered chatbot with context-aware career counseling and RAG-based knowledge retrieval |
| 📊 **Psychometric Assessments** | Comprehensive personality, aptitude, and interest tests with instant AI-analyzed results |
| 🎓 **College Finder** | Search 10,000+ colleges with filters for ranking, fees, location, courses, and cutoffs |
| 👨‍🏫 **Teacher Directory** | Find verified teachers and tutors with reviews, qualifications, and direct booking |
| 🏠 **Home Tuition Finder** | Register as a home tutor or find one — with 6-step onboarding and admin verification |
| 📝 **Previous Year Papers** | Access question papers for competitive exams across multiple boards and universities |

### 🏘️ Student Living

| Feature | Description |
|:--------|:------------|
| 🔑 **FindPG** | Search PGs, hostels, and flats with owner portal, booking system, reviews & 7-category ratings |
| 🤝 **RentMate** | Swipe-based roommate matching with compatibility scoring based on lifestyle preferences |

### 📚 Planning & Growth

| Feature | Description |
|:--------|:------------|
| 📅 **Study Planner** | AI-generated personalized study schedules with progress tracking and reminders |
| 👥 **Counselor Connect** | Book sessions with professional career counselors — chat, video call, or in-person |
| 💼 **Jobs & Internships** | Curated job listings and internship opportunities for students and fresh graduates |

---

## 🏗️ Architecture

CareerPilot follows a **microservices architecture** with 11 independent backend services and a React SPA frontend.

```
                          ┌──────────────────────┐
                          │   React Frontend     │
                          │   (Vercel · HTTPS)   │
                          └──────────┬───────────┘
                                     │
                          ┌──────────▼───────────┐
                          │    API Gateway /      │
                          │    Auth Service       │
                          │    (Render · 3001)    │
                          └──────────┬───────────┘
                                     │
          ┌──────────────────────────┼──────────────────────────┐
          │                          │                          │
  ┌───────▼───────┐        ┌────────▼────────┐       ┌────────▼────────┐
  │  Assessment   │        │   College       │       │   Teacher       │
  │  Service      │        │   Service       │       │   Service       │
  │  (3002)       │        │  (3004)         │       │  (3003)         │
  └───────────────┘        └─────────────────┘       └─────────────────┘
  ┌───────────────┐        ┌─────────────────┐       ┌─────────────────┐
  │  Chatbot      │        │  Study Planner  │       │  Counselor      │
  │  Service      │        │  Service        │       │  Service        │
  │  (3006)       │        │  (3005)         │       │  (3007)         │
  └───────────────┘        └─────────────────┘       └─────────────────┘
  ┌───────────────┐        ┌─────────────────┐       ┌─────────────────┐
  │ Accommodation │        │  Papers         │       │  AI / RAG       │
  │  Service      │        │  Service        │       │  Service        │
  │  (3008)       │        │  (3009)         │       │  (3010)         │
  └───────────────┘        └─────────────────┘       └─────────────────┘
          │                          │                          │
          └──────────────────────────┼──────────────────────────┘
                                     │
                          ┌──────────▼───────────┐
                          │  PostgreSQL (Supabase)│
                          │  + Cloudinary (Media) │
                          │  + Firebase (Auth)    │
                          └──────────────────────┘
```

---

## 🛠️ Tech Stack

<table>
<tr>

<td valign="top" width="50%">

### Frontend
| Technology | Purpose |
|:-----------|:--------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations & transitions |
| React Router v7 | Client-side routing |
| Axios | HTTP client |
| Lucide React | Icon system |

</td>
<td valign="top" width="50%">

### Backend
| Technology | Purpose |
|:-----------|:--------|
| Node.js 18+ | Runtime |
| Express.js | Web framework |
| TypeScript | Type safety |
| PostgreSQL | Primary database |
| Sequelize | ORM |
| Socket.io | Real-time events |
| JWT + bcrypt | Authentication |

</td>
</tr>
<tr>
<td valign="top">

### AI / ML
| Technology | Purpose |
|:-----------|:--------|
| OpenAI GPT-4 | Chatbot intelligence |
| LangChain | AI orchestration |
| Pinecone | Vector database (RAG) |
| Supabase | Embeddings storage |

</td>
<td valign="top">

### Infrastructure
| Technology | Purpose |
|:-----------|:--------|
| Vercel | Frontend hosting |
| Render | Backend services |
| Supabase | Managed PostgreSQL |
| Cloudinary | Image/media CDN |
| Firebase | OAuth & push notifications |
| Docker | Containerization |
| Nginx | Reverse proxy |

</td>
</tr>
</table>

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version |
|:------------|:--------|
| Node.js | ≥ 18.0.0 |
| npm | ≥ 9.0.0 |
| PostgreSQL | ≥ 15 (or set `USE_SQLITE=true` for dev) |
| Git | Latest |

### 1. Clone & Install

```bash
git clone https://github.com/Mantu-09/CareerPilot-_-AI-powered-career-guidance-platform.git
cd CareerPilot-_-AI-powered-career-guidance-platform

# Install all workspace dependencies
npm install
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your credentials:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=careerpilot
DB_USER=your_username
DB_PASSWORD=your_password

# Auth
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret

# CORS
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000

# AI (optional)
OPENAI_API_KEY=sk-...
PINECONE_API_KEY=...
```

### 3. Setup Database

```bash
# PostgreSQL
psql -U postgres -f setup-postgres.sql

# Or skip this — set USE_SQLITE=true in .env for quick local dev
```

### 4. Start Development

```powershell
# PowerShell (recommended)
.\quick-start.ps1

# Or manually:
# Terminal 1 — Backend services
.\start-backend.ps1

# Terminal 2 — Frontend
cd frontend && npm start
```

### 5. Open in Browser

| Service | URL |
|:--------|:----|
| 🌐 Frontend | http://localhost:3000 |
| 🔐 Auth API | http://localhost:3001 |
| 👨‍🏫 Teacher API | http://localhost:3003 |
| 🎓 College API | http://localhost:3004 |
| 🤖 Chatbot API | http://localhost:3006 |
| 🏠 Accommodation API | http://localhost:3008 |

---

## 📁 Project Structure

```
CareerPilot/
├── frontend/                      # React SPA
│   ├── public/                    #   Static assets & images
│   └── src/
│       ├── components/            #   Reusable UI components
│       │   ├── ads/               #     Self-promotion banners
│       │   ├── layout/            #     Navbar, Footer, Sidebar
│       │   └── ui/                #     Buttons, Cards, Modals
│       ├── context/               #   Auth, Theme providers
│       └── pages/                 #   Route-level page components
│           ├── accommodation/     #     FindPG pages
│           ├── admin/             #     Admin dashboard
│           ├── counselor/         #     Counselor portal
│           ├── pg-owner/          #     PG owner portal
│           └── teacher/           #     Teacher portal
│
├── backend/
│   ├── shared/                    # Shared middleware & utilities
│   ├── auth-service/              # Authentication, users, home tutors
│   ├── assessment-service/        # Psychometric tests & scoring
│   ├── college-service/           # College search & recommendations
│   ├── teacher-service/           # Teacher directory & profiles
│   ├── chatbot-service/           # AI chatbot (GPT-4 + LangChain)
│   ├── ai-service/                # RAG embeddings & AI utilities
│   ├── study-planner-service/     # Study schedules & tracking
│   ├── counselor-service/         # Counselor booking & sessions
│   ├── accommodation-service/     # FindPG — properties & bookings
│   ├── contact-service/           # Contact forms & inquiries
│   ├── papers-service/            # Previous year question papers
│   └── database/                  # SQL migrations & seeds
│
├── docs/                          # Feature documentation
├── scripts/                       # Deployment & utility scripts
├── perf/                          # Load testing (k6)
├── docker-compose.yml             # Container orchestration
├── render.yaml                    # Render deployment blueprint
└── nginx.conf                     # Reverse proxy config
```

---

## 🔐 Security

- **JWT** access + refresh token authentication
- **Role-based access control** — Student, Teacher, Admin, Counselor, PG Owner
- **bcrypt** password hashing with salt rounds
- **Rate limiting** on all public API endpoints
- **CORS** whitelist enforcement
- **Helmet.js** security headers
- **Input validation** with express-validator

> See [SECURITY.md](SECURITY.md) for vulnerability reporting.

---

## 📚 API Reference

### Authentication

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `POST` | `/api/v1/auth/register` | Register new user |
| `POST` | `/api/v1/auth/login` | Login & receive tokens |
| `POST` | `/api/v1/auth/logout` | Invalidate session |
| `GET` | `/api/v1/auth/profile` | Get authenticated user profile |
| `POST` | `/api/v1/auth/forgot-password` | Send password reset email |
| `POST` | `/api/v1/auth/reset-password` | Reset password with token |

### College Service

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/api/v1/colleges` | List colleges with pagination |
| `GET` | `/api/v1/colleges/:id` | Get college details |
| `GET` | `/api/v1/colleges/search` | Advanced search with filters |

### Home Tutor Service

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/api/v1/home-tutors/search` | Search verified tutors |
| `POST` | `/api/v1/home-tutors/register` | Register as home tutor |
| `POST` | `/api/v1/home-tutors/contact` | Send contact request |
| `PUT` | `/api/v1/home-tutors/admin/:id/verify` | Admin: verify tutor |

### Accommodation (FindPG)

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/api/v1/accommodation/properties` | List properties |
| `GET` | `/api/v1/accommodation/search` | Search with filters |
| `POST` | `/api/v1/accommodation/owners/register` | Register as PG owner |
| `POST` | `/api/v1/accommodation/bookings` | Create booking |

### Roommate (RentMate)

| Method | Endpoint | Description |
|:-------|:---------|:------------|
| `GET` | `/api/v1/roommate/search` | Search potential roommates |
| `POST` | `/api/v1/roommate/swipe` | Like / Pass / Super-like |
| `GET` | `/api/v1/roommate/matches` | View matched roommates |

> 📖 Full API docs available in the [docs/](docs/) directory.

---

## 🐳 Docker Deployment

```bash
# Build all services
docker-compose build

# Start in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 🧪 Development

```bash
# Run tests
npm test

# Lint
npm run lint

# Format code
npm run format

# Build for production
npm run build

# Clean install
npm run clean && npm install
```

---

## 🚢 Deployment

> 📋 **Before deploying any service, read [`docs/RENDER_REDEPLOY_CHECKLIST.md`](docs/RENDER_REDEPLOY_CHECKLIST.md)**

| Component | Platform | Domain |
|:----------|:---------|:-------|
| Frontend | Vercel | `careerpilot.software` |
| Backend APIs | Render | `api.careerpilot.software` |
| Database | Supabase | Managed PostgreSQL |
| Media | Cloudinary | CDN |

---

## 🤝 Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

```bash
# 1. Fork the repo
# 2. Create a feature branch
git checkout -b feature/your-feature

# 3. Commit changes
git commit -m "feat: add your feature"

# 4. Push and open a PR
git push origin feature/your-feature
```

---

## 👥 Team

| Role | Name | GitHub |
|:-----|:-----|:-------|
| Lead Developer | Mantu Kumar | [@Mantu-09](https://github.com/Mantu-09) |

---

## 📄 License

This project is **proprietary software**. All rights reserved.
Unauthorized copying, distribution, or modification is strictly prohibited.

---

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) — GPT-4 API
- [LangChain](https://langchain.com/) — AI orchestration framework
- [Lovely Professional University](https://www.lpu.in) — Academic support
- [React](https://reactjs.org/) — UI framework
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS
- [Vercel](https://vercel.com/) & [Render](https://render.com/) — Hosting platforms

---

---

## 📋 AdSense & Audit Documentation

- [`docs/ADSENSE_READINESS.md`](docs/ADSENSE_READINESS.md) — AdSense resubmission runbook and checklist
- [`docs/CHANGELOG-2026-10.md`](docs/CHANGELOG-2026-10.md) — Changelog for October 2026 phases

**Verification scripts** (run from repo root):
```bash
node scripts/verify-routes.mjs       # Check all 23 sitemap routes
node scripts/verify-prerender.mjs    # Check SSR prerender vs live parity (42 routes)
node scripts/check-content.mjs       # Check guide article content quality
```

---

<div align="center">

**Built with ❤️ by students of [Lovely Professional University](https://www.lpu.in)**

[⬆ Back to Top](#-careerpilot)

</div>
