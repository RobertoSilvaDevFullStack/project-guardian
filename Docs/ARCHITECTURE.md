# PROJECT GUARDIAN

# ARCHITECTURE.md

Version: 1.0

Status: Draft

---

# 1. VISÃO GERAL DA ARQUITETURA

O Project Guardian será construído utilizando uma arquitetura modular baseada em princípios de Clean Architecture, SOLID e Domain Driven Design (DDD) simplificado.

O sistema deverá ser capaz de:

- Monitorar projetos locais
- Atualizar dependências
- Executar builds
- Registrar auditorias
- Integrar com Git
- Integrar com IA
- Evoluir para monitoramento de infraestrutura

A arquitetura deve suportar crescimento horizontal sem necessidade de reestruturações significativas.

---

# 2. PRINCÍPIOS ARQUITETURAIS

## Clean Architecture

Separação clara entre:

- Domínio
- Aplicação
- Infraestrutura
- Interface

Nenhuma regra de negócio pode depender diretamente de frameworks.

---

## SOLID

Todo módulo deverá respeitar:

- Single Responsibility Principle
- Open Closed Principle
- Liskov Substitution Principle
- Interface Segregation Principle
- Dependency Inversion Principle

---

## Dependency Injection

Todas as dependências externas deverão ser injetadas.

Exemplos:

- Git Service
- AI Service
- Database Service
- Logger Service

---

## Event Driven Ready

A arquitetura deve permitir evolução futura para eventos assíncronos.

Exemplos:

- BuildCompleted
- BuildFailed
- ScanCompleted
- DependencyUpdated

---

# 3. ESTRUTURA DO MONOREPO

```txt
project-guardian/

apps/
│
├── web/
│
├── api/
│
packages/
│
├── shared/
├── scanner/
├── git/
├── build/
├── dependencies/
├── ai/
├── security/
├── logger/
│
docs/
│
docker/
│
scripts/
│
.github/
```

---

# 4. CAMADAS DA APLICAÇÃO

## Presentation Layer

Responsável por:

- Dashboard
- Interface administrativa
- APIs REST
- Futuros WebSockets

Tecnologias:

- Next.js
- NestJS Controllers

---

## Application Layer

Responsável por:

- Casos de uso
- Orquestração
- Regras de negócio

Exemplos:

```txt
ScanProjectsUseCase

UpdateDependenciesUseCase

RunBuildUseCase

AnalyzeBuildFailureUseCase
```

---

## Domain Layer

Contém:

- Entidades
- Value Objects
- Regras centrais

Exemplos:

```txt
Project

Dependency

Build

Scan

Analysis
```

Nenhuma dependência externa permitida.

---

## Infrastructure Layer

Responsável por:

- Prisma
- PostgreSQL
- Git
- Sistema de arquivos
- Docker
- APIs externas
- IA

---

# 5. ARQUITETURA DOS APLICATIVOS

## WEB APP

Responsabilidades:

- Dashboard
- Configurações
- Relatórios
- Histórico

Tecnologias:

```txt
Next.js
TypeScript
Tailwind
Shadcn UI
TanStack Query
```

---

## API APP

Responsabilidades:

- Processamento
- Execução de jobs
- Integrações
- Segurança

Tecnologias:

```txt
NestJS
TypeScript
Prisma
```

---

# 6. MÓDULOS DE NEGÓCIO

---

## Scanner Module

Responsável por:

- Encontrar projetos
- Ler package.json
- Detectar framework
- Detectar package manager

Entradas:

```txt
Diretório raiz
```

Saídas:

```txt
Lista de projetos
```

---

## Dependency Module

Responsável por:

- Verificar dependências
- Atualizar dependências
- Registrar alterações

Suporte:

```txt
pnpm
npm
yarn
```

---

## Build Module

Responsável por:

- Executar build
- Capturar logs
- Capturar erros

Saídas:

```txt
Build Success

Build Failed
```

---

## Git Module

Responsável por:

```txt
git pull
git add
git commit
git push
```

Executado apenas após validações.

---

## Audit Module

Responsável por:

- Registrar eventos
- Registrar ações
- Registrar alterações

Nada deve acontecer sem auditoria.

---

## AI Module

Responsável por:

- Interpretar erros
- Gerar diagnósticos
- Sugerir correções

Arquitetura baseada em Providers.

---

# 7. AI PROVIDER ARCHITECTURE

Interface padrão:

```ts
interface AIProvider {
  analyze(input: string): Promise<Analysis>;
}
```

Implementações:

```txt
HermesProvider

OpenAIProvider

GeminiProvider

AnthropicProvider

OpenRouterProvider

OllamaProvider
```

O sistema nunca deverá depender de um provedor específico.

---

# 8. JOB PROCESSING

Inicialmente:

```txt
NestJS Scheduler
```

Futuro:

```txt
BullMQ
Redis
```

Jobs:

```txt
Project Scan

Dependency Check

Build Execution

AI Analysis
```

---

# 9. FLUXO DE SCAN

```txt
Cron

↓

Scanner

↓

Projetos Detectados

↓

Dependency Check

↓

Build

↓

Logs

↓

Git Actions

↓

AI Analysis

↓

Database
```

---

# 10. FLUXO DE BUILD

```txt
Usuário

↓

Executar Build

↓

Build Service

↓

stdout

↓

stderr

↓

Resultado

↓

Banco de Dados
```

---

# 11. FLUXO DE IA

```txt
Erro Detectado

↓

AI Module

↓

Provider

↓

Análise

↓

Banco

↓

Dashboard
```

---

# 12. SEGURANÇA ARQUITETURAL

---

## Segregação

Frontend nunca acessa:

```txt
Sistema de arquivos

Git

Docker

Shell
```

Tudo passa pela API.

---

## Execução de Comandos

Todos os comandos shell devem passar por:

```txt
Command Executor Service
```

Permitindo:

- Auditoria
- Controle
- Logs

---

## Whitelist

Somente comandos permitidos:

```txt
pnpm

npm

git

docker
```

Nenhum comando arbitrário.

---

# 13. OBSERVABILIDADE

Logs estruturados:

```json
{
  "event": "build_failed",
  "project": "portfolio",
  "timestamp": "2026-06-24T01:00:00Z"
}
```

---

Métricas:

- Builds executados
- Builds com erro
- Atualizações realizadas
- Tempo médio de build
- Dependências atualizadas

---

# 14. ESCALABILIDADE

O sistema deverá suportar:

- Múltiplos usuários
- Múltiplos workspaces
- Múltiplos servidores
- Múltiplos agentes IA

Sem necessidade de reescrita da arquitetura.

---

# 15. PADRÕES OBRIGATÓRIOS

Todos os módulos devem seguir:

- Clean Architecture
- SOLID
- Repository Pattern
- Dependency Injection
- TypeScript Strict Mode
- DTO Pattern
- Service Pattern
- Event Driven Ready

---

# 16. DECISÕES ARQUITETURAIS

## Package Manager Oficial

```txt
PNPM
```

---

## Frontend Oficial

```txt
Next.js
```

---

## Backend Oficial

```txt
NestJS
```

---

## Banco Oficial

```txt
PostgreSQL
```

---

## ORM Oficial

```txt
Prisma
```

---

## Containerização

```txt
Docker
Docker Compose
```

---

## Inteligência Artificial

Arquitetura Multi Provider.
