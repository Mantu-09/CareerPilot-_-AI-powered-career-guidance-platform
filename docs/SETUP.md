# CareerPilot Development Setup

This guide documents repository paths and package commands verified in the
current checkout. It does not establish which infrastructure dependencies are
required for every service or workflow.

## Prerequisites

The existing project documentation lists the following tools:

- Node.js 18+
- Python 3.10+
- PostgreSQL 15+
- MongoDB 6+
- Redis 7+
- Git
- Flutter SDK 3.x

The required subset depends on the service or workflow being developed.

## Repository setup

From the repository root:

```cmd
cd "d:\MSM ORganization\CarrierPilot"
```

Install frontend dependencies from the frontend directory:

```cmd
cd frontend
call npm install
```

### Backend workspace limitation

The current [`backend/package.json`](../backend/package.json) declares
thirteen npm workspaces, but only these six corresponding package directories
are present in this checkout:

- `backend/shared`
- `backend/auth-service`
- `backend/accommodation-service`
- `backend/ai-service`
- `backend/notes-service`
- `backend/study-groups-service`

Because the manifest and checked-out directories do not match, this guide does
not present `cd backend && npm install` as a verified working backend
installation procedure. Do not create missing workspace directories or change
the manifest as part of local setup without first confirming the intended
repository state.

## AI service

The current AI service is located at `backend/ai-service`. Its package manifest
defines the following development command:

```cmd
cd backend\ai-service
npm run dev
```

This invokes the configured `ts-node-dev --respawn --transpile-only
src/index.ts` command. The repository inspection did not establish a service
URL or port, so none is specified here.

## Database bootstrap and migrations

The repository contains [`setup-postgres.sql`](../setup-postgres.sql), an
existing manual PostgreSQL bootstrap script. It creates the `careerpilot`
database and an initial `users` table.

It is **not** a migration system and has not been proven to initialize the
complete current application schema. Review its statements and effects before
running it against any existing database.

The current `backend/auth-service/package.json` does not define an
`npm run migrate` command. No migration command is prescribed here.

## Environment configuration

The backend repository contains an `.env.example` file. If you are setting up
a local backend environment, copy it to a local `.env` file and provide values
appropriate for that environment:

```cmd
cd backend
copy .env.example .env
notepad .env
```

Do not commit `.env` files, credentials, API keys, or other secrets.

## Development commands

### Auth service

The auth-service package defines:

```cmd
cd backend\auth-service
npm run dev
```

### Frontend

The frontend package defines:

```cmd
cd frontend
npm run dev
```

The configured Vite development server uses port 3000. This document does not
assert that the server starts successfully in every local environment.

## Tests

The backend root package defines `npm test`, which delegates to its declared
workspaces. The workspace mismatch described above may prevent that command
from running successfully in this checkout:

```cmd
cd backend
npm test
```

The frontend package defines:

```cmd
cd frontend
npm test
npm run test:e2e
```

These commands are documented from the package manifest; no test result is
claimed here.

## Production builds

The backend root package defines the following script:

```json
"build": "npm run build --workspaces"
```

From the repository root, invoke that configured workspace build from the
backend directory:

```cmd
cd backend
npm run build --workspaces
```

The command delegates `build` to the workspaces declared in
`backend/package.json`. Because the manifest declares workspace directories
that are absent from this checkout, this guide does not claim that all
declared services build successfully here.

From the repository root, the frontend package defines:

```cmd
cd frontend
npm run build
```

The frontend build runs TypeScript validation, Vite, and `postbuild.js`, and
writes configured output to `frontend/build/`. These are configured commands
only; this guide does not claim that either build currently passes.

## Troubleshooting

### Port already in use

```cmd
netstat -ano | findstr :3000
```

Use the displayed process identifier only after confirming that stopping the
process is appropriate for your local environment.

### Database connection issues

1. Verify the relevant local database service is running.
2. Verify the connection settings in the local `.env`.
3. Test the connection using the database client appropriate for the local
   database configuration.

### Module-not-found errors

Do not remove lockfiles or installed dependencies as a routine troubleshooting
step. First verify that the relevant package directory and dependency
installation are present, then follow the package manager's non-destructive
diagnostics.

### TypeScript errors

Run the build command for the relevant package after checking its local
dependencies and configuration.

## Backup and restore

The following existing PostgreSQL backup commands are retained as operational
examples. Review the target database and output path before running them:

```cmd
pg_dump -U <database-user> <database-name> > backup.sql
psql -U <database-user> <database-name> < backup.sql
```

Do not run restore operations against production or any shared database without
explicit authorization and a verified recovery plan.
