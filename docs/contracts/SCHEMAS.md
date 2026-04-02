# Contratos e schemas (`@appsec/contracts`)

Fonte de verdade em TypeScript + [Zod](https://zod.dev) sob `shared/contracts/src/`. Os tipos inferidos (`z.infer`) são o **contrato de domínio**; serialização JSON segue os mesmos campos (sem nomes “Wire DTO” separados), para reutilização directa por CLI, UI, validador, scoring, leaderboard e modo workshop.

## Versionamento

- **`CONTRACT_SCHEMA_VERSION`** (`shared/contracts/src/constants.ts`): literal presente em cada artefacto versionado (`contractVersion`). Incrementar quando houver breaking change estrutural.
- **Matriz master**: além de `contractVersion`, o ficheiro inclui **`version`** (número ou string de catálogo) para evolução editorial sem confundir com o contrato.

Validação com Zod é **determinística** para um mesmo input (sem I/O nem aleatoriedade nos parsers).

## IDs

- **`ChallengeId`**: identificadores estruturados em segmentos kebab-case (`^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$`), únicos no âmbito da matriz. Ver `ChallengeIdSchema` em `ids.ts`.
- **`ProjectId`**: mesmo padrão; cada challenge referencia um projeto da matriz.

## Master challenge matrix

- **Schema**: `MasterChallengeMatrixSchema`, parser `parseMasterChallengeMatrix` em `matrix.ts`.
- **Conteúdo**: lista de projetos e, por projeto, lista de **manifests** de desafio; `schemaVersion` + `version` ao nível do documento.
- **Integridade**: `checkMasterMatrixIntegrity` (`matrix-integrity.ts`) — Zod, unicidade de `challengeId`, coerência projeto ↔ challenges.

Ficheiro inicial: `projects/catalog/master-challenge-matrix.json`.

## Metadados do desafio (manifest)

- **Schema**: `ChallengeManifestSchema` (+ input com defaults em `ChallengeManifestInputSchema`) em `challenge-metadata.ts`.
- **Campos obrigatórios / derivados**: `id`, `project`, `title`, `category`, `severity`, `difficulty`, `status`, `technicalTags`, `learningObjectives`, `validationType` (alias de entrada `tags` → `technicalTags` quando aplicável).
- **Opcional**: `labTargetProjectId` — referência a um projecto alvo em `projects/lab-targets/<id>/` (ver `lab-target.ts`, `V5_TARGET_PROJECT_MODEL.md`).

## Lab target (projecto alvo local)

- **Schema**: `LabTargetManifestSchema` em `lab-target.ts`; ficheiro `projects/lab-targets/<id>/manifest.json`.
- **Ligação**: bidireccional com desafios (`linkedChallengeIds` no manifest ↔ `labTargetProjectId` no manifest do desafio); verificação em `scripts/labTargetIntegrity.ts` + `npm run quality:check`.

## Evidence bundle (submissão)

- **Schema**: `EvidenceBundleSchema`; função **`validateEvidenceBundle(input: unknown)`** em `evidence-bundle.ts`.
- **Inclui**: `challengeId`, participante (`profileId`, opcional `localAlias` / `displayName`), narrativa `evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal`, `validationResult`, `validationResultHash` (deve corresponder ao hash canónico do `validationResult`), `attachments` e `references` opcionais.
- **CLI (template válido)**: `ctf submission init --challenge <id> --out <path>` após `challenge validate` — ver [CLI_GUIDE.md](../CLI_GUIDE.md).

## Resultado de validação

- **Schema**: `ValidationResultSchema` em `validation-result.ts`.
- **Fases** (cada uma com `PhaseValidationBlockSchema` em `phase-validation.ts`): `structural`, `challengeSpecific`, `policy`, `executableTest` — cada uma com `phaseStatus`, `findings`, etc.
- **Agregado**: `finalDecision` (`pass` | `fail`), `feedback` (itens com `phase`), `aggregateValidatorId`, `executedAt`.
- **Helpers**: `isValidationSuccess`, `buildValidationResultFromChallengePhase` (runtime que só preenche a fase challenge-specific).

## Resultado de pontuação

- **Schema**: `ScoreResultSchema` em `score-result.ts`.
- **Campos**: totais, `pointsByCategory`, `deductions`, `completeness`, `ok`, etc. (validação de deduções com pontos ≤ 0).

## Leaderboard

- **Schema**: `LeaderboardSchema` em `leaderboard.ts` (entradas com `totalPoints`, `pointsByCategory`; leitura legacy pode mapear `score` → `totalPoints` via preprocess).

## Agregado de dashboard

- **Schema**: `DashboardAggregateSchema` em `dashboard.ts`.
- **Progresso**: `byProject`, `bySeverity`, `byDifficulty`, `byTechnicalTag` (cada um mapa para contagens `attempted` / `passed` / `totalInScope`), mais `validationSuccessRate` e `accumulatedScore`.

## Sessão de workshop

- **Schema**: `WorkshopSessionSchema`, `WorkshopStepSchema` em `workshop.ts`.

## Estado de progresso e participante

- **Progresso**: `ProgressStateSchema` em `progress.ts` (incl. `lastValidation` opcional como `ValidationResult`).
- **Perfil**: `ProfileSchema` em `participant.ts`.

## Estado local (snapshot)

- **Schema**: `LocalStateSchema` em `local-state.ts` — agregação opcional de perfis, progressos, sessões workshop, settings e snapshot de leaderboard para export/import ou debug.

## Testes

- `shared/contracts/src/contracts.test.ts` — validação de IDs, matriz, evidence bundle.
- Scripts: `npm run validate-catalog` — matriz, integridade referencial (`checkMasterMatrixIntegrity`), pastas `projects/challenges/<id>` e `challenge.json` por package (`ChallengeManifestInputSchema`).

## Separação contrato / infra

Módulos em `shared/contracts` não leem ficheiros nem rede. Plataforma (`platform/core`, stores, CLI) importa `@appsec/contracts` e aplica persistência; o contrato permanece estável e testável isoladamente.
