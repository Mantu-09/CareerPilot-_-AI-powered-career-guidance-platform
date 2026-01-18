# 🗄️ Database Setup Guide

**Platform**: Windows  
**Date**: November 13, 2025  
**Required Databases**: PostgreSQL 15+ | MongoDB 6+

---

## 📋 Overview

CareerPilot uses two database systems:
1. **PostgreSQL** - For structured data (users, profiles, applications)
2. **MongoDB** - For flexible data (assessments, results, analytics)

---

## 1️⃣ PostgreSQL Setup

### Step 1: Download PostgreSQL

1. Visit: https://www.postgresql.org/download/windows/
2. Download **PostgreSQL 15** or later (recommended: PostgreSQL 16)
3. Use the installer from EnterpriseDB (includes pgAdmin)

### Step 2: Install PostgreSQL

1. Run the installer (`postgresql-16-windows-x64.exe`)
2. Installation settings:
   ```
   Installation Directory: C:\Program Files\PostgreSQL\16
   Data Directory: C:\Program Files\PostgreSQL\16\data
   Port: 5432 (default)
   Locale: English, United States
   ```
3. **Set superuser (postgres) password**: Choose a strong password (remember this!)
4. Install Stack Builder components (optional, can skip)
5. Click "Finish"

### Step 3: Verify Installation

Open Command Prompt:
```cmd
psql --version
```
Expected output: `psql (PostgreSQL) 16.x`

If command not found, add to PATH:
```
C:\Program Files\PostgreSQL\16\bin
```

### Step 4: Create Database

**Option A: Using pgAdmin (GUI)**

1. Open pgAdmin 4 (installed with PostgreSQL)
2. Connect to PostgreSQL (localhost)
3. Right-click "Databases" → "Create" → "Database"
4. Database name: `careerpilot`
5. Owner: `postgres`
6. Click "Save"

**Option B: Using Command Line**

```cmd
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE careerpilot;

# Create user (optional, for production)
CREATE USER careerpilot_user WITH PASSWORD 'your_password_here';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE careerpilot TO careerpilot_user;

# Exit
\q
```

### Step 5: Test Connection

```cmd
psql -U postgres -d careerpilot
```

You should see:
```
careerpilot=#
```

Type `\l` to list databases. You should see `careerpilot` in the list.

### Step 6: Configure Auth Service

Update `backend/auth-service/.env`:

```env
# If using postgres user (development)
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/careerpilot

# If using custom user (production)
DATABASE_URL=postgresql://careerpilot_user:your_password_here@localhost:5432/careerpilot
```

**Important**: Replace `YOUR_PASSWORD` with your actual PostgreSQL password!

### Step 7: Initialize Database Schema

The auth service will auto-create tables on first run:

```cmd
cd backend\auth-service
npm run dev
```

Watch for: `✅ Database connected successfully`

Tables created:
- `users` - User accounts
- `student_profiles` - Student information
- `parent_profiles` - Parent information
- `counselor_profiles` - Counselor information

---

## 2️⃣ MongoDB Setup

### Step 1: Download MongoDB

1. Visit: https://www.mongodb.com/try/download/community
2. Select:
   - Version: **7.0.x** (latest stable)
   - Platform: **Windows x64**
   - Package: **MSI**
3. Click "Download"

### Step 2: Install MongoDB

1. Run the installer (`mongodb-windows-x86_64-7.0.x.msi`)
2. Installation type: **Complete**
3. Service Configuration:
   ```
   ✅ Install MongoDB as a Service
   Service Name: MongoDB
   Data Directory: C:\Program Files\MongoDB\Server\7.0\data
   Log Directory: C:\Program Files\MongoDB\Server\7.0\log
   ```
4. **Install MongoDB Compass**: ✅ Yes (GUI tool)
5. Click "Install"

### Step 3: Verify Installation

Open Command Prompt:
```cmd
mongod --version
```

Expected output:
```
db version v7.0.x
Build Info: ...
```

If command not found, add to PATH:
```
C:\Program Files\MongoDB\Server\7.0\bin
```

### Step 4: Check MongoDB Service

```cmd
# Check if service is running
sc query MongoDB
```

Expected: `STATE: 4 RUNNING`

If not running:
```cmd
net start MongoDB
```

### Step 5: Create Database

**Option A: Using MongoDB Compass (GUI)**

1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Click "Create Database"
4. Database name: `careerpilot_assessments`
5. Collection name: `assessmentattempts`
6. Click "Create Database"

**Option B: Using MongoDB Shell**

```cmd
# Connect to MongoDB
mongosh

# Switch to database (creates if doesn't exist)
use careerpilot_assessments

# Create a collection
db.createCollection("assessmentattempts")

# Verify
show dbs
show collections

# Exit
exit
```

### Step 6: Test Connection

```cmd
mongosh mongodb://localhost:27017/careerpilot_assessments
```

You should see:
```
test> use careerpilot_assessments
switched to db careerpilot_assessments
careerpilot_assessments>
```

### Step 7: Configure Assessment Service

The `.env` file is already configured:
```env
MONGODB_URI=mongodb://localhost:27017/careerpilot_assessments
```

No changes needed unless you:
- Changed the default port
- Added authentication
- Use a different database name

### Step 8: Initialize Collections

The assessment service will auto-create collections on first run:

```cmd
cd backend\assessment-service
npm run dev
```

Watch for: `✅ MongoDB connected successfully`

Collections created:
- `assessmentattempts` - In-progress assessments
- `assessmentresults` - Completed results

---

## 3️⃣ Verify Both Databases

### Quick Test Script

Create `backend/test-db-connection.js`:

