# PROJECT GUARDIAN

# API_SPEC.md

Version: 1.0

Status: Draft

API Style: REST

Documentation: OpenAPI 3.1 / Swagger

Base URL:

```txt
/api/v1
```

---

# 1. API PRINCIPLES

Todos os endpoints devem:

- Utilizar JSON
- Possuir validação DTO
- Possuir autenticação JWT
- Possuir auditoria
- Possuir paginação
- Possuir versionamento

---

# 2. AUTHENTICATION

## Login

POST

```http
/api/v1/auth/login
```

Request:

```json
{
  "email": "admin@guardian.dev",
  "password": "********"
}
```

Response:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "expiresIn": 3600
}
```

---

## Refresh Token

POST

```http
/api/v1/auth/refresh
```

---

## Logout

POST

```http
/api/v1/auth/logout
```

---

# 3. USERS

## List Users

GET

```http
/api/v1/users
```

---

## Get User

GET

```http
/api/v1/users/{id}
```

---

## Create User

POST

```http
/api/v1/users
```

---

## Update User

PATCH

```http
/api/v1/users/{id}
```

---

## Delete User

DELETE

```http
/api/v1/users/{id}
```

---

# 4. WORKSPACES

## List Workspaces

GET

```http
/api/v1/workspaces
```

---

## Create Workspace

POST

```http
/api/v1/workspaces
```

---

## Get Workspace

GET

```http
/api/v1/workspaces/{id}
```

---

## Update Workspace

PATCH

```http
/api/v1/workspaces/{id}
```

---

# 5. PROJECTS

## List Projects

GET

```http
/api/v1/projects
```

Query Params:

```txt
page
limit
status
framework
workspaceId
```

---

## Get Project

GET

```http
/api/v1/projects/{id}
```

---

## Register Project

POST

```http
/api/v1/projects
```

Request:

```json
{
  "name": "Portfolio",
  "path": "G:\\PROJETOS\\portfolio",
  "repositoryUrl": "https://github.com/user/repo"
}
```

---

## Update Project

PATCH

```http
/api/v1/projects/{id}
```

---

## Delete Project

DELETE

```http
/api/v1/projects/{id}
```

---

# 6. PROJECT SCAN

## Scan Single Project

POST

```http
/api/v1/projects/{id}/scan
```

---

## Scan All Projects

POST

```http
/api/v1/projects/scan-all
```

---

## Scan History

GET

```http
/api/v1/projects/{id}/scans
```

---

## Last Scan

GET

```http
/api/v1/projects/{id}/scans/latest
```

---

# 7. DEPENDENCIES

## List Dependencies

GET

```http
/api/v1/projects/{id}/dependencies
```

---

## Check Dependencies

POST

```http
/api/v1/projects/{id}/dependencies/check
```

---

## Update Dependencies

POST

```http
/api/v1/projects/{id}/dependencies/update
```

Request:

```json
{
  "autoCommit": true,
  "autoPush": true
}
```

---

## Dependency History

GET

```http
/api/v1/projects/{id}/dependency-updates
```

---

# 8. BUILDS

## Run Build

POST

```http
/api/v1/projects/{id}/build
```

Request:

```json
{
  "autoCommit": true,
  "autoPush": true
}
```

---

## Build History

GET

```http
/api/v1/projects/{id}/builds
```

---

## Build Details

GET

```http
/api/v1/builds/{id}
```

---

## Build Logs

GET

```http
/api/v1/builds/{id}/logs
```

---

# 9. GIT OPERATIONS

## Git Pull

POST

```http
/api/v1/projects/{id}/git/pull
```

---

## Git Commit

POST

```http
/api/v1/projects/{id}/git/commit
```

Request:

```json
{
  "message": "chore: update dependencies"
}
```

---

## Git Push

POST

```http
/api/v1/projects/{id}/git/push
```

---

## Git History

GET

```http
/api/v1/projects/{id}/git/history
```

---

# 10. GUARDIAN AGENTS

## List Agents

GET

```http
/api/v1/agents
```

---

## Create Agent

POST

```http
/api/v1/agents
```

Request:

```json
{
  "projectId": "...",
  "name": "Portfolio Guardian",
  "providerId": "...",
  "systemPrompt": "..."
}
```

---

## Get Agent

GET

```http
/api/v1/agents/{id}
```

---

## Update Agent

PATCH

```http
/api/v1/agents/{id}
```

---

## Delete Agent

DELETE

```http
/api/v1/agents/{id}
```

---

# 11. AGENT EXECUTION

## Run Agent

POST

```http
/api/v1/agents/{id}/run
```

---

## Agent History

GET

```http
/api/v1/agents/{id}/runs
```

---

## Run Details

GET

```http
/api/v1/agent-runs/{id}
```

---

# 12. AGENT MEMORIES

## List Memories

GET

```http
/api/v1/agents/{id}/memories
```

---

## Create Memory

POST

```http
/api/v1/agents/{id}/memories
```

---

## Delete Memory

DELETE

```http
/api/v1/memories/{id}
```

---

# 13. AGENT RECOMMENDATIONS

## List Recommendations

GET

```http
/api/v1/agents/{id}/recommendations
```

---

## Accept Recommendation

POST

```http
/api/v1/recommendations/{id}/accept
```

---

## Reject Recommendation

POST

```http
/api/v1/recommendations/{id}/reject
```

---

# 14. AI PROVIDERS

## List Providers

GET

```http
/api/v1/ai/providers
```

---

## Register Provider

POST

```http
/api/v1/ai/providers
```

Supported:

```txt
Hermes
OpenAI
OpenRouter
Gemini
Anthropic
Ollama
```

---

## Test Provider

POST

```http
/api/v1/ai/providers/{id}/test
```

---

# 15. AI ANALYSIS

## Analyze Build

POST

```http
/api/v1/builds/{id}/analyze
```

---

## Analysis History

GET

```http
/api/v1/projects/{id}/analyses
```

---

## Analysis Details

GET

```http
/api/v1/analyses/{id}
```

---

# 16. AUDIT LOGS

## List Logs

GET

```http
/api/v1/audit-logs
```

Filters:

```txt
user
project
action
date
```

---

## Audit Details

GET

```http
/api/v1/audit-logs/{id}
```

---

# 17. DASHBOARD

## Global Dashboard

GET

```http
/api/v1/dashboard
```

Response:

```json
{
  "projects": 18,
  "healthyProjects": 15,
  "failedProjects": 2,
  "pendingDependencies": 37,
  "activeAgents": 12
}
```

---

## Project Dashboard

GET

```http
/api/v1/dashboard/projects/{id}
```

---

# 18. SETTINGS

## List Settings

GET

```http
/api/v1/settings
```

---

## Update Setting

PATCH

```http
/api/v1/settings/{key}
```

---

# 19. HEALTH CHECK

## API Health

GET

```http
/api/v1/health
```

Response:

```json
{
  "status": "healthy",
  "database": "online",
  "redis": "online",
  "queue": "online"
}
```

---

# 20. FUTURE ENDPOINTS

Docker:

```http
/api/v1/docker/containers
```

---

Infrastructure:

```http
/api/v1/infrastructure/servers
```

---

SSL:

```http
/api/v1/ssl/certificates
```

---

GitHub:

```http
/api/v1/github/repositories
```

---

# SECURITY RULES

Todos os endpoints devem:

- Exigir JWT
- Validar DTOs
- Registrar auditoria
- Utilizar RBAC
- Aplicar Rate Limit
- Sanitizar entradas
- Validar permissões por Workspace

---

# OFFICIAL API STANDARD

Authentication:
JWT + Refresh Token

Format:
JSON

Documentation:
Swagger/OpenAPI

Versioning:
URI Versioning

```txt
/api/v1
```

Pagination:

```txt
page
limit
sort
order
```

Response Pattern:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```
