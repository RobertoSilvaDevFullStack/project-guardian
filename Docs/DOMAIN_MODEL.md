# PROJECT GUARDIAN

# DOMAIN_MODEL.md

Version: 1.0

Status: Draft

---

# 1. OBJETIVO

Este documento define o modelo de domínio do Project Guardian.

Seu propósito é representar os conceitos centrais do negócio de forma independente de:

- Frameworks
- Banco de dados
- APIs
- Interfaces

O domínio deve refletir a realidade operacional da plataforma.

---

# 2. VISÃO DO DOMÍNIO

O Project Guardian é uma plataforma de monitoramento, auditoria e proteção de projetos de software.

O conceito central do sistema é:

```txt
Project
 ↓
Guardian Agent
 ↓
Monitora
 ↓
Analisa
 ↓
Recomenda
 ↓
Protege
```

O agente é responsável por manter a saúde técnica do projeto.

---

# 3. AGREGADOS PRINCIPAIS

Os agregados raiz do sistema são:

```txt
Workspace

Project

GuardianAgent

Build

Dependency

Recommendation

User
```

---

# 4. WORKSPACE

Representa uma organização lógica.

Exemplos:

```txt
Empresa

Cliente

Equipe

Ambiente Pessoal
```

---

## Responsabilidades

- Agrupar projetos
- Agrupar usuários
- Isolar dados

---

## Regras

Um projeto pertence a apenas um workspace.

Um workspace pode possuir vários projetos.

---

# 5. PROJECT

Entidade central da plataforma.

Representa um software monitorado.

---

## Exemplos

```txt
Portfolio

CRM Balloon

Project Guardian

OpenCloud
```

---

## Responsabilidades

- Armazenar informações do projeto
- Controlar builds
- Controlar dependências
- Controlar agentes

---

## Regras

Todo projeto deve possuir:

```txt
Nome

Caminho

Package Manager
```

---

Um projeto pode possuir:

```txt
Múltiplos agentes

Múltiplos builds

Múltiplas dependências
```

---

# 6. GUARDIAN AGENT

Entidade mais importante do domínio.

Representa uma inteligência especializada responsável por proteger um projeto.

---

## Responsabilidades

- Executar análises
- Monitorar eventos
- Produzir recomendações
- Executar rotinas
- Registrar conhecimento

---

## Exemplos

```txt
Portfolio Guardian

CRM Guardian

Infrastructure Guardian

Security Guardian
```

---

## Regras

Todo agente deve possuir:

```txt
Nome

Prompt

Provider

Projeto associado
```

---

Todo agente pode possuir:

```txt
Ferramentas

Memórias

Agendamentos

Execuções
```

---

# 7. BUILD

Representa uma execução de build.

---

## Responsabilidades

- Registrar execução
- Registrar duração
- Registrar resultado

---

## Estados

```txt
PENDING

RUNNING

SUCCESS

FAILED

CANCELLED
```

---

## Regras

Todo build pertence a um projeto.

Todo build gera logs.

---

# 8. BUILD LOG

Representa a saída de um build.

---

Tipos:

```txt
STDOUT

STDERR
```

---

## Responsabilidade

Preservar histórico técnico.

---

# 9. DEPENDENCY

Representa uma dependência identificada.

---

## Exemplos

```txt
react

next

typescript

prisma
```

---

## Responsabilidades

- Identificar versões
- Identificar obsolescência
- Apoiar atualizações

---

## Estados

```txt
UP_TO_DATE

OUTDATED

DEPRECATED

VULNERABLE
```

---

# 10. DEPENDENCY UPDATE

Representa uma atualização realizada.

---

## Responsabilidades

- Registrar alteração
- Registrar resultado
- Registrar histórico

---

## Estados

```txt
SUCCESS

FAILED

ROLLED_BACK
```

---

# 11. GIT OPERATION

Representa uma ação Git.

---

## Operações

```txt
PULL

COMMIT

PUSH

MERGE

TAG
```

---

## Responsabilidade

Garantir rastreabilidade.

---

# 12. AI PROVIDER

Representa um fornecedor de IA.

---

## Exemplos

```txt
Hermes

OpenAI

Gemini

Anthropic

OpenRouter

Ollama
```

---

## Responsabilidades

- Processar análises
- Produzir respostas
- Gerar diagnósticos

---

# 13. AI ANALYSIS

Representa uma análise gerada por IA.

---

## Responsabilidades

