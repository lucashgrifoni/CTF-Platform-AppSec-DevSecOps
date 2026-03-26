# Documentação

## Fundação

| Documento | Descrição |
|-----------|-----------|
| [CTF_OVERVIEW.md](./CTF_OVERVIEW.md) | Visão do produto defensivo e local-first. |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Monorepo e Clean Architecture (paths actuais). |
| [MODULE_BOUNDARIES.md](./MODULE_BOUNDARIES.md) | Regras de dependência entre módulos. |
| [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md) | Processos, estado em disco, bootstrap. |
| [ROADMAP.md](./ROADMAP.md) | Entregas incrementais; honestidade sobre o que falta. |

## Modelos

| Documento | Descrição |
|-----------|-----------|
| [DIFFICULTY_MODEL.md](./DIFFICULTY_MODEL.md) | Níveis easy / medium / advanced. |
| [SEVERITY_MODEL.md](./SEVERITY_MODEL.md) | Severidade no contexto do lab. |
| [SCORING_MODEL.md](./SCORING_MODEL.md) | Scoring a partir de `ValidationResult`. |
| [contracts/SCHEMAS.md](./contracts/SCHEMAS.md) | Contratos Zod: matrix, manifest, evidence, validação, score, leaderboard, dashboard, workshop, estado local. |
| [VALIDATION_ARCHITECTURE.md](./VALIDATION_ARCHITECTURE.md) | Validação em camadas: structural, challenge-specific, policy e lab-tests. |
| [MASTER_VULNERABILITY_MATRIX.md](./MASTER_VULNERABILITY_MATRIX.md) | **Planeamento** de escala (vs. catálogo actual). |

## Guias

| Documento | Audiência |
|-----------|-----------|
| [PLAYER_GUIDE.md](./PLAYER_GUIDE.md) | Participante |
| [INSTRUCTOR_GUIDE.md](./INSTRUCTOR_GUIDE.md) | Instrutor |
| [MAINTAINER_GUIDE.md](./MAINTAINER_GUIDE.md) | Maintainer (incl. novo desafio end-to-end) |
| [WORKSHOP_GUIDE.md](./WORKSHOP_GUIDE.md) | Modo workshop |
| [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md) | Leaderboard local |
| [DASHBOARD_GUIDE.md](./DASHBOARD_GUIDE.md) | Dashboard / UI agregada |
| [CLI_GUIDE.md](./CLI_GUIDE.md) | CLI |
| [UI_GUIDE.md](./UI_GUIDE.md) | UI localhost-only |
| [COMPATIBILITY_GUIDE.md](./COMPATIBILITY_GUIDE.md) | Linux / Ubuntu / Windows / WSL |
| [POLICIES.md](./POLICIES.md) | Subsystem de políticas executáveis (lab-only). |
| [LAB_TESTS.md](./LAB_TESTS.md) | Subsystem de testes executáveis lab-only por desafio. |

## Governança e segurança

| Documento | Descrição |
|-----------|-----------|
| [AI_USAGE_GUIDELINES.md](./AI_USAGE_GUIDELINES.md) | Uso responsável de IA |
| [SECURITY_GUARDRAILS.md](./SECURITY_GUARDRAILS.md) | Lab-only; não reuso ofensivo |
| [DECISIONS.md](./DECISIONS.md) | ADRs leves |
| [DOCUMENTATION_STATE_POLICY.md](./DOCUMENTATION_STATE_POLICY.md) | Política de “estado atual” vs “snapshot histórico” |
| [01-foundation/DELIVERABLE-1-ARCHITECTURE.md](./01-foundation/DELIVERABLE-1-ARCHITECTURE.md) | Histórico primeira entrega |

## Compatibilidade

[COMPATIBILITY.md](./COMPATIBILITY.md) redirecciona para [COMPATIBILITY_GUIDE.md](./COMPATIBILITY_GUIDE.md).

## Challenges

| Documento | Descrição |
|-----------|-----------|
| [05-challenges/CHALLENGE-PACKAGE-SPEC.md](./05-challenges/CHALLENGE-PACKAGE-SPEC.md) | Especificação do pacote |
| [03-security/SECURITY-MODEL.md](./03-security/SECURITY-MODEL.md) | Modelo de segurança do lab |
| [02-quickstart/LOCAL-FIRST.md](./02-quickstart/LOCAL-FIRST.md) | Quickstart legado (preferir [../QUICKSTART.md](../QUICKSTART.md) na raiz) |
