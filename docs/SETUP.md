# 🚀 CareerPilot - Development Setup Guide

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Python** 3.10+ ([Download](https://python.org/))
- **PostgreSQL** 15+ ([Download](https://postgresql.org/download/))
- **MongoDB** 6+ ([Download](https://mongodb.com/try/download/community))
- **Redis** 7+ ([Download](https://redis.io/download/))
- **Git** ([Download](https://git-scm.com/))
- **Flutter SDK** 3.x ([Download](https://flutter.dev/docs/get-started/install))

## Quick Start (Windows)

### Step 1: Clone and Setup

```cmd
cd "d:\MSM ORganization\CarrierPilot"
```

### Step 2: Install Backend Dependencies

```cmd
REM Install root backend dependencies
cd backend
call npm install

REM Install dependencies for each microservice
cd shared
call npm install
cd ..

cd auth-service
call npm install
cd ..

cd assessment-service
call npm install
cd ..

cd recommendation-service
call npm install
cd ..

cd college-service
call npm install
cd ..

cd application-service
call npm install
cd ..

cd notification-service
call npm install
cd ..

cd api-gateway
call npm install
cd ..
```

### Step 3: Install Frontend Dependencies

```cmd
cd ..\frontend
call npm install
```

### Step 4: Install AI/ML Dependencies

```cmd
cd ..\ai-ml
pip install -r requirements.txt
```

### Step 5: Setup Databases

#### PostgreSQL Setup

```cmd
REM Connect to PostgreSQL
psql -U postgres

REM In PostgreSQL prompt:
CREATE DATABASE careerpilot;
CREATE USER careerpilot_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE careerpilot TO careerpilot_user;
\q
```

#### MongoDB Setup

```cmd
REM Start MongoDB service
net start MongoDB

REM MongoDB will create the database automatically on first connection
```

#### Redis Setup

```cmd
REM Start Redis service (if installed as service)
net start Redis

REM Or run Redis manually
redis-server
```

### Step 6: Configure Environment Variables

```cmd
cd backend
copy .env.example .env

REM Edit .env file with your configurations
notepad .env
```

**Important: Update these values in `.env`:**

```env
# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=careerpilot
POSTGRES_USER=careerpilot_user
POSTGRES_PASSWORD=your_secure_password

MONGODB_URI=mongodb://localhost:27017/careerpilot

REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this

# AI APIs (Get from respective providers)
OPENAI_API_KEY=sk-your-openai-key
GEMINI_API_KEY=your-gemini-key
PINECONE_API_KEY=your-pinecone-key
```

### Step 7: Run Database Migrations

```cmd
cd backend\auth-service
npm run build
npm run migrate
```

### Step 8: Start Development Servers

#### Terminal 1: Auth Service

```cmd
cd backend\auth-service
npm run dev
```

#### Terminal 2: Frontend

```cmd
cd frontend
npm run dev
```

#### Terminal 3: AI/ML Service

```cmd
cd ai-ml
python -m uvicorn main:app --reload
```

### Step 9: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **AI/ML API**: http://localhost:8000

## Development Workflow

### Adding a New Microservice

1. Create service directory:
```cmd
cd backend
mkdir new-service
cd new-service
npm init -y
```

2. Install dependencies:
```cmd
npm install express dotenv cors helmet
npm install --save-dev typescript @types/node @types/express nodemon ts-node
```

3. Create `tsconfig.json`, `src/index.ts`, etc.

### Running Tests

```cmd
REM Backend tests
cd backend
npm test

REM Frontend tests
cd frontend
npm test
```

### Building for Production

```cmd
REM Build all services
cd backend
npm run build --workspaces

REM Build frontend
cd frontend
npm run build
```

## Troubleshooting

### Port Already in Use

```cmd
REM Find process using port 3000
netstat -ano | findstr :3000

REM Kill the process
taskkill /PID <PID> /F
```

### Database Connection Issues

1. Check if PostgreSQL is running:
```cmd
net start | findstr PostgreSQL
```

2. Verify connection settings in `.env`

3. Test connection:
```cmd
psql -U careerpilot_user -d careerpilot -h localhost
```

### Module Not Found Errors

```cmd
REM Clear node_modules and reinstall
rmdir /s /q node_modules
del package-lock.json
npm install
```

### TypeScript Errors

```cmd
REM Rebuild TypeScript
npm run build
```

## Next Steps

1. ✅ Complete backend microservices setup
2. ✅ Build React frontend components
3. ✅ Implement assessment system
4. ✅ Integrate AI/ML models
5. ✅ Setup Flutter mobile app
6. ✅ Create web scraping system
7. ✅ Deploy to staging environment

## Useful Commands

```cmd
REM Start all services (from root)
npm run dev

REM Format code
npm run format

REM Lint code
npm run lint

REM View logs
cd backend\auth-service
type logs\combined.log

REM Database backup
pg_dump -U careerpilot_user careerpilot > backup.sql

REM Database restore
psql -U careerpilot_user careerpilot < backup.sql
```

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   React App     │────▶│   API Gateway    │────▶│  Auth Service   │
│   (Frontend)    │     │   (Port 3000)    │     │   (Port 3001)   │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                               │                          │
                               │                          ▼
                               │                  ┌─────────────────┐
                               │                  │   PostgreSQL    │
                               │                  │   (Port 5432)   │
                               │                  └─────────────────┘
                               │
                               ▼
                        ┌──────────────────┐
                        │  Other Services  │
                        │  (Assessment,    │
                        │   College, etc)  │
                        └──────────────────┘
                               │
                               ▼
                        ┌──────────────────┐
                        │   MongoDB        │
                        │   Redis          │
                        └──────────────────┘
```

## Support

For issues or questions:
- 📧 Email: dev@careerpilot.ai
- 💬 Slack: #careerpilot-dev
- 📚 Docs: https://docs.careerpilot.ai

---

**Happy Coding! 🚀**
