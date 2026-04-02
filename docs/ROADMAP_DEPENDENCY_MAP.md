# Roadmap Dependency Map

**Estado (2026-03-30):** o backlog **PA-000…PA-020** está concluído; este mapa permanece como referência das dependências **históricas**. Parecer de encerramento: [`PA021_FOCUSED_REAUDIT_POST_WAVE2.md`](./PA021_FOCUSED_REAUDIT_POST_WAVE2.md).

## 1. Architectural prerequisites
- `PA-000` é pré-requisito de alinhamento semântico para decisões subsequentes.
- `PA-001` é pré-requisito para `PA-002` e recomendado antes de `PA-017`.
- `PA-009` é pré-requisito para `PA-010` e `PA-011`.
- `PA-006` é pré-requisito para `PA-007` e `PA-008`.
- `PA-003` é pré-requisito de baixo risco para `PA-004`, que precede `PA-005`.

## 2. Dependency chains
- **Leaderboard chain:** `PA-000 -> PA-001 -> PA-002 -> PA-015 -> PA-020`
- **Frontend chain:** `PA-000 -> PA-003 -> PA-004 -> PA-005 -> PA-020`
- **CLI/workshop typing chain:** `PA-000 -> PA-006 -> (PA-007 + PA-008)`
- **Validator/plugin hardening chain:** `PA-009 -> PA-010 -> (PA-011 + PA-014 + PA-016)`
- **Architecture guardrail chain:** `(PA-001 + PA-005) -> PA-017`
- **Extensibility chain:** `PA-010 -> PA-012`

## 3. Safe parallel execution
- Podem rodar em paralelo:
  - `PA-003` com `PA-006` (UI vs contratos CLI/workshop).
  - `PA-001` com `PA-009` (discovery arquitetural distintos).
  - `PA-013` com qualquer item code-heavy (docs sem impacto funcional).
  - `PA-019` com itens não-documentais.
- Paralelismo condicionado:
  - `PA-015` só após `PA-002`.
  - `PA-014` só após direção técnica definida em `PA-010`.

## 4. Items that should not be combined
- Não combinar `PA-005` com `PA-002` no mesmo slice (risco alto simultâneo UI+leaderboard).
- Não combinar `PA-010` com `PA-017` (hardening runtime + novo guardrail arquitetural aumenta ruído de falha).
- Não combinar `PA-016` com refactors estruturais de frontend (`PA-004/PA-005`) para evitar diagnóstico confuso.
- Não combinar `PA-007/PA-008` com mudanças de comportamento de CLI; manter foco em typing/contrato.

## 5. Wave-oriented map
- **Wave 0:** `PA-000`, `PA-013`
- **Wave 1:** `PA-001`, `PA-002`, `PA-003`, `PA-004`, `PA-005`
- **Wave 2:** `PA-006`, `PA-007`, `PA-008`, `PA-009`, `PA-010`, `PA-011`
- **Wave 3:** `PA-012`, `PA-014`, `PA-015`, `PA-017`, `PA-020`
- **Wave 4:** `PA-016`, `PA-018`, `PA-019`

## 6. Critical path
`PA-000 -> PA-001 -> PA-002 -> PA-020` e `PA-000 -> PA-003 -> PA-004 -> PA-005 -> PA-020`

Sem esses caminhos concluídos, a evolução permanece com ambiguidade estrutural significativa.
