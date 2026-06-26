# PROJECT GUARDIAN

# SECURITY.md

Version: 1.0

Status: Official

Classification: Security Critical System

---

# 1. VISÃO GERAL

Project Guardian é uma plataforma com acesso privilegiado a projetos, repositórios, infraestrutura e agentes de IA.

Por esse motivo, segurança é considerada um requisito arquitetural obrigatório.

Todos os módulos devem seguir o princípio:

```txt
Security First
```

Nenhuma funcionalidade deve ser implementada ignorando requisitos de segurança.

---

# 2. PRINCÍPIOS DE SEGURANÇA

---

## Least Privilege

Todos os componentes devem operar com o menor nível de permissão possível.

Exemplos:

✅ Ler diretório específico

❌ Acesso irrestrito ao disco

---

## Explicit Authorization

Nenhuma ação deve ocorrer sem autorização explícita.

Exemplos:

```txt
Executar Build

Atualizar Dependências

Git Push

Docker Restart
```

---

## Zero Trust

Todo dado recebido deve ser considerado potencialmente malicioso.

Aplica-se a:

- APIs
- Inputs
- Prompts
- Logs
- Webhooks
- Configurações

---

## Defense in Depth

Múltiplas camadas de proteção devem existir simultaneamente.

---

# 3. AUTENTICAÇÃO

Método oficial:

```txt
JWT Access Token
JWT Refresh Token
```

---

Access Token

```txt
15 minutos
```

---

Refresh Token

```txt
7 dias
```

---

Senha

Obrigatório:

```txt
Argon2id
```

Nunca utilizar:

```txt
MD5
SHA1
```

---

# 4. AUTORIZAÇÃO

Modelo:

```txt
RBAC
```

Roles:

```txt
ADMIN

MANAGER

VIEWER
```

---

ADMIN

Pode:

- Criar projetos
- Criar agentes
- Executar builds
- Atualizar dependências
- Configurar IA

---

MANAGER

Pode:

- Executar scans
- Executar builds
- Visualizar relatórios

---

VIEWER

Pode:

- Consultar dados
- Consultar relatórios

Não pode alterar nada.

---

# 5. PROTEÇÃO DE SEGREDOS

Nunca armazenar:

```txt
OPENAI_API_KEY

GITHUB_TOKEN

DATABASE_URL

SSH_KEYS
```

em texto puro.

---

Utilizar:

```txt
AES-256-GCM
```

para criptografia em repouso.

---

Todas as chaves devem ser armazenadas:

```txt
Encrypted Secrets Store
```

---

# 6. EXECUÇÃO DE COMANDOS

Esta é a área mais crítica do sistema.

---

NUNCA executar:

```txt
exec(user_input)
```

ou equivalente.

---

Todos os comandos devem passar por:

```txt
CommandExecutorService
```

---

# 7. COMMAND WHITELIST

Somente comandos previamente autorizados.

Lista inicial:

```txt
pnpm install

pnpm update

pnpm build

npm install

npm update

npm build

git pull

git add

git commit

git push
```

---

Proibidos:

```txt
rm -rf

sudo

chmod

chown

mkfs

shutdown

reboot
```

---

Qualquer comando fora da whitelist:

```txt
BLOCKED
```

---

# 8. SANDBOX EXECUTION

Builds e análises devem ocorrer em ambiente isolado.

Preferência:

```txt
Docker
```

---

Fluxo:

Projeto

↓

Container Temporário

↓

Build

↓

Logs

↓

Destruição do Container

---

Nenhum build deve ocorrer diretamente no host principal.

---

# 9. ISOLAMENTO DE AGENTES

Guardian Agents não possuem acesso direto ao sistema.

Agentes operam apenas através de ferramentas autorizadas.

---

Fluxo:

```txt
Agent

↓

Tool Request

↓

Permission Check

↓

Execution

↓

Result
```

---

Agentes nunca executam shell diretamente.

---

# 10. SEGURANÇA DE PROMPTS

Prompts são considerados entrada não confiável.

---

Proteções:

- Prompt Validation
- Prompt Sanitization
- Tool Restrictions
- Output Validation

---

Bloquear:

```txt
Prompt Injection

Tool Hijacking

Privilege Escalation
```

