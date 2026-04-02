# Arquitetura (monorepo)

Plataforma **lab-only**, **local-first**, **CLI obrigatória**, **UI complementar em localhost**. Este documento alinha-se à **estrutura real** do repositório.

## Topologia do repositório

| Área | Conteúdo |
|------|-----------|
| `docs/` | Documentação de produto, modelos, guias. |
| `templates/` | Esqueletos para novos artefatos (challenge, policy, test, …). |
| `projects/catalog/` | `master-challenge-matrix.json` validado. |
| `projects/challenges/` | Pacotes versionados por `challengeId`. |
| `shared/contracts/` | Schemas Zod e tipos partilhados (`@appsec/contracts`). |
| `platform/core/` | Orquestração: bootstrap, perfil, workspaces, integração validação ↔ estado (`@appsec/platform-core`). |
| `platform/validation-runtime/` | Execução de validadores declarados pelo pacote (`@appsec/validation-runtime`). |
| `platform/leaderboard-store/` | Persistência do leaderboard local (`@appsec/leaderboard-store`). |
| `scoring/engine/` | Pontuação a partir de `ValidationReport` (`@appsec/scoring-engine`). |
| `cli/` | Interface linha de comando. |
| `ui/` | Servidor HTTP em **127.0.0.1** + assets. |
| `scripts/` | Ferramentas locais (ex.: `validate-catalog.ts`, `quality-check.ts`, `challengePackageDirs.ts`). |
| `tests/` | Testes que atravessam módulos (além de `*.test.ts` nos pacotes). |
| `examples/` | Exemplos mínimos para extensões. |
| `local-data/` | Documentação de estado opcional no repo; estado padrão do participante **fora** do git. |

## Clean Architecture (camadas)

- **Domínio (puro):** `platform/core/src/domain` — invariantes sem IO (o legado `domain/policyPack.ts` foi removido na remediação).
- **Aplicação:** `platform/core/src/application` + `services/` — casos de uso; a CLI e a UI chamam esta API.
- **Infraestrutura:** `platform/core/src/infrastructure`, runners e stores em `platform/*`.
- **Interfaces:** `cli/`, `ui/` — sem regras de negócio duplicadas.

**Dependências:** `cli` / `ui` → `platform/core` → `shared/contracts`, `platform/validation-runtime`, `scoring/engine`, `platform/leaderboard-store`. Ver [MODULE_BOUNDARIES.md](./MODULE_BOUNDARIES.md).

## Validação (dois “pipelines” distintos)

### A) Submissão em runtime (`validateSubmissionAllLayers`)

Ordem **fixa** implementada em `platform/validation-runtime/src/submissionValidation.ts` (fail-fast após a fase estrutural):

1. **Estrutural** — `EvidenceBundle` + hash determinístico (`structuralValidateEvidenceBundle`).
2. **Específica do desafio** — `validator/submissionValidator.js` do package ou checks genéricos (`runChallengeSpecificSubmissionValidation`).
3. **Políticas** — packs JSON executáveis quando `workspacePath` / `policyPackDir` existem (`runPolicyValidation`).
4. **Testes executáveis (lab-only)** — `lab-tests/run.js` via `platform/lab-tests-runtime` (`runExecutableLabTests`).

Detalhe por fase, contratos e guardrails: [VALIDATION_ARCHITECTURE.md](./VALIDATION_ARCHITECTURE.md).

### B) Gates do repositório (`npm run ci:check`)

Ordem em `package.json` (barreira local antes de contribuir / CI):

1. `validate-catalog` — matriz + pastas `projects/challenges/<id>` + `challenge.json` por package (Zod `ChallengeManifestInputSchema`).
2. `quality:check` — estrutura, packages de desafio, guardrails de imports.
3. `typecheck` — TypeScript (`tsconfig.json`).
4. `test` — Vitest (inclui testes em `scripts/*.test.ts` e pacotes).
5. `format:check` — Prettier (conjunto limitado de ficheiros no script).

O **scoring** em tempo de jogo consome apenas o **ValidationReport** normalizado, não re-implementa validadores.

## Localhost-only

A UI escuta em **127.0.0.1**. Não há requisito de exposição pública. Ver [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md) e [UI_GUIDE.md](./UI_GUIDE.md).

## Leaderboard (contrato de consumo)

- Para leitura externa (CLI/UI/API), a fonte canônica é o **read-model derivado** (`LeaderboardView`).
- O `leaderboard-store` permanece como persistência interna incremental do fluxo de submissão.
- Decisão registrada em [DECISIONS.md](./DECISIONS.md) (ADR-010).

## Dashboard (read-model)

- `DashboardAggregate` e `DashboardCohortView` são **derivados** (não persistidos como fonte de verdade): catálogo + linhas de `progress.json` (`lastValidation` por desafio) + bundles em `submissions/`.
- Implementação: `platform/core/src/services/dashboardApplication.ts` (leitura de estado + catálogo) e `platform/core/src/domain/dashboardBuilders.ts` (agregação pura).
- Detalhe funcional: [DASHBOARD_GUIDE.md](./DASHBOARD_GUIDE.md).

## Documentação histórica

[01-foundation/DELIVERABLE-1-ARCHITECTURE.md](./01-foundation/DELIVERABLE-1-ARCHITECTURE.md) descreve a primeira iteração; este ficheiro substitui path `packages/` / `apps/` / `data/`.

## Dívida arquitetural conhecida

- **Status Note (Historical vs Current):**
  - O hotspot R-005 (`appsecCtfPlatform.ts` como god service) foi **fechado** (composição + serviços internos; relatório R-005 arquivado na higienização doc v1.0.0).
  - Este documento reflete estado atual; análises que citam o hotspot aberto devem ser lidas como snapshot histórico da auditoria.
- Dívida / evolução remanescente (honesta):
  - UI local: `app.js` ainda concentra orquestração e wiring; módulos `apiClient.js`, `router.js` e `views.js` já isolam responsabilidades (evolução opcional: menos wiring no ficheiro principal).
  - Leaderboard: contrato de **consumo externo** fechado (read-model `LeaderboardView`, ADR-010); `leaderboard-store` permanece mecanismo interno de submissão — não é ambiguidade pendente, é separação de papéis.
  - Tipagem: cortes principais em CLI/workshop/submissão (PA-007/PA-008); inventário residual em `docs/PA006_CLI_WORKSHOP_TYPING_INVENTORY.md` se se quiser continuar a reduzir `any`.
  - Execução dinâmica: timeouts e erros por fase (PA-010); modelo de segurança e **não**-garantias em `docs/PA011_VALIDATOR_PLUGIN_SECURITY_MODEL.md`.
- A base segue funcional e testada; Clean Architecture estrita continua em **evolução controlada**, não em estado “final”.