```javascript
// Test PostgreSQL
const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/careerpilot');

sequelize.authenticate()
  .then(() => console.log('✅ PostgreSQL connected'))
  .catch(err => console.error('❌ PostgreSQL error:', err.message));

// Test MongoDB
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/careerpilot_assessments')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err.message));
```

Run:
```cmd
cd backend
node test-db-connection.js
```

---

## 4️⃣ Start Services

### Terminal 1: Auth Service
```cmd
cd backend\auth-service
npm run dev
```

Expected output:
```
✅ Database connected successfully
🚀 Auth Service running on port 3001
Health check: http://localhost:3001/health
```

### Terminal 2: Assessment Service
```cmd
cd backend\assessment-service
npm run dev
```

Expected output:
```
✅ MongoDB connected successfully
🚀 Assessment Service running on port 3002
Health check: http://localhost:3002/health
```

### Terminal 3: Frontend
```cmd
cd frontend
npm run dev
```

Expected output:
```
➜  Local:   http://localhost:5173/
```

---

## 5️⃣ Test API Endpoints

### Test Auth Service

**Health Check:**
```bash
curl http://localhost:3001/health
```

Expected: `{"status":"ok","timestamp":"..."}`

**Register User:**
```bash
curl -X POST http://localhost:3001/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"Test@1234\",\"fullName\":\"Test User\",\"role\":\"student\",\"phoneNumber\":\"+1234567890\"}"
```

Expected: `{"success":true,"data":{...}}`

### Test Assessment Service

**Health Check:**
```bash
curl http://localhost:3002/health
```

Expected: `{"status":"ok","timestamp":"..."}`

**Get Questions:**
```bash
curl http://localhost:3002/api/v1/assessment/questions/big-five
```

Expected: `{"success":true,"data":[...]}`

---

## 🔧 Troubleshooting

### PostgreSQL Issues

**Problem**: `psql: command not found`
- **Solution**: Add `C:\Program Files\PostgreSQL\16\bin` to PATH

**Problem**: `FATAL: password authentication failed`
- **Solution**: Check password in `.env` matches PostgreSQL password

**Problem**: `database "careerpilot" does not exist`
- **Solution**: Run `CREATE DATABASE careerpilot;` in psql

**Problem**: Port 5432 already in use
- **Solution**: Check if another PostgreSQL instance is running

### MongoDB Issues

**Problem**: `mongod: command not found`
- **Solution**: Add `C:\Program Files\MongoDB\Server\7.0\bin` to PATH

**Problem**: MongoDB service not running
- **Solution**: `net start MongoDB`

**Problem**: `MongoServerError: Authentication failed`
- **Solution**: Remove auth from connection string or configure users

**Problem**: Port 27017 already in use
- **Solution**: Check if another MongoDB instance is running

### Connection Issues

**Problem**: Services can't connect to databases
- Check if databases are running
- Verify `.env` connection strings
- Check firewall settings
- Ensure correct ports (5432 for PostgreSQL, 27017 for MongoDB)

**Problem**: TypeScript errors on startup
- Run `npm install` again
- Check `tsconfig.json` configuration
- Ensure all dependencies are installed

---

## 📊 Database Management Tools

### PostgreSQL Tools

**pgAdmin 4** (Installed with PostgreSQL)
- URL: http://localhost:8080 or desktop app
- Features: Query editor, schema designer, backup/restore
- Best for: Database administration, query testing

**Alternative**: DBeaver (Universal database tool)
- Download: https://dbeaver.io/download/
- Supports PostgreSQL, MySQL, MongoDB, and more

### MongoDB Tools

**MongoDB Compass** (Installed with MongoDB)
- Connection: `mongodb://localhost:27017`
- Features: Visual query builder, aggregation pipeline, schema analyzer
- Best for: Data exploration, performance analysis

**Alternative**: Studio 3T
- Download: https://studio3t.com/download/
- Features: IntelliShell, visual query builder, data import/export

---

## 🔒 Production Considerations

### PostgreSQL Production Setup

1. **Create dedicated user** (not postgres superuser)
2. **Enable SSL** connections
3. **Configure pg_hba.conf** for access control
4. **Regular backups** with pg_dump
5. **Connection pooling** (already using Sequelize pool)
6. **Monitor performance** with pg_stat_statements

### MongoDB Production Setup

1. **Enable authentication**:
   ```javascript
   use admin
   db.createUser({
     user: "careerpilot_admin",
     pwd: "strong_password",
     roles: ["readWrite", "dbAdmin"]
   })
   ```

2. **Update connection string**:
   ```
   mongodb://careerpilot_admin:password@localhost:27017/careerpilot_assessments
   ```

3. **Enable replica sets** for high availability
4. **Regular backups** with mongodump
5. **Index optimization** for queries
6. **Monitor with MongoDB Atlas** or Ops Manager

---

## ✅ Success Checklist

- [ ] PostgreSQL 15+ installed and running
- [ ] MongoDB 6+ installed and running
- [ ] Database `careerpilot` created in PostgreSQL
- [ ] Database `careerpilot_assessments` created in MongoDB
- [ ] `.env` files configured with correct credentials
- [ ] Auth service starts without errors
- [ ] Assessment service starts without errors
- [ ] Can register a test user via API
- [ ] Can fetch assessment questions via API
- [ ] pgAdmin/Compass installed for database management

---

## 🎯 Next Steps

Once databases are set up and services are running:

1. **Test all API endpoints** with Postman or curl
2. **Create test user accounts** for different roles
3. **Run assessment flow** end-to-end
4. **Build frontend components** to interact with APIs
5. **Set up Redis** for caching (optional for now)

---

**Need Help?** Check the troubleshooting section or review service logs in:
- `backend/auth-service/logs/`
- `backend/assessment-service/logs/`

**Ready to code!** 🚀