- Interpretar erros
- Gerar resumo
- Identificar causa raiz
- Produzir recomendações

---

## Tipos

```txt
BUILD_ERROR

DEPENDENCY_ERROR

SECURITY_ANALYSIS

INFRASTRUCTURE_ANALYSIS
```

---

# 14. RECOMMENDATION

Representa uma ação sugerida.

---

## Exemplos

```txt
Atualizar Dependência

Corrigir Build

Atualizar Dockerfile

Ajustar Configuração
```

---

## Prioridades

```txt
LOW

MEDIUM

HIGH

CRITICAL
```

---

## Status

```txt
OPEN

ACCEPTED

REJECTED

IMPLEMENTED
```

---

# 15. MEMORY

Representa conhecimento persistente de um agente.

---

## Objetivo

Permitir que agentes aprendam sobre os projetos.

---

## Exemplos

```txt
Projeto utiliza PNPM.

Projeto utiliza Node 22.

Erro recorrente no Tailwind.

Não atualizar dependência X.
```

---

## Tipos

```txt
PROJECT_CONTEXT

ERROR_PATTERN

TECHNICAL_NOTE

SECURITY_NOTE

DEVELOPER_RULE
```

---

# 16. TOOL

Representa uma ferramenta autorizada.

---

## Exemplos

```txt
run_build

git_pull

git_push

docker_logs

docker_ps

update_dependencies
```

---

## Regra

Um agente só pode executar ferramentas autorizadas.

---

# 17. SCHEDULE

Representa uma automação.

---

## Exemplos

```txt
Daily Scan

Weekly Audit

Monthly Report

Nightly Build
```

---

## Responsabilidade

Executar tarefas recorrentes.

---

# 18. AUDIT LOG

Representa um evento auditável.

---

## Objetivo

Garantir rastreabilidade.

---

## Exemplos

```txt
Build Executado

Dependência Atualizada

Agente Criado

Projeto Removido
```

---

# 19. DOMAIN EVENTS

Eventos importantes do sistema.

---

## Project Events

```txt
ProjectRegistered

ProjectUpdated

ProjectRemoved
```

---

## Build Events

```txt
BuildStarted

BuildCompleted

BuildFailed
```

---

## Dependency Events

```txt
DependencyDetected

DependencyUpdated

DependencyUpdateFailed
```

---

## Agent Events

```txt
AgentCreated

AgentExecuted

AgentFailed
```

---

## Recommendation Events

```txt
RecommendationGenerated

RecommendationAccepted

RecommendationRejected
```

---

# 20. DOMAIN SERVICES

Serviços de domínio.

---

## ProjectScannerService

Responsável por:

```txt
Detectar projetos
```

---

## DependencyAnalysisService

Responsável por:

```txt
Analisar dependências
```

---

## BuildExecutionService

Responsável por:

```txt
Executar builds
```

---

## GitOperationService

Responsável por:

```txt
Executar operações Git
```

---

## GuardianExecutionService

Responsável por:

```txt
Executar agentes
```

---

## RecommendationEngineService

Responsável por:

```txt
Gerar recomendações
```

---

# 21. UBIQUITOUS LANGUAGE

Terminologia oficial do domínio.

---

Workspace

Agrupador lógico de projetos.

---

Project

Software monitorado.

---

Guardian Agent

Entidade inteligente responsável por proteger um projeto.

---

Build

Processo de compilação ou validação.

---

Dependency

Biblioteca utilizada pelo projeto.

---

Recommendation

Sugestão gerada por um agente.

---

Memory

Conhecimento persistente do agente.

---

Tool

Capacidade operacional disponível para um agente.

---

Scan

Processo de análise do projeto.

---

Health Score

Indicador geral da saúde do projeto.

---

# 22. FUTURA EVOLUÇÃO

O domínio foi projetado para suportar:

- Multi Workspace
- Multi Tenant
- SaaS
- Marketplace de Agentes
- Marketplace de Ferramentas
- Agentes Especializados
- Observabilidade
- Monitoramento de Infraestrutura
- Segurança Automatizada
- Auto Healing Assistido por IA

---

# DECISÃO OFICIAL

O conceito central do sistema não é o Projeto.

O conceito central do sistema é:

```txt
PROJECT + GUARDIAN AGENT
```

Todo comportamento inteligente da plataforma deve emergir dessa relação.

O Guardian Agent é considerado uma entidade estratégica de domínio e não apenas uma integração com modelos de IA.