---

# 11. SEGURANÇA DE FERRAMENTAS

Cada ferramenta possui:

```txt
Permissões

Escopo

Rate Limit

Auditoria
```

---

Exemplo:

```txt
run_build
```

Permitido:

```txt
Projeto atual
```

Não permitido:

```txt
Executar qualquer comando arbitrário
```

---

# 12. SEGURANÇA DE ARQUIVOS

Projetos devem ser acessados somente dentro de diretórios autorizados.

---

Exemplo:

```txt
G:\PROJETOS
```

ou

```txt
/opt/projects
```

---

Bloquear:

```txt
C:\Windows

/etc

/root
```

---

Path Traversal deve ser impedido.

Exemplo:

```txt
../../../
```

---

# 13. SEGURANÇA DE API

Todos os endpoints:

- JWT obrigatório
- DTO Validation
- Rate Limit
- Audit Log

---

Headers obrigatórios:

```txt
Authorization

Content-Type
```

---

# 14. RATE LIMITING

Aplicar:

```txt
100 req/min
```

por usuário.

---

Endpoints críticos:

```txt
build

update

push
```

devem possuir limites específicos.

---

# 15. AUDITORIA

Todas as ações críticas devem ser registradas.

---

Exemplos:

```txt
Login

Logout

Build

Dependency Update

Git Push

Agent Execution
```

---

Registrar:

```txt
Usuário

Projeto

Ação

IP

Timestamp

Resultado
```

---

# 16. LOGGING

Logs devem ser estruturados.

Formato:

```json
{
  "event": "build_failed",
  "project": "portfolio",
  "user": "admin",
  "timestamp": "2026-06-24T02:00:00Z"
}
```

---

Nunca registrar:

```txt
Passwords

Tokens

Secrets

API Keys
```

---

# 17. SEGURANÇA DO BANCO

Obrigatório:

- Prisma
- Parameterized Queries
- Prepared Statements

---

Proibido:

```txt
SQL concatenado
```

---

# 18. SEGURANÇA DE IA

Providers suportados:

```txt
Hermes

OpenAI

Gemini

Anthropic

OpenRouter

Ollama
```

---

Todos os providers devem ser encapsulados.

Interface:

```ts
interface AIProvider {
  analyze(input: string): Promise<Analysis>;
}
```

---

Nenhum provider pode acessar diretamente:

- Banco
- Docker
- Git
- Sistema Operacional

---

# 19. SEGURANÇA DE DOCKER

Containers:

```txt
non-root
```

obrigatório.

---

Bloquear:

```txt
--privileged
```

---

Volumes:

Somente leitura quando possível.

---

# 20. SEGURANÇA DE DEPENDÊNCIAS

Executar verificações:

```txt
npm audit

pnpm audit
```

---

Futuro:

```txt
OSV

Snyk

Dependabot Integration
```

---

# 21. BACKUPS

Banco:

```txt
Diário
```

---

Retenção:

```txt
30 dias
```

---

Backup criptografado.

---

# 22. INCIDENT RESPONSE

Níveis:

```txt
LOW

MEDIUM

HIGH

CRITICAL
```

---

CRITICAL

Exemplos:

```txt
Token Vazado

Acesso Não Autorizado

Execução Arbitrária

Escalada de Privilégio
```

---

Ações:

```txt
Bloqueio Imediato

Registro

Notificação

Investigação
```

---

# 23. COMPLIANCE

Referências obrigatórias:

```txt
OWASP Top 10

OWASP ASVS

CWE Top 25
```

---

# 24. SECURITY CHECKLIST

Antes de qualquer release:

□ JWT funcionando

□ RBAC validado

□ Secrets criptografados

□ DTO Validation

□ Audit Logs

□ Rate Limiting

□ Command Whitelist

□ Prompt Protection

□ Dependency Audit

□ Security Tests

---

# DECISÃO OFICIAL

Project Guardian é classificado como:

```txt
Security Critical Application
```

Qualquer funcionalidade que execute:

- comandos
- builds
- operações Git
- ações Docker
- automações de agentes

deve obrigatoriamente passar por validações de segurança, auditoria e autorização.

Segurança não é uma funcionalidade adicional.

Segurança é parte do domínio do sistema.
