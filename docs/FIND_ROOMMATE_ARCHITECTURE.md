# Find Roommate - System Architecture

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE (React)                          │
│                         http://localhost:3000                            │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
         ┌──────────▼──────┐ ┌─────▼──────┐ ┌─────▼──────────┐
         │  Onboarding     │ │  Search    │ │    Matches     │
         │    Page         │ │   Page     │ │     Page       │
         │                 │ │            │ │                │
         │ - 6 Steps Form  │ │ - Filters  │ │ - Mutual      │
         │ - Validation    │ │ - Cards    │ │ - Liked       │
         │ - Security Check│ │ - Swipe UI │ │ - Received    │
         └─────────────────┘ └────────────┘ └────────────────┘
                    │               │               │
                    └───────────────┼───────────────┘
                                    │ JWT Token Auth
                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                      API LAYER (Express + TypeScript)                    │
│                         http://localhost:3001                            │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┬──────────────────┐
                    │               │               │                  │
         ┌──────────▼──────┐ ┌─────▼──────┐ ┌─────▼──────────┐ ┌────▼────────┐
         │ Authentication  │ │ Profile    │ │    Search      │ │   Match     │
         │   Middleware    │ │ Controller │ │  Controller    │ │ Controller  │
         │                 │ │            │ │                │ │             │
         │ - JWT Verify    │ │ - Create   │ │ - Filter       │ │ - Swipe     │
         │ - Token Check   │ │ - Update   │ │ - Algorithm    │ │ - Calculate │
         │                 │ │ - Get      │ │ - Privacy      │ │ - Notify    │
         └─────────────────┘ └────────────┘ └────────────────┘ └─────────────┘
                                    │               │               │
                                    └───────────────┼───────────────┘
                                                    │ Sequelize ORM
                                                    │
┌─────────────────────────────────────────────────────────────────────────┐
│                      DATABASE LAYER (PostgreSQL)                         │
│                         Database: carrierpilot                           │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
         ┌──────────▼──────┐ ┌─────▼──────────┐ ┌─▼──────────────┐
         │     users       │ │ roommate_      │ │ roommate_      │
         │                 │ │ profiles       │ │ matches        │
         │ - id           │ │                │ │                │
         │ - email        │ │ - user_id (FK) │ │ - profile_id_1 │
         │ - role         │ │ - firstName    │ │ - profile_id_2 │
         │ - ...          │ │ - age          │ │ - overall_score│
         └────────────────┘ │ - gender       │ │ - mutual_match │
                             │ - city         │ │ - liked        │
                             │ - budget       │ │ - created_at   │
                             │ - preferences  │ └────────────────┘
                             │ - lifestyle    │
                             │ - habits       │
                             │ - ...          │
                             └────────────────┘
```

## Data Flow Diagram

### 1. User Onboarding Flow
```
┌──────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────┐
│  User    │─────▶│   Check if   │─────▶│   6-Step     │─────▶│ Create   │
│  Login   │      │   Profile    │      │   Form       │      │ Profile  │
│          │      │   Exists     │      │ Completion   │      │  in DB   │
└──────────┘      └──────────────┘      └──────────────┘      └──────────┘
                         │                                           │
                         │ No Profile                                │
                         ▼                                           ▼
                  ┌─────────────┐                           ┌──────────────┐
                  │  Redirect   │                           │   Redirect   │
                  │    to       │                           │   to Search  │
                  │ Onboarding  │                           │     Page     │
                  └─────────────┘                           └──────────────┘
```

### 2. Search & Matching Flow
```
┌──────────┐      ┌──────────────┐      ┌──────────────┐      ┌──────────┐
│  Apply   │─────▶│   Query DB   │─────▶│   Display    │─────▶│   User   │
│ Filters  │      │  with WHERE  │      │   Profile    │      │  Swipes  │
│          │      │   clauses    │      │    Cards     │      │          │
└──────────┘      └──────────────┘      └──────────────┘      └──────────┘
                                                                     │
                                                                     │
                  ┌─────────────────────────────────────────────────┤
                  │                                                 │
           ┌──────▼──────┐                                   ┌──────▼──────┐
           │    LIKE     │                                   │    PASS     │
           │  (Action)   │                                   │  (Action)   │
           └──────┬──────┘                                   └──────┬──────┘
                  │                                                 │
                  ▼                                                 ▼
         ┌────────────────┐                                ┌────────────────┐
         │  Create Match  │                                │  No Action     │
         │   Record in    │                                │  (Move Next)   │
         │   Database     │                                └────────────────┘
         └────────┬───────┘
                  │
                  ▼
         ┌────────────────┐       Yes        ┌──────────────────┐
         │  Check Other   │─────────────────▶│  🎉 MUTUAL       │
         │  User Liked?   │                  │     MATCH!       │
         └────────────────┘                  │  Share Contact   │
                  │                          └──────────────────┘
                  │ No
                  ▼
         ┌────────────────┐
         │  Store in      │
         │  Pending       │
         │  Matches       │
         └────────────────┘
