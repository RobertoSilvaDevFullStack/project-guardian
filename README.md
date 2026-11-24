# Project Guardian

> Intelligent Software Project Monitoring, Auditing and Protection Platform

Project Guardian is an open-source platform designed to monitor, audit, maintain and protect software projects through automation, DevOps integrations and AI-powered Guardian Agents.

---

## Quick Start

### Prerequisites

- Node.js 22 LTS
- PNPM 9+
- Docker & Docker Compose

### Setup

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env
cp apps/api/.env.example apps/api/.env

# Start PostgreSQL
docker compose up -d

# Run database migrations
pnpm --filter @guardian/api prisma:generate
pnpm --filter @guardian/api exec prisma migrate deploy

# Start development servers (API + Web)
pnpm dev
```

### URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API | http://localhost:3001/api/v1 |
| Swagger | http://localhost:3001/api/docs |
| OpenAPI JSON | http://localhost:3001/api/docs-json |

### Auth (Sprint 1.1)

```bash
# Seed admin user (after migrations)
pnpm --filter @guardian/api db:seed

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
-d '{"email":"<SEED_ADMIN_EMAIL>","password":"<SEED_ADMIN_PASSWORD>"}'
```

Admin inicial: defina SEED_ADMIN_EMAIL e SEED_ADMIN_PASSWORD no .env antes de rodar o seed (veja .env.example).

### Workspaces & Projects (Sprint 1.2)

```bash
# Create workspace (ADMIN)
curl -X POST http://localhost:3001/api/v1/workspaces \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Personal","description":"My projects"}'

# Register project (ADMIN/MANAGER)
curl -X POST http://localhost:3001/api/v1/projects \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"workspaceId":"<uuid>","name":"Portfolio","localPath":"G:\\PROJETOS\\portfolio"}'
```

### Dashboard (Sprint 1.3)

- Frontend: http://localhost:3000 (login required)
- API: `GET /api/v1/dashboard`
- Login page: http://localhost:3000/login

---

## Monorepo Structure

```txt
project-guardian/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   ├── config/       # Shared ESLint & TypeScript configs
│   ├── shared/       # Shared enums
│   └── types/        # Shared TypeScript types
├── Docs/             # Official documentation
├── docker-compose.yml
└── turbo.json
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm build` | Build all packages and apps |
| `pnpm lint` | Run ESLint across the monorepo |
| `pnpm typecheck` | Run TypeScript checks |
| `pnpm test` | Run tests |
| `pnpm format` | Format code with Prettier |

---

## Technology Stack

- **Monorepo:** PNPM Workspaces + Turborepo
- **Frontend:** Next.js 15, Tailwind CSS 4, Shadcn UI, TanStack Query
- **Backend:** NestJS 11, Swagger OpenAPI 3.1
- **Database:** PostgreSQL 16, Prisma ORM
- **Testing:** Vitest

---

## Documentation

Official documentation is in `Docs/`:

- `Product_Requirements_Document_PRD.md`
- `ARCHITECTURE.md`
- `DATABASE.md`
- `DOMAIN_MODEL.md`
- `API_SPEC.md`
- `IMPLEMENTATION_PLAN.md`
- `TASKS.md`

---

## License

[MIT](LICENSE)
# project-guardian
