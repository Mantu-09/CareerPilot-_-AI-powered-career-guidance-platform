# 🚀 CareerPilot - AI-Powered Career Guidance Platform

<div align="center">

![CareerPilot Banner](https://img.shields.io/badge/CareerPilot-AI%20Career%20Guidance-blue?style=for-the-badge&logo=graduation-cap)

[![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=flat-square&logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat-square)](LICENSE)

**A comprehensive AI-powered platform guiding students from Class 10 to employment with personalized career recommendations, psychometric assessments, and intelligent chatbot support.**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Contributing](#-contributing)

</div>

---

## 🆕 Recent Updates

### February 2026

#### 🏠 Home Tuition Finder (NEW)
A complete marketplace for home tutors where:
- **Students/Professionals** can register as tutors through a 6-step onboarding wizard
- **Parents** can search and filter verified tutors by city, subject, class, board, and price
- **Admins** can approve/reject tutor applications with detailed verification workflow

**Key Features:**
- Multi-step registration: Personal Info → Tutor Type → Location → Qualifications → Fees & Availability → Profile
- Advanced search with filters (subject, class, board, tutor type, gender, price range)
- Contact request system for parents to reach tutors
- Admin dashboard with pending approvals, statistics, and verification tools

**New Files:**
- `backend/auth-service/src/controllers/home-tutor.controller.ts`
- `backend/auth-service/src/routes/home-tutor.routes.ts`
- `backend/auth-service/src/models/HomeTutor.model.ts`
- `backend/database/home-tutor-migration.sql`
- `frontend/src/pages/HomeTutorOnboarding.tsx`
- `frontend/src/pages/HomeTutorSearchPage.tsx`
- `frontend/src/pages/admin/HomeTutorApproval.tsx`

#### Other Updates
- Navbar modernization with Snowflake-style design
- Teacher profile image display with fallback initials
- Fixed TypeScript errors across multiple components
- All 10 backend services running on ports 3001-3010

---

### 🏘️ FindPG - PG & Hostel Finder
Comprehensive accommodation discovery platform for students:
- **Search** PGs, hostels, flats across India with filters (city, gender, budget, amenities)
- **Owner Portal** for PG owners to list and manage properties
- **Booking System** with inquiry management and visit scheduling
- **Reviews & Ratings** for properties across 7 categories
- Complete documentation: [docs/ACCOMMODATION_FEATURE.md](docs/ACCOMMODATION_FEATURE.md)

### 🤝 RentMate - Roommate Finder
Swipe-based matching system to find compatible roommates:
- **Profile Creation** with lifestyle preferences (sleep schedule, food, smoking/drinking)
- **Swipe Matching** - Like, Pass, or Super-like potential roommates
- **Compatibility Scoring** based on preferences and location
- **Chat System** to connect with matched roommates

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Environment Setup](#-environment-setup)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🎯 Core Features

| Feature | Description |
|---------|-------------|
| 🧠 **AI-Powered Chatbot** | Intelligent career counseling with context-aware responses |
| 📊 **Psychometric Assessments** | Comprehensive personality and aptitude tests |
| 🎓 **College Recommendations** | Data-driven college and course suggestions |
| 👨‍🏫 **Teacher/Tutor Finder** | Find qualified teachers in your area |
| 🏠 **Home Tuition Finder** | Find verified home tutors, register as tutor to earn |
| 🏘️ **FindPG - Accommodation** | Find PGs, hostels with verified listings & owner portal |
| 🤝 **RentMate - Roommate Finder** | Swipe-based matching to find compatible roommates |
| 📚 **Study Planner** | Personalized study schedules and tracking |
| 👥 **Counselor Connect** | Connect with professional career counselors |

### 🔐 Security Features

- JWT-based authentication
- Role-based access control (Student, Teacher, Admin, Counselor)
- Password hashing with bcrypt
- Rate limiting on all APIs
- CORS protection

### 🎨 User Experience

- Responsive modern UI with Tailwind CSS
- Dark/Light mode support
- Real-time notifications
- Interactive dashboards

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| TypeScript | Type Safety |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| React Router v7 | Navigation |
| Axios | HTTP Client |
| Lucide Icons | Icon Library |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express.js | Web Framework |
| TypeScript | Type Safety |
| PostgreSQL | Primary Database |
| SQLite | Development/Testing |
| Sequelize | ORM |
| Socket.io | Real-time Communication |

### AI/ML
| Technology | Purpose |
|------------|---------|
| OpenAI GPT-4 | Chatbot Intelligence |
| LangChain | AI Orchestration |
| Pinecone | Vector Database |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│                    (React + TypeScript)                      │
│                     Port: 3000                               │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    Backend Services                          │
├─────────────────────────────────────────────────────────────┤
│  Auth Service     │  Teacher Service  │  Chatbot Service    │
│  Port: 3001       │  Port: 3003       │  Port: 3006         │
├───────────────────┼───────────────────┼─────────────────────┤
│  Assessment       │  College          │  Study Planner      │
│  Service          │  Service          │  Service            │
├───────────────────┼───────────────────┼─────────────────────┤
│  Contact          │  Counselor        │  Accommodation      │
│  Service          │  Service          │  Service            │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      Databases                               │
│              PostgreSQL / SQLite                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **PostgreSQL** >= 15 (or use SQLite for development)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Mantu-09/CareerPilot-_-AI-powered-career-guidance-platform.git
   cd CareerPilot-_-AI-powered-career-guidance-platform
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install frontend dependencies
   cd frontend && npm install && cd ..

   # Install backend dependencies
   cd backend && npm install && cd ..
   ```

3. **Setup environment variables**
   ```bash
   # Copy example env files
   cp backend/.env.example backend/.env
   
   # Edit the .env file with your configuration
   # Update database credentials, JWT secret, etc.
   ```

4. **Setup database**
   ```bash
   # For PostgreSQL, run the setup script
   psql -U postgres -f setup-postgres.sql
   
   # Or set USE_SQLITE=true in .env for quick setup
   ```

5. **Start the application**
   ```bash
   # Start backend services (PowerShell)
   .\start-backend.ps1
   
   # Or using batch file (Command Prompt)
   START-BACKEND.bat
   
   # Start frontend (in a new terminal)
   cd frontend && npm start
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Auth API: http://localhost:3001
   - Teacher API: http://localhost:3003
   - Chatbot API: http://localhost:3006

---

## ⚙️ Environment Setup

### Backend Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Environment
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=carrierpilot
DB_USER=your_username
DB_PASSWORD=your_password
USE_SQLITE=false

# JWT
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

### Chatbot Service (Optional AI Features)

```env
OPENAI_API_KEY=your_openai_api_key
PINECONE_API_KEY=your_pinecone_api_key
```

> ⚠️ **Security Note**: Never commit `.env` files to version control!

---

## 📁 Project Structure

```
CareerPilot/
├── 📁 backend/
│   ├── 📁 accommodation-service/   # Student housing service
│   ├── 📁 assessment-service/      # Psychometric tests
│   ├── 📁 auth-service/            # Authentication & authorization
│   ├── 📁 chatbot-service/         # AI chatbot with LangChain
│   ├── 📁 college-service/         # College recommendations
│   ├── 📁 contact-service/         # Contact management
│   ├── 📁 counselor-service/       # Career counselor platform
│   ├── 📁 database/                # SQL migrations
│   ├── 📁 shared/                  # Shared utilities
│   ├── 📁 study-planner-service/   # Study planning tools
│   └── 📁 teacher-service/         # Teacher/tutor finder
├── 📁 frontend/
│   ├── 📁 public/                  # Static assets
│   └── 📁 src/
│       ├── 📁 components/          # React components
│       ├── 📁 context/             # React context providers
│       └── 📁 pages/               # Page components
├── 📁 docs/                        # Documentation
├── 📄 package.json                 # Root package configuration
├── 📄 setup-postgres.sql           # Database setup script
├── 📄 start-backend.ps1            # PowerShell startup script
└── 📄 START-BACKEND.bat            # Batch startup script
```

---

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| GET | `/api/auth/profile` | Get user profile |
| PUT | `/api/auth/profile` | Update profile |

### Teacher Service Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teachers` | List all teachers |
| GET | `/api/teachers/:id` | Get teacher details |
| POST | `/api/teachers` | Register as teacher |
| PUT | `/api/teachers/:id` | Update teacher profile |

### Chatbot Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send message to AI |
| GET | `/api/chat/history` | Get chat history |
| WS | `/socket.io` | Real-time chat |

### Home Tutor Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/home-tutors/search` | Search verified tutors (public) |
| GET | `/api/v1/home-tutors/profile/:id` | Get tutor profile (public) |
| POST | `/api/v1/home-tutors/register` | Register as home tutor |
| GET | `/api/v1/home-tutors/my-profile` | Get own tutor profile |
| PUT | `/api/v1/home-tutors/my-profile` | Update tutor profile |
| POST | `/api/v1/home-tutors/contact` | Send contact request |
| GET | `/api/v1/home-tutors/admin/all` | Admin: List all tutors |
| GET | `/api/v1/home-tutors/admin/pending` | Admin: Pending applications |
| PUT | `/api/v1/home-tutors/admin/:id/verify` | Admin: Approve/reject tutor |
| GET | `/api/v1/home-tutors/admin/stats` | Admin: Get statistics |

### RentMate - Roommate Finder Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/roommate/check` | Check if user has roommate profile |
| GET | `/api/v1/roommate/search` | Search for potential roommates |
| GET | `/api/v1/roommate/profile/:id` | Get roommate profile by ID |
| POST | `/api/v1/roommate/profile` | Create roommate profile |
| GET | `/api/v1/roommate/my-profile` | Get own roommate profile |
| PUT | `/api/v1/roommate/my-profile` | Update roommate profile |
| DELETE | `/api/v1/roommate/my-profile` | Deactivate roommate profile |
| GET | `/api/v1/roommate/stats` | Get roommate dashboard stats |
| POST | `/api/v1/roommate/swipe` | Like/Pass/Super-like action |
| GET | `/api/v1/roommate/matches` | Get matched roommates |

### FindPG - Accommodation Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/accommodation/properties` | List properties with pagination |
| GET | `/api/v1/accommodation/properties/:id` | Get property details |
| GET | `/api/v1/accommodation/search` | Advanced search with filters |
| GET | `/api/v1/accommodation/search/suggestions` | Autocomplete suggestions |
| GET | `/api/v1/accommodation/search/near-college` | Search near a college |
| POST | `/api/v1/accommodation/owners/register` | Register as PG owner |
| GET | `/api/v1/accommodation/owners/dashboard` | Owner dashboard stats |
| POST | `/api/v1/accommodation/bookings` | Create booking |
| POST | `/api/v1/accommodation/inquiries` | Send property inquiry |
| POST | `/api/v1/accommodation/wishlist/:id` | Add to wishlist |
| GET | `/api/v1/accommodation/wishlist` | Get wishlist |

> 📖 For complete FindPG documentation, see [docs/ACCOMMODATION_FEATURE.md](docs/ACCOMMODATION_FEATURE.md)

> 📖 For complete API documentation, see the [docs/](docs/) folder.

---

## 🧪 Development

### Running Tests

```bash
# Run all tests
npm test

# Run frontend tests
cd frontend && npm test

# Run backend tests
cd backend && npm test
```

### Code Linting

```bash
# Lint all files
npm run lint

# Format code
npm run format
```

### Building for Production

```bash
# Build frontend
cd frontend && npm run build

# Build backend
cd backend && npm run build
```

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Contribution Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

---

## 👥 Team

| Role | Contributor |
|------|-------------|
| 👨‍💻 Lead Developer | [@Mantu-09](https://github.com/Mantu-09) |

---

## 📄 License

This project is **proprietary software**. All rights reserved.

---

## 🙏 Acknowledgments

- [OpenAI](https://openai.com/) for GPT-4 API
- [LangChain](https://langchain.com/) for AI orchestration
- [React](https://reactjs.org/) team for the amazing framework
- [Tailwind CSS](https://tailwindcss.com/) for utility-first CSS

---

<div align="center">

**Made with ❤️ for students worldwide**

[⬆ Back to Top](#-careerpilot---ai-powered-career-guidance-platform)

</div>