```

### 3. Match Scoring Algorithm
```
┌─────────────────────────────────────────────────────────────────┐
│                      MATCH SCORE CALCULATION                     │
│                         (0-100 Scale)                            │
└─────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┼───────────────┬───────────────┐
                │               │               │               │
       ┌────────▼────────┐ ┌───▼───────┐ ┌────▼──────┐ ┌──────▼─────┐
       │   LIFESTYLE     │ │  HABITS   │ │  SOCIAL   │ │PREFERENCES │
       │   SCORE (25%)   │ │SCORE (25%)│ │SCORE (25%)│ │ SCORE (25%)│
       └────────┬────────┘ └───┬───────┘ └────┬──────┘ └──────┬─────┘
                │              │              │               │
       ┌────────▼────────┐ ┌──▼──────────┐ ┌─▼─────────┐ ┌───▼────────┐
       │ - Occupation    │ │ - Smoking   │ │- Personal │ │ - Food     │
       │ - Work Schedule │ │ - Drinking  │ │  Type     │ │ - Cooking  │
       │ - Sleep         │ │ - Pets      │ │- Clean    │ │ - Privacy  │
       │   Schedule      │ │             │ │- Social   │ │            │
       └─────────────────┘ └─────────────┘ └───────────┘ └────────────┘
                                │
                                ▼
                    ┌───────────────────────┐
                    │   OVERALL MATCH       │
                    │   SCORE (0-100)       │
                    │                       │
                    │  Score = (Lifestyle + │
                    │   Habits + Social +   │
                    │   Preferences) / 4    │
                    └───────────────────────┘
```

## Security Architecture

### Two-Layer Authentication
```
┌────────────────────────────────────────────────────────────────┐
│                        SECURITY LAYERS                          │
└────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┴───────────────┐
                │                               │
       ┌────────▼────────┐            ┌────────▼────────────┐
       │   LAYER 1:      │            │     LAYER 2:        │
       │  Main Platform  │            │   Roommate Profile  │
       │  Authentication │            │    Registration     │
       └────────┬────────┘            └────────┬────────────┘
                │                              │
       ┌────────▼────────┐            ┌────────▼────────────┐
       │ JWT Token       │            │ Separate Account    │
       │ Validation      │            │ Creation Required   │
       │                 │            │                     │
       │ - Login/        │            │ - Explicit Opt-in   │
       │   Register      │            │ - 6-Step Form       │
       │ - Token Check   │            │ - Additional Data   │
       │ - User Session  │            │ - Privacy Settings  │
       └─────────────────┘            └─────────────────────┘
                │                              │
                └──────────────┬───────────────┘
                               ▼
                    ┌──────────────────┐
                    │  Access Granted  │
                    │   to Roommate    │
                    │    Features      │
                    └──────────────────┘
```

### Privacy Controls
```
┌────────────────────────────────────────────────────────────────┐
│                      PRIVACY SETTINGS                           │
└────────────────────────────────────────────────────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
       ┌────────▼────────┐ ┌───▼───────┐ ┌────▼──────────┐
       │    PUBLIC       │ │ MODERATE  │ │    PRIVATE    │
       └────────┬────────┘ └───┬───────┘ └────┬──────────┘
                │              │              │
       ┌────────▼────────┐ ┌──▼──────────┐ ┌─▼───────────┐
       │ Anyone can see  │ │ Matched     │ │ Only mutual │
       │ full profile    │ │ users see   │ │ matches see │
       │                 │ │ details     │ │ contact     │
       └─────────────────┘ └─────────────┘ └─────────────┘
```

## Component Hierarchy

```
App.tsx
├── AuthProvider
│   └── Router
│       └── Layout
│           ├── Sidebar
│           │   └── Find Roommate Link (/roommate/search)
│           │
│           └── Routes
│               ├── /roommate/onboarding → RoommateOnboarding
│               │   ├── Security Check (Login Required)
│               │   ├── Profile Existence Check
│               │   ├── Step 1: Basic Info
│               │   ├── Step 2: Location & Budget
│               │   ├── Step 3: Accommodation
│               │   ├── Step 4: Lifestyle
│               │   ├── Step 5: Habits
│               │   └── Step 6: Personality & Bio
│               │
│               ├── /roommate/search → RoommateSearch
│               │   ├── Security Check (Login + Profile Required)
│               │   ├── Filter Panel
│               │   ├── Profile Cards
│               │   └── Swipe Actions (Like/Pass/Super Like)
│               │
│               └── /roommate/matches → RoommateMatches
│                   ├── Security Check
│                   ├── Filter Tabs (Mutual/Liked/Received)
│                   └── Match Cards Grid
```

## Database Schema Relationships

```
┌───────────────────┐
│      users        │
│ ─────────────────│
│ PK: id           │
│    email         │
│    password_hash │
│    role          │
└────────┬──────────┘
         │
         │ 1:1
         │
         ▼
