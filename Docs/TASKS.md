# PROJECT GUARDIAN

# TASKS.md

Status: Active

Purpose: Execution Backlog

---

# CURRENT PHASE

```txt
PHASE 8
GUARDIAN AGENTS
```

Current Sprint:

```txt
SPRINT 9 — Agent Execution (Complete)
```

Previous:

```txt
SPRINT 8 — Agent CRUD (Complete)
```

---

# PRIORITY LEGEND

```txt
P0 = Critical

P1 = High

P2 = Medium

P3 = Low
```

---

# SPRINT 0.1

## Repository Setup

Priority:

```txt
P0
```

Tasks:

- [x] Create GitHub repository
- [ ] Configure repository description
- [x] Configure license
- [x] Configure README
- [x] Configure issue templates
- [x] Configure pull request template

---

## Monorepo

Priority:

```txt
P0
```

Tasks:

- [x] Create PNPM workspace
- [x] Configure workspace packages
- [x] Configure root package.json
- [x] Configure tsconfig base
- [x] Configure environment strategy
- [x] Configure Turborepo

---

## Code Quality

Priority:

```txt
P0
```

Tasks:

- [x] Configure ESLint
- [x] Configure Prettier
- [x] Configure Husky
- [x] Configure Lint Staged
- [x] Configure Commitlint

---

## CI

Priority:

```txt
P1
```

Tasks:

- [x] GitHub Actions
- [x] Lint Workflow
- [x] Build Workflow

---

# SPRINT 0.2

## Backend

Priority:

```txt
P0
```

Tasks:

- [x] Create NestJS app
- [x] Configure Swagger
- [x] Configure ValidationPipe
- [x] Configure ConfigModule
- [x] Configure Health Check

---

## Frontend

Priority:

```txt
P0
```

Tasks:

- [x] Create Next.js app
- [x] Configure Tailwind
- [x] Configure Shadcn
- [x] Configure TanStack Query
- [x] Configure Layout

---

# SPRINT 0.3

## Database

Priority:

```txt
P0
```

Tasks:

- [x] Configure PostgreSQL
- [x] Configure Prisma
- [x] Create first migration

---

## Entities

Priority:

```txt
P0
```

Tasks:

- [x] Users
- [x] Workspaces
- [x] Projects

---

## Authentication Foundation

Priority:

```txt
P1
```

Tasks:

- [x] JWT Strategy
- [x] Refresh Token Strategy
- [x] Password Hashing

---

# SPRINT 1.1

## Authentication

Priority:

```txt
P0
```

Tasks:

- [x] Login Endpoint
- [x] Refresh Endpoint
- [x] Logout Endpoint

---

## RBAC

Priority:

```txt
P0
```

Tasks:

- [x] ADMIN Role
- [x] MANAGER Role
- [x] VIEWER Role

---

# SPRINT 1.2

## Workspaces

Priority:

```txt
P0
```

Tasks:

- [x] Create Workspace
- [x] Update Workspace
- [x] Delete Workspace
- [x] List Workspaces

---

## Projects

Priority:

```txt
P0
```

Tasks:

- [x] Create Project
- [x] Update Project
- [x] Delete Project
- [x] List Projects

---

# SPRINT 1.3

## Dashboard

Priority:

```txt
P1
```

Tasks:

- [x] Total Projects Widget
- [x] Project Status Widget
- [x] Recent Activity Widget
- [x] Scanner Settings UI (monitor path + register)
- [x] Projects List Page
- [x] i18n pt-BR default with EN toggle

---

# SPRINT 7

## Audit Module

Priority:

```txt
P0
```

Tasks:

- [x] Audit Log Prisma Model + Migration
- [x] Audit Repository + Use Cases
- [x] GET /audit-logs (list with filters)
- [x] GET /audit-logs/{id} (details)
- [x] Record audit on login/logout
- [x] Record audit on scanner register
- [x] Record audit on dependency scan/update
- [x] Record audit on build execution
- [x] Record audit on git pull/commit/push
- [x] Audit Logs UI page

---

# SPRINT 8

## Guardian Agents — CRUD

Priority:

```txt
P0
```

Tasks:

- [x] AiProvider + ProjectAgent Prisma models
- [x] Seed default AI providers (mock, ollama, openai, hermes)
- [x] Agent repository + use cases
- [x] GET /agents (list with filters)
- [x] POST /agents (create)
- [x] GET /agents/{id}
- [x] PATCH /agents/{id}
- [x] DELETE /agents/{id}

---

# SPRINT 9

## Guardian Agents — Execution

Priority:

```txt
P0
```

Tasks:

- [x] ProjectAgentRun Prisma model + migration
- [x] Mock AI provider service (local dev)
- [x] POST /agents/{id}/run
- [x] GET /agents/{id}/runs
- [x] GET /agent-runs/{id}

---

# MVP CHECKPOINT

Before continuing, validate:

- [x] Authentication Working (API + frontend refresh/401 handling)
- [x] RBAC Working
- [x] PostgreSQL Working (requires `docker compose up -d`)
- [x] Prisma Working
- [x] Swagger Working
- [x] Frontend Working

---

# SPRINT 2.1

## Scanner Module

Priority:

```txt
P0
```

Tasks:

- [x] Filesystem Reader
- [x] Project Discovery Service
- [x] Package.json Reader
- [x] Scanner ↔ Projects integration (POST /scanner/register)

---

## Detection

Tasks:

- [x] PNPM Detection
- [x] NPM Detection
- [x] Yarn Detection

---

# SPRINT 2.2

## Project Analysis

Tasks:

- [x] Framework Detection
- [x] Node Version Detection
- [x] Package Manager Detection

---

# SPRINT 3

## Dependency Module

Tasks:

- [x] Dependency Scan
- [x] Dependency History
- [x] Dependency Update

---

# SPRINT 4

## Build Module

Tasks:

- [x] Build Runner
- [x] Build History
- [x] Build Logs

---

# SPRINT 5

## Git Module

Tasks:

- [x] Git Pull
- [x] Git Commit
- [x] Git Push

---

# MVP DEFINITION OF DONE

The MVP is complete when:

- [x] Project Discovery Works
- [x] Dependency Scan Works
- [x] Dependency Update Works
- [x] Build Execution Works
- [x] Git Integration Works
- [x] Dashboard Works
- [x] Audit Logs Work

---

# FUTURE TASKS

Do not start before MVP completion.

---

## Guardian Agents

- [x] Agent CRUD
- [x] Agent Execution
- [ ] Agent Memory
- [ ] Agent Recommendations

---

## Infrastructure Monitoring

- [ ] Docker Monitoring
- [ ] VPS Monitoring
- [ ] SSL Monitoring

---

## Security Guardian

- [ ] Dependency Audit
- [ ] Secret Detection
- [ ] Security Recommendations

---

## Auto Remediation

- [ ] Patch Suggestions
- [ ] Pull Request Generation
- [ ] Human Approval Workflow

---

# RULE

Before starting any task:

1. Read IMPLEMENTATION_PLAN.md
2. Confirm current Sprint
3. Validate Architecture
4. Validate Security Requirements
5. Implement incrementally

No feature should skip this process.
