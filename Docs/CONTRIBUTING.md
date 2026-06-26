# PROJECT GUARDIAN

# CONTRIBUTING.md

Version: 1.0

Status: Official

---

# Welcome to Project Guardian

Obrigado por considerar contribuir com o Project Guardian.

O objetivo deste projeto é construir uma plataforma open source de monitoramento, auditoria e proteção de projetos de software através de automações, integrações DevOps e Guardian Agents baseados em IA.

Antes de contribuir, leia este documento completamente.

---

# Nossa Missão

O Project Guardian existe para ajudar desenvolvedores e equipes a:

- Monitorar projetos
- Atualizar dependências
- Executar builds
- Auditar ambientes
- Automatizar tarefas DevOps
- Utilizar agentes especializados para proteger a saúde dos projetos

---

# Filosofia do Projeto

Todo código deve seguir:

```txt id="2r4ndv"
Clean Architecture

SOLID

KISS

DRY

Security First

Spec Driven Development
```

---

# Antes de Contribuir

Leia obrigatoriamente:

```txt id="q5o87v"
PRD.md

ARCHITECTURE.md

DOMAIN_MODEL.md

DATABASE.md

API_SPEC.md

SECURITY.md

ROADMAP.md
```

Nenhuma implementação deve contradizer a documentação oficial.

---

# Processo de Contribuição

Fluxo oficial:

```txt id="o98b6n"
Fork

↓

Feature Branch

↓

Commit

↓

Pull Request

↓

Code Review

↓

Merge
```

---

# Configuração do Ambiente

## Requisitos

```txt id="jvkmdm"
Node.js 22 LTS

PNPM

Docker

Docker Compose

PostgreSQL
```

---

## Instalação

```bash id="l95sjx"
pnpm install
```

---

## Ambiente Local

```bash id="j7c6jz"
docker compose up -d
```

---

## Executar Aplicação

```bash id="95f1ms"
pnpm dev
```

---

# Estrutura do Projeto

```txt id="i1ynp6"
apps/
 ├── web
 └── api

packages/
 ├── shared
 ├── scanner
 ├── build
 ├── git
 ├── ai
 ├── security
 └── logger

docs/

docker/
```

---

# Padrão de Branches

Utilizar:

```txt id="2hzvcx"
main

develop

feature/*
fix/*
hotfix/*
```

---

## Exemplos

```txt id="x3r09v"
feature/project-scanner

feature/guardian-agent

fix/build-logs

hotfix/security-token
```

---

# Convenção de Commits

Padrão:

```txt id="s0xk7p"
Conventional Commits
```

---

## Exemplos

```txt id="7hajz8"
feat: add project scanner

feat(agent): add memory module

fix(build): fix log parsing

refactor(api): simplify controller

docs: update architecture

test(scanner): add unit tests
```

---

# Pull Requests

Todo Pull Request deve:

- Ter descrição clara
- Referenciar issue
- Passar nos testes
- Passar no lint
- Passar na auditoria de segurança

---

## Template

```md id="xq5b2r"
## What Changed

## Why

## Impact

## Screenshots (if applicable)

## Checklist
```

---

# Regras de Arquitetura

---

## Não Misturar Camadas

Proibido:

```txt id="f4e4ol"
Controller acessando Prisma diretamente
```

---

Obrigatório:

```txt id="7i3xjg"
Controller

↓

Use Case

↓

Repository

↓

Database
```

---

## Regras de Domínio

Toda regra de negócio deve ficar:

```txt id="k4sov8"
Domain Layer
```

---

Não colocar regra de negócio:

```txt id="h6hx0j"
Controller

Repository

Infrastructure
```

---

# Dependency Injection

Obrigatório.

---

Proibido:

```ts id="5dd04u"
new Service();
```

---

Utilizar:

```txt id="w9pknx"
NestJS DI Container
```

---

# Padrões de Código

## TypeScript

Obrigatório:

```txt id="q5e1xj"
strict: true
```

---

## Any

Evitar:

```ts id="jlwmkm"
any;
```

---

Sempre preferir:

```ts id="0o6r55"
types;

interfaces;

DTOs;
```

---

# DTO Pattern

Todas as entradas e saídas devem utilizar DTOs.

---

Exemplo:

```txt id="jqupwc"
CreateProjectDto

UpdateProjectDto

ProjectResponseDto
```

---

# Testes

Toda contribuição deve incluir testes quando aplicável.

---

## Unit Tests

Obrigatórios para:

- Services
- Use Cases
- Domain Services

---

## Integration Tests

Obrigatórios para:

- APIs
- Repositories

---

# Cobertura

Meta mínima:

```txt id="i7tw06"
80%
```

---

# Segurança

Antes de abrir um Pull Request:

Executar:

```bash id="4u65rn"
pnpm lint

pnpm test

pnpm build
```

---

Verificar:

```bash id="v54lgb"
pnpm audit
```

---

# Guardian Agents

Toda contribuição relacionada a agentes deve respeitar:

```txt id="8xuhik"
Agent Isolation

Tool Permissions

Memory Boundaries

Auditability
```

---

Agentes não podem:

```txt id="pqz1sm"
Executar comandos arbitrários

Ignorar permissões

Ignorar auditoria
```

---

# Ferramentas

Toda nova ferramenta deve definir:

```txt id="g1nzt8"
Nome

Descrição

Permissões

Escopo

Auditoria
```

---

Exemplo:

```txt id="i8djcc"
run_build

update_dependencies

docker_logs
```

---

# Banco de Dados

Toda alteração deve incluir:

- Migration
- Atualização do Prisma Schema
- Atualização da documentação

---

Obrigatório:

```bash id="03r9ma"
pnpm prisma migrate dev
```

---

# Documentação

Mudanças arquiteturais exigem atualização da documentação.

Arquivos afetados:

```txt id="wkqblx"
ARCHITECTURE.md

DATABASE.md

API_SPEC.md

DOMAIN_MODEL.md
```

---

# Issues

Categorias oficiais:

```txt id="xv45xt"
bug

feature

enhancement

security

documentation

refactor
```

---

# Code Review

Critérios obrigatórios:

- Clareza
- Simplicidade
- Segurança
- Performance
- Testabilidade
- Consistência

---

# O Que Não Será Aceito

❌ Código sem testes

❌ Código sem tipagem

❌ Dependências desnecessárias

❌ Violações da arquitetura

❌ Hardcoded secrets

❌ Acesso direto ao banco fora dos repositórios

❌ Execução arbitrária de comandos

❌ Código sem documentação

---

# Open Source First

O Project Guardian é um projeto open source.

Contribuições são bem-vindas desde que respeitem:

- Arquitetura
- Segurança
- Qualidade
- Visão do produto

---

# Como Pedir Ajuda

Abra uma issue utilizando a categoria apropriada.

Forneça:

- Contexto
- Logs
- Passos para reproduzir
- Ambiente
- Resultado esperado

---

# Licença

Consulte o arquivo LICENSE.

---

# Princípio Final

Antes de contribuir, faça a seguinte pergunta:

```txt id="vw8byx"
Esta mudança torna o Project Guardian mais seguro, mais confiável e mais útil para desenvolvedores?
```

Se a resposta for sim, provavelmente você está no caminho certo.