┌──────────────────────┐
│  roommate_profiles   │
│ ────────────────────│
│ PK: id              │
│ FK: user_id         │────┐
│    first_name       │    │
│    last_name        │    │
│    age              │    │
│    gender           │    │
│    current_city     │    │
│    preferred_city   │    │
│    budget_min       │    │
│    budget_max       │    │
│    occupation       │    │
│    sleep_schedule   │    │
│    food_preference  │    │
│    smoking_pref     │    │
│    drinking_pref    │    │
│    pet_friendly     │    │
│    personality_type │    │
│    cleanliness      │    │
│    social_level     │    │
│    bio              │    │
│    privacy_level    │    │
│    ...             │    │
└──────────┬───────────┘    │
           │                │
           │ M:N            │ M:N
           │                │
           ▼                ▼
    ┌──────────────────────────┐
    │   roommate_matches       │
    │ ────────────────────────│
    │ PK: id                  │
    │ FK: profile_id_1        │◄──┘
    │ FK: profile_id_2        │
    │    overall_score        │
    │    lifestyle_score      │
    │    habits_score         │
    │    social_score         │
    │    preferences_score    │
    │    mutual_match         │
    │    liked                │
    │    super_liked          │
    │    passed               │
    │    blocked              │
    │    matched_at           │
    │    created_at           │
    └─────────────────────────┘
```

## API Endpoint Flow

```
┌────────────────────────────────────────────────────────────────┐
│                    API ENDPOINTS WORKFLOW                       │
└────────────────────────────────────────────────────────────────┘

1. CHECK PROFILE
   GET /api/v1/roommate/check
   ├─ Headers: Authorization: Bearer <token>
   ├─ Process: Check if user_id exists in roommate_profiles
   └─ Response: { hasProfile: true/false }

2. CREATE PROFILE
   POST /api/v1/roommate/profile
   ├─ Headers: Authorization, Content-Type: application/json
   ├─ Body: { firstName, lastName, age, gender, ... (50+ fields) }
   ├─ Validation: Age range, budget, bio length
   └─ Response: { success: true, profileId: <id> }

3. SEARCH ROOMMATES
   GET /api/v1/roommate/search?city=Pune&budgetMin=10000...
   ├─ Headers: Authorization
   ├─ Query Params: city, budget, gender, occupation, food, smoking, pets
   ├─ Process: 
   │   1. Filter by criteria
   │   2. Exclude own profile
   │   3. Exclude already matched/passed
   │   4. Calculate match scores
   │   5. Sort by score (descending)
   └─ Response: { profiles: [...], count: <n> }

4. SWIPE ACTION
   POST /api/v1/roommate/swipe
   ├─ Headers: Authorization, Content-Type: application/json
   ├─ Body: { targetUserId: <id>, action: 'like'|'pass'|'super_like' }
   ├─ Process:
   │   1. Create/Update match record
   │   2. Check if other user already liked
   │   3. If yes, set mutual_match = true
   └─ Response: { success: true, mutualMatch: true/false }

5. GET MATCHES
   GET /api/v1/roommate/matches?status=mutual
   ├─ Headers: Authorization
   ├─ Query: status = 'mutual' | 'liked' | 'received'
   ├─ Process:
   │   mutual: WHERE mutual_match = true
   │   liked: WHERE liked = true AND mutual = false
   │   received: WHERE other user liked me
   └─ Response: { matches: [...], count: <n> }
```

## Technology Stack Summary

```
┌─────────────────────────────────────────────────────────────┐
│                     TECHNOLOGY STACK                         │
└─────────────────────────────────────────────────────────────┘

FRONTEND
├── React 18
├── TypeScript
├── React Router v6
├── Tailwind CSS
├── Lucide Icons
├── Context API (AuthContext)
└── Fetch API

BACKEND
├── Node.js
├── Express.js
├── TypeScript
├── Sequelize ORM
├── JWT Authentication
├── bcrypt (Password Hashing)
└── PostgreSQL Driver (pg)

DATABASE
├── PostgreSQL 14+
├── Indexes for Performance
├── Triggers for Timestamps
└── Foreign Key Constraints

DEVELOPMENT
├── VS Code
├── ESLint
├── Prettier
└── Git
```

---

**Architecture Status:** ✅ **PRODUCTION READY**  
**Last Updated:** January 29, 2026
