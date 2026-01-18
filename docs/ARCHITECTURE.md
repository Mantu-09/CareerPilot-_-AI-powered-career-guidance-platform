# 🏗️ CareerPilot - Architecture & Development Standards

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Folder Structure](#folder-structure)
3. [Naming Conventions](#naming-conventions)
4. [Development Workflow](#development-workflow)
5. [Code Standards](#code-standards)
6. [API Design Guidelines](#api-design-guidelines)
7. [Database Schema Conventions](#database-schema-conventions)
8. [Testing Strategy](#testing-strategy)
9. [Deployment Process](#deployment-process)
10. [Onboarding New Developers](#onboarding-new-developers)

---

## 🎯 Project Overview

**CareerPilot** is a vertical AI platform for student career guidance built with:
- **Architecture**: Microservices
- **Backend**: Node.js + TypeScript + Express
- **Frontend**: React + TypeScript + Vite
- **Mobile**: Flutter (Dart)
- **AI/ML**: Python + FastAPI
- **Databases**: PostgreSQL (primary) + MongoDB (documents) + Redis (cache)

---

## 📁 Folder Structure (Global Standard)

```
CareerPilot/
│
├── 📂 backend/                          # All backend services
│   ├── 📂 shared/                       # Shared utilities across services
│   │   ├── src/
│   │   │   ├── config/                  # Shared configuration
│   │   │   ├── types/                   # TypeScript type definitions
│   │   │   ├── utils/                   # Utility functions
│   │   │   ├── constants/               # Global constants
│   │   │   ├── validators/              # Reusable validators
│   │   │   └── index.ts                 # Export barrel
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── 📂 services/                     # Microservices directory
│   │   ├── 📂 auth-service/             # Authentication & User Management
│   │   │   ├── src/
│   │   │   │   ├── config/              # Service-specific config
│   │   │   │   │   └── database.config.ts
│   │   │   │   ├── controllers/         # Business logic
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   └── user.controller.ts
│   │   │   │   ├── models/              # Database models
│   │   │   │   │   ├── User.model.ts
│   │   │   │   │   └── Session.model.ts
│   │   │   │   ├── routes/              # API routes
│   │   │   │   │   ├── auth.routes.ts
│   │   │   │   │   └── user.routes.ts
│   │   │   │   ├── services/            # Service layer (business logic)
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   └── token.service.ts
│   │   │   │   ├── middleware/          # Express middleware
│   │   │   │   │   ├── auth.middleware.ts
│   │   │   │   │   ├── error.middleware.ts
│   │   │   │   │   └── validation.middleware.ts
│   │   │   │   ├── validators/          # Input validation schemas
│   │   │   │   │   └── auth.validators.ts
│   │   │   │   ├── utils/               # Service-specific utilities
│   │   │   │   │   └── password.util.ts
│   │   │   │   ├── types/               # Service-specific types
│   │   │   │   │   └── auth.types.ts
│   │   │   │   ├── tests/               # Unit & integration tests
│   │   │   │   │   ├── unit/
│   │   │   │   │   └── integration/
│   │   │   │   ├── app.ts               # Express app configuration
│   │   │   │   └── server.ts            # Server entry point
│   │   │   ├── .env.example
│   │   │   ├── package.json
│   │   │   ├── tsconfig.json
│   │   │   └── README.md                # Service documentation
│   │   │
│   │   ├── 📂 assessment-service/       # Psychometric Assessments
│   │   ├── 📂 recommendation-service/   # AI Career Recommendations
│   │   ├── 📂 college-service/          # College Database & Search
│   │   ├── 📂 application-service/      # Application Management
│   │   ├── 📂 notification-service/     # Email/SMS Notifications
│   │   └── 📂 api-gateway/              # API Gateway & Orchestration
│   │
│   ├── 📂 database/                     # Database migrations & seeds
│   │   ├── migrations/
│   │   │   ├── 001_create_users_table.sql
│   │   │   └── 002_create_assessments_table.sql
│   │   ├── seeds/
│   │   │   ├── 001_seed_colleges.sql
│   │   │   └── 002_seed_questions.sql
│   │   └── README.md
│   │
│   ├── .env.example                     # Global environment template
│   ├── package.json                     # Workspace configuration
│   └── README.md
│
├── 📂 frontend/                         # React web application
│   ├── public/                          # Static assets
│   │   ├── images/
│   │   ├── icons/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── 📂 api/                      # API client layer
│   │   │   ├── client.ts                # Axios configuration
│   │   │   ├── auth.api.ts              # Auth API calls
│   │   │   ├── assessment.api.ts        # Assessment API calls
│   │   │   └── college.api.ts
│   │   ├── 📂 components/               # Reusable UI components
│   │   │   ├── common/                  # Generic components
│   │   │   │   ├── Button/
│   │   │   │   │   ├── Button.tsx
│   │   │   │   │   ├── Button.test.tsx
│   │   │   │   │   └── Button.module.css
│   │   │   │   ├── Input/
│   │   │   │   ├── Card/
│   │   │   │   └── Modal/
│   │   │   ├── layout/                  # Layout components
│   │   │   │   ├── Header/
│   │   │   │   ├── Footer/
│   │   │   │   └── Sidebar/
│   │   │   └── features/                # Feature-specific components
│   │   │       ├── auth/
│   │   │       ├── assessment/
│   │   │       └── college/
│   │   ├── 📂 pages/                    # Page components (routes)
│   │   │   ├── HomePage/
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── HomePage.test.tsx
│   │   │   │   └── index.ts
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage/
│   │   │   │   └── RegisterPage/
│   │   │   ├── student/
│   │   │   │   ├── DashboardPage/
│   │   │   │   ├── AssessmentPage/
│   │   │   │   └── ResultsPage/
│   │   │   └── parent/
│   │   ├── 📂 store/                    # Redux state management
│   │   │   ├── slices/
│   │   │   │   ├── auth.slice.ts
│   │   │   │   ├── assessment.slice.ts
│   │   │   │   └── college.slice.ts
│   │   │   ├── hooks.ts                 # Typed hooks
│   │   │   └── index.ts                 # Store configuration
│   │   ├── 📂 hooks/                    # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useAssessment.ts
│   │   │   └── useLocalStorage.ts
│   │   ├── 📂 utils/                    # Utility functions
│   │   │   ├── format.util.ts
│   │   │   ├── validation.util.ts
│   │   │   └── date.util.ts
│   │   ├── 📂 constants/                # Constants & enums
│   │   │   ├── routes.constant.ts
│   │   │   ├── api.constant.ts
│   │   │   └── app.constant.ts
│   │   ├── 📂 types/                    # TypeScript types
│   │   │   ├── user.types.ts
│   │   │   ├── assessment.types.ts
│   │   │   └── api.types.ts
│   │   ├── 📂 styles/                   # Global styles
│   │   │   ├── globals.css
│   │   │   ├── variables.css
│   │   │   └── theme.ts
│   │   ├── 📂 assets/                   # Images, fonts, etc.
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── vite-env.d.ts
│   ├── .env.example
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── README.md
│
├── 📂 mobile/                           # Flutter mobile app
│   ├── lib/
│   │   ├── core/                        # Core functionality
│   │   │   ├── config/
│   │   │   ├── constants/
│   │   │   └── utils/
│   │   ├── data/                        # Data layer
│   │   │   ├── models/
│   │   │   ├── repositories/
│   │   │   └── data_sources/
│   │   ├── domain/                      # Business logic
│   │   │   ├── entities/
│   │   │   └── use_cases/
│   │   ├── presentation/                # UI layer
│   │   │   ├── pages/
│   │   │   ├── widgets/
│   │   │   └── providers/
│   │   └── main.dart
│   ├── pubspec.yaml
│   └── README.md
│
├── 📂 ai-ml/                            # Python AI/ML services
│   ├── src/
│   │   ├── api/                         # FastAPI routes
│   │   │   ├── v1/
│   │   │   │   ├── recommendation.py
│   │   │   │   └── chatbot.py
│   │   │   └── dependencies.py
│   │   ├── models/                      # ML models
│   │   │   ├── career_recommender/
│   │   │   │   ├── model.py
│   │   │   │   ├── train.py
│   │   │   │   └── predict.py
│   │   │   └── chatbot/
│   │   ├── services/                    # Business logic
│   │   │   ├── recommendation.service.py
│   │   │   └── embedding.service.py
│   │   ├── utils/
│   │   ├── config/
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── README.md
│
├── 📂 docs/                             # Documentation
│   ├── api/                             # API documentation
│   │   ├── auth-service.md
│   │   ├── assessment-service.md
│   │   └── openapi.yaml
│   ├── architecture/                    # Architecture diagrams
│   │   ├── system-architecture.png
│   │   ├── database-schema.png
│   │   └── deployment-diagram.png
│   ├── guides/                          # Developer guides
│   │   ├── SETUP.md
│   │   ├── CONTRIBUTING.md
│   │   ├── CODING_STANDARDS.md
│   │   └── DEPLOYMENT.md
│   ├── PROJECT_STATUS.md
│   ├── NEXT_STEPS.md
│   └── CHANGELOG.md
│
├── 📂 scripts/                          # Utility scripts
│   ├── setup/
│   │   ├── install-dependencies.sh
│   │   └── setup-database.sh
│   ├── deploy/
│   │   └── deploy-production.sh
│   └── utils/
│       └── generate-types.sh
│
├── 📂 infrastructure/                   # Infrastructure as Code
│   ├── docker/
│   │   ├── docker-compose.yml
│   │   ├── docker-compose.prod.yml
│   │   └── Dockerfile.*
│   ├── kubernetes/
│   │   ├── deployments/
│   │   └── services/
│   └── terraform/
│
├── 📂 tests/                            # E2E & integration tests
│   ├── e2e/
│   ├── integration/
│   └── performance/
│
├── .gitignore
├── .eslintrc.js
├── .prettierrc
├── package.json
├── README.md
└── DEVELOPMENT_SUMMARY.md
```

---

## 🏷️ Naming Conventions

### File Naming

| Type | Convention | Example |
|------|------------|---------|
| **Components** | PascalCase.tsx | `Button.tsx`, `UserProfile.tsx` |
| **Pages** | PascalCase/index.tsx | `LoginPage/index.tsx` |
| **Utilities** | camelCase.util.ts | `format.util.ts`, `validation.util.ts` |
| **Types** | camelCase.types.ts | `user.types.ts`, `api.types.ts` |
| **Constants** | camelCase.constant.ts | `routes.constant.ts` |
| **Services** | camelCase.service.ts | `auth.service.ts` |
| **Controllers** | camelCase.controller.ts | `auth.controller.ts` |
| **Models** | PascalCase.model.ts | `User.model.ts` |
| **Routes** | camelCase.routes.ts | `auth.routes.ts` |
| **Middleware** | camelCase.middleware.ts | `auth.middleware.ts` |
| **Validators** | camelCase.validators.ts | `auth.validators.ts` |
| **Tests** | filename.test.ts | `auth.service.test.ts` |
| **Config** | camelCase.config.ts | `database.config.ts` |

### Code Naming

| Type | Convention | Example |
|------|------------|---------|
| **Variables** | camelCase | `userName`, `isLoggedIn` |
| **Constants** | UPPER_SNAKE_CASE | `API_BASE_URL`, `MAX_ATTEMPTS` |
| **Functions** | camelCase (verb) | `getUserById`, `validateEmail` |
| **Classes** | PascalCase | `UserService`, `AuthController` |
| **Interfaces** | I + PascalCase | `IUser`, `IAuthResponse` |
| **Types** | PascalCase | `UserRole`, `AssessmentType` |
| **Enums** | PascalCase | `UserStatus`, `SubscriptionTier` |
| **Components** | PascalCase | `LoginForm`, `AssessmentCard` |

### API Endpoints

```
Convention: /api/{version}/{resource}/{action}

Examples:
POST   /api/v1/auth/register
GET    /api/v1/users/:id
GET    /api/v1/assessments
POST   /api/v1/assessments/:id/submit
GET    /api/v1/colleges/search
```

### Database Tables

```
Convention: plural_snake_case

Examples:
users
student_profiles
assessment_results
college_applications
career_recommendations
```

### Database Columns

```
Convention: snake_case

Examples:
user_id
created_at
email_verified
subscription_tier
```

---

## 🔄 Development Workflow

### 1. Feature Development Process

```
1. Create Feature Branch
   git checkout -b feature/assessment-big-five

2. Develop with TDD
   - Write test first
   - Implement feature
   - Refactor

3. Code Review Checklist
   ✅ Tests passing
   ✅ TypeScript strict mode
   ✅ No console.logs
   ✅ Error handling complete
   ✅ Documentation updated

4. Merge to Development
   git checkout development
   git merge feature/assessment-big-five

5. Deploy to Staging
   npm run deploy:staging

6. QA Testing
   - Manual testing
   - Automated E2E tests

7. Merge to Main
   git checkout main
   git merge development

8. Deploy to Production
   npm run deploy:production
```

### 2. Branch Strategy

```
main           → Production (stable)
├── development → Staging (integration)
│   ├── feature/assessment-service
│   ├── feature/ai-recommendations
│   ├── bugfix/login-validation
│   └── hotfix/security-patch
```

### 3. Commit Message Convention

```
Format: <type>(<scope>): <subject>

Types:
feat:     New feature
fix:      Bug fix
docs:     Documentation
style:    Formatting
refactor: Code restructuring
test:     Adding tests
chore:    Maintenance

Examples:
feat(auth): add email verification
fix(assessment): resolve scoring calculation bug
docs(api): update authentication endpoints
refactor(college): optimize search algorithm
test(user): add unit tests for user service
```

---

## 💻 Code Standards

### TypeScript Best Practices

```typescript
// ✅ GOOD: Explicit types
interface UserCreateRequest {
  email: string;
  password: string;
  role: UserRole;
}

function createUser(data: UserCreateRequest): Promise<IUser> {
  // implementation
}

// ❌ BAD: Implicit any
function createUser(data): any {
  // implementation
}

// ✅ GOOD: Use enums for constants
enum UserRole {
  STUDENT = 'student',
  PARENT = 'parent',
  COUNSELOR = 'counselor'
}

// ❌ BAD: Magic strings
const role = 'student';

// ✅ GOOD: Proper error handling
try {
  const user = await userService.create(data);
  return res.json({ success: true, data: user });
} catch (error) {
  logger.error('User creation failed:', error);
  next(error);
}

// ❌ BAD: Swallow errors
try {
  const user = await userService.create(data);
} catch (error) {
  // Silent fail
}
```

### React Best Practices

```tsx
// ✅ GOOD: Functional components with TypeScript
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  variant = 'primary',
  disabled = false
}) => {
  return (
    <button
      onClick={onClick}
      className={`btn btn-${variant}`}
      disabled={disabled}
    >
      {label}
    </button>
  );
};

// ✅ GOOD: Custom hooks for logic reuse
export const useAuth = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  
  const login = useCallback(async (credentials: LoginRequest) => {
    const response = await authAPI.login(credentials);
    dispatch(setUser(response.user));
  }, [dispatch]);
  
  return { user, login };
};

// ✅ GOOD: Proper file organization
// LoginPage/
//   ├── LoginPage.tsx        (main component)
//   ├── LoginForm.tsx        (sub-component)
//   ├── useLoginForm.ts      (custom hook)
//   ├── loginPage.test.tsx   (tests)
//   └── index.ts             (barrel export)
```

---

## 🌐 API Design Guidelines

### RESTful Principles

```
1. Resource-Based URLs
   ✅ /api/v1/users/:id
   ❌ /api/v1/getUser/:id

2. HTTP Methods
   GET    - Retrieve resource(s)
   POST   - Create resource
   PUT    - Update entire resource
   PATCH  - Update partial resource
   DELETE - Delete resource

3. Response Format (Standardized)
   {
     "success": true,
     "data": { ... },
     "message": "Operation successful",
     "meta": {
       "page": 1,
       "limit": 20,
       "total": 100
     }
   }

4. Error Format (Standardized)
   {
     "success": false,
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Invalid input data",
       "details": [
         {
           "field": "email",
           "message": "Invalid email format"
         }
       ]
     }
   }

5. Status Codes
   200 - OK
   201 - Created
   400 - Bad Request
   401 - Unauthorized
   403 - Forbidden
   404 - Not Found
   500 - Internal Server Error
```

---

## 🗄️ Database Schema Conventions

### Table Design

```sql
-- Users table example
CREATE TABLE users (
  -- Primary Key: Always 'id'
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Foreign Keys: resource_id
  parent_id UUID REFERENCES users(id),
  
  -- Columns: snake_case
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  
  -- Timestamps: Always include
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL  -- Soft delete
);

-- Indexes: idx_table_column
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
```

---

## 🧪 Testing Strategy

### Test Pyramid

```
        /\
       /E2E\         (10%) - End-to-end tests
      /------\
     /Integr.\      (30%) - Integration tests
    /----------\
   /   Unit     \   (60%) - Unit tests
  /--------------\
```

### Test File Organization

```
src/
├── services/
│   ├── auth.service.ts
│   └── auth.service.test.ts
└── controllers/
    ├── auth.controller.ts
    └── auth.controller.test.ts
```

---

## 🚀 Deployment Process

### Environment Pipeline

```
Development → Staging → Production

1. Development (Automatic)
   - Push to 'development' branch
   - GitHub Actions runs tests
   - Auto-deploy to dev environment

2. Staging (Manual)
   - Create PR: development → main
   - Code review required
   - Deploy to staging
   - QA testing

3. Production (Manual + Approval)
   - Merge to main
   - Manual deployment trigger
   - Smoke tests
   - Monitor metrics
```

---

## 👨‍💻 Onboarding New Developers

### Day 1 Checklist

```
✅ Setup development environment
   - Install Node.js, PostgreSQL, MongoDB, Redis
   - Clone repository
   - Install dependencies

✅ Read documentation
   - README.md
   - ARCHITECTURE.md
   - SETUP.md
   - CONTRIBUTING.md

✅ Run project locally
   - Start all services
   - Test authentication flow
   - Run test suite

✅ First contribution
   - Fix a "good first issue"
   - Follow PR template
   - Get code reviewed
```

### Weekly Sync

```
Monday:    Sprint planning
Wednesday: Technical discussion
Friday:    Code review & demo
```

---

## 📚 Documentation Requirements

### Every Service Must Have

1. **README.md**
   - Overview
   - Installation
   - API endpoints
   - Environment variables
   - Testing

2. **API Documentation**
   - OpenAPI/Swagger spec
   - Request/response examples
   - Error codes

3. **Code Comments**
   - JSDoc for functions
   - Inline comments for complex logic
   - TODO comments for future work

---

## 🔧 Tools & Extensions (Recommended)

### VS Code Extensions

```
- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- GitLens
- Thunder Client
- Docker
- MongoDB for VS Code
```

### Chrome Extensions

```
- React Developer Tools
- Redux DevTools
- JSON Formatter
```

---

**This document is a living guide. Update as the project evolves!**

Last Updated: November 13, 2025
