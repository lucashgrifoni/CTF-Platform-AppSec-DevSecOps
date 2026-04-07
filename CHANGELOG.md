# Changelog

Todas as alterações notáveis ao projeto serão documentadas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/) e o versionamento é semântico quando aplicável ao conjunto do monorepo.

## [Unreleased]

### Added

- **CY6-016:** lab target `api-token-querystring-lab-v1` ↔ `api-security-04` (`projects/lab-targets/api-token-querystring-lab-v1/`); relatório `docs/CY6_016_EXECUTION_REPORT.md`.
- **CY6-015:** lab target `dependency-audit-gate-weak-lab-v1` ↔ `web-monolith-12` (`projects/lab-targets/dependency-audit-gate-weak-lab-v1/`); relatório `docs/CY6_015_EXECUTION_REPORT.md`.
- **CY6-014:** lab target `ssr-overexposed-context-lab-v1` ↔ `web-monolith-11` (`projects/lab-targets/ssr-overexposed-context-lab-v1/`); relatório `docs/CY6_014_EXECUTION_REPORT.md`.
- **CY6-013:** lab target `missing-security-headers-lab-v1` ↔ `web-monolith-10` (`projects/lab-targets/missing-security-headers-lab-v1/`); relatório `docs/CY6_013_EXECUTION_REPORT.md`.
- **CY6-012:** lab target `unsafe-json-parse-lab-v1` ↔ `web-monolith-09` (`projects/lab-targets/unsafe-json-parse-lab-v1/`); relatório `docs/CY6_012_EXECUTION_REPORT.md`.
- **CY6-011:** lab target `open-redirect-query-lab-v1` ↔ `web-monolith-08` (`projects/lab-targets/open-redirect-query-lab-v1/`); relatório `docs/CY6_011_EXECUTION_REPORT.md`.
- **CY6-010:** lab target `sql-string-concat-lab-v1` ↔ `web-monolith-07` (`projects/lab-targets/sql-string-concat-lab-v1/`); relatório `docs/CY6_010_EXECUTION_REPORT.md`.
- **CY6-009:** lab target `unsafe-upload-filename-lab-v1` ↔ `web-monolith-06` (`projects/lab-targets/unsafe-upload-filename-lab-v1/`); relatório `docs/CY6_009_EXECUTION_REPORT.md`.
- **CY6-008:** lab target `csrf-missing-token-lab-v1` ↔ `web-monolith-05` (`projects/lab-targets/csrf-missing-token-lab-v1/`); relatório `docs/CY6_008_EXECUTION_REPORT.md`.
- **CY6-007:** lab target `session-fixation-no-rotate-lab-v1` ↔ `identity-session-02` (`projects/lab-targets/session-fixation-no-rotate-lab-v1/`); relatório `docs/CY6_007_EXECUTION_REPORT.md`.
- **CY6-006:** lab target `ssrf-unsafe-fetch-lab-v1` ↔ `web-monolith-04` (`projects/lab-targets/ssrf-unsafe-fetch-lab-v1/`); relatório `docs/CY6_006_EXECUTION_REPORT.md`.
- **CY6-005:** lab target `no-rate-limit-lab-v1` ↔ `api-security-03` (`projects/lab-targets/no-rate-limit-lab-v1/`); relatório `docs/CY6_005_EXECUTION_REPORT.md`.
- **CY6-004:** lab target `session-cookie-flags-lab-v1` ↔ `identity-session-01` (`projects/lab-targets/session-cookie-flags-lab-v1/`); relatório `docs/CY6_004_EXECUTION_REPORT.md`.
- **Planeamento v3.0.0:** estado de preparação (`docs/V3_RELEASE_PREPARATION_STATE.md`), âmbito e critérios (`docs/V3_SCOPE.md`, `docs/V3_SUCCESS_CRITERIA.md`, `docs/V3_RELEASE_THEMES.md`), ordem de execução H1→CY6-004→release (`docs/V3_EXECUTION_ORDER.md`), plano **H1** (`docs/H1_PREPARATION_PLAN.md`), relatório de transição (`docs/V3_TRANSITION_REPORT.md`).
- Pós-release **v2.0.0** (higiene documental, **não** tratada como publicação imediata): triagem Dependabot (`docs/DEPENDABOT_TRIAGE_v2_0_0.md`), higiene (`docs/POST_RELEASE_HYGIENE_v2_0_0.md`), notas/checklist v2.0.0 **de referência** (`docs/FINAL_PUBLIC_RELEASE_NOTES_v2_0_0.md`, `docs/RELEASE_PUBLICATION_CHECKLIST_v2_0_0.md`), política de smoke (`docs/RELEASE_SMOKE_POLICY.md`), disciplina (`docs/NEXT_CYCLE_DISCIPLINE.md`), plano CY6-004 (`docs/CY6_004_PREPARATION_PLAN.md`), relatório pós-release v2 (`docs/POST_RELEASE_ACTION_REPORT_v2_0_0.md`).

### Changed

- **Estratégia:** **adiados** commit/push/publicação imediata da linha de higiene; **alvo de release activo** documental: **v3.0.0**; **H1** antes de **CY6-004** (`docs/NEXT_CONTINUATION_POINT.md`, `docs/V6_EXECUTION_BACKLOG.md`).
- `README.md`, `projects/lab-targets/README.md`: **dezoito** desafios com lab target após CY6-016.

### Fixed

- **H1 (v3):** `path-to-regexp` **0.1.13** via `overrides` no `package.json` — mitiga [GHSA-37ch-88jc-xwx2](https://github.com/advisories/GHSA-37ch-88jc-xwx2); Express mantém-se em **4.x**. Ver `docs/H1_EXECUTION_REPORT.md`.
- **H2 (v3):** `vitest` **^3.2.4** (de **2.x**) — cadeia **Vite/esbuild** actualizada; `npm audit` **0** no root. Ver `docs/H2_EXECUTION_REPORT.md`.

## [2.0.0] — 2026-03-30

### Added

- **CY6-002:** lab target `mass-assignment-lab-v1` ↔ `api-security-02` (`projects/lab-targets/mass-assignment-lab-v1/`).
- Artefactos de reconciliação e continuidade: `docs/POST_V1_RELEASE_DOC_RECONCILIATION.md`, `docs/CURRENT_METRICS_RECONCILIATION.md`, `docs/TECHNICAL_DEBT_RECONCILIATION_POST_PA021.md`, `docs/ROADMAP_THEME_BOUNDARIES.md`, `docs/CY6_002_EXECUTION_REPORT.md`, `docs/CY6_003_HANDOFF.md`, `docs/GENERAL_PROJECT_RAY_X_ACTION_REPORT.md`.
- Testes **E2E** da UI localhost com **Playwright** (`e2e/ui-localhost.spec.ts`, `playwright.config.ts`); scripts `npm run test:e2e`, `test:e2e:ui`, `test:e2e:install`; job CI `e2e-ui-localhost` (Ubuntu + Chromium).
- Documentação em `docs/UI_GUIDE.md` e `docs/UI_REFINEMENT_VALIDATION.md`.

### Changed

- Documentos de release **v0.2.0** / strict GO: banners de arquivo + verdade actual (`STRICT_GO_FINAL_REPORT`, `FINAL_RELEASE_*`, `L10_FINAL_CLOSURE`, `LAUNCH_BLOCKER_REMEDIATION_LOG`, `TAG_V0_2_0_RELEASE_STEPS`, `UI_SMOKE_CHECKLIST_V0_2_0`).
- `docs/CURRENT_PROJECT_STATE.md`: métricas Vitest **25** ficheiros / **52** testes; remissão a `CURRENT_METRICS_RECONCILIATION.md`.
- `docs/FINAL_TECHNICAL_DEBT_REGISTER.md`: apêndice de reconciliação pós-PA021.
- `README.md`: **cinco** desafios com lab target; `projects/lab-targets/README.md`, `FINAL_LAUNCH_CHECKLIST.md` alinhados.
- `docs/NEXT_CONTINUATION_POINT.md`, `docs/V6_EXECUTION_BACKLOG.md`, `docs/NEXT_ENGINEERING_CYCLE_PLAN_V6.md`, `docs/ROADMAP.md` (ligação a limites V6).
- `ui/localhost-ui/src/server.ts`: CORS permite `Origin` em `127.0.0.1`/`localhost` na **mesma porta** que `PORT` (suporta E2E em 3100 sem colidir com UI manual em 3000).
- `package.json`: versão **2.0.0**.

## [1.0.0] — 2026-03-30

### Added

- `docs/DOCUMENTATION_HYGIENE_v1.0.md` — registo da higienização de documentação.
- `docs/GITHUB_RELEASE_v1.0_TEMPLATE_EN.md` — texto modelo (inglês) para o formulário de **GitHub Release**.

### Changed

- Higienização de `docs/`: remoção de planos de ciclo intermédios duplicados (ficheiros `NEXT_ENGINEERING_CYCLE_PLAN_V2.md` … `V5.md`), artefactos CY2/CY3 pontuais, relatórios de auditoria one-off redundantes, `PA009`/`PA010` standalone, `R005_*` standalone, relatórios de refinamento UI duplicados, `STRICT_GO_CLOSURE_PLAN.md`, `GIT_STATUS_RELEASE_CLEANUP.md`. Actualização de referências nos documentos hub (`NEXT_ENGINEERING_CYCLE_PLAN.md`, `CURRENT_PROJECT_STATE.md`, `NEXT_CYCLE_DECISION.md`, etc.).
- `package.json`: versão **1.0.0** (release de linha de produto **lab-only**; sem alteração de garantias — ver `WHAT_EXISTS_WHAT_DOES_NOT.md`).

## [0.2.0] — 2026-03-30

### Added

- `LICENSE` (MIT) no root.
- `docs/RELEASE_VERSIONING.md`: política de versão e tags para release de código-fonte (`private` npm permanece; distribuição por clone/fonte).
- `docs/LAUNCH_BLOCKER_REMEDIATION_LOG.md`, `docs/FINAL_RELEASE_VERIFICATION.md`, `docs/FINAL_RELEASE_DECISION.md`: remediação de blockers de lançamento e decisão pós-verificação.

### Changed

- `README.md`, `docs/CTF_OVERVIEW.md`: alinhamento ao catálogo **120×** `published`, **10** projectos; **4** desafios com lab target opcional em `projects/lab-targets/`.
- `SECURITY.md`: instruções de reporte para repos GitHub (Security Advisories ou issue `[security]`).
- `QUICKSTART.md`, `docs/PLAYER_GUIDE.md`: escala do catálogo; nota Node 18+ vs CI Node 20.
- `docs/FINAL_RELEASE_READINESS_ASSESSMENT.md`: remoção de contagens fixas obsoletas de testes; remissão a `FINAL_RELEASE_VERIFICATION.md`.
- `docs/FINAL_AUDIT_SKEPTICAL_REVIEW.md`: §7 — contexto histórico «5/120 published» obsoleto face ao catálogo actual.

## [0.1.0] — 2026-03-25

### Added

- Fundação inicial: contratos, core, validation-runtime, scoring, leaderboard, CLI, UI localhost, desafio exemplo, testes Vitest.

## Histórico de trabalho (pré-consolidação no changelog)

_As entradas abaixo citam ficheiros `.md` que podem ter sido removidos na higienização **v1.0.0**; ver `docs/DOCUMENTATION_HYGIENE_v1.0.md`._

### Added

- Refino da **UI operacional localhost** (`ui/localhost-ui/`): tokens CSS (`:root`), identidade alinhada à paleta `Paleta_Cores_CTF_Plataform.png`, componentes (alertas, badges, tabelas, leaderboard, métricas), melhorias de acessibilidade e submissão com resumo semântico + JSON; documentação em `docs/UI_LOCALHOST_DESIGN_SYSTEM.md` (relatórios de refinamento one-off posteriores arquivados/removidos em v1.0.0).
- `docs/NEXT_CYCLE_DECISION.md`, `docs/V5_CANDIDATE_OPTIONS.md`, `docs/V5_RECOMMENDED_DIRECTION.md`: decisão pós-CY4 (fecho V4, opções V5, direcção recomendada «lab target realism»).
- `docs/NEXT_ENGINEERING_CYCLE_PLAN_V5.md`: Ciclo 5 (placeholder) — tema recomendado e ligações à decisão.
- `docs/CY3_CLI_UI_TYPING_INVENTORY.md`: inventário CY3-002 (`any` / supressões TS em CLI e UI localhost; sem achados em TS; `server.ts` alinhado a `catch (e: unknown)`).
- `docs/PA021_FOCUSED_REAUDIT_POST_WAVE2.md`: parecer de encerramento do backlog post-audit **PA-000…PA-020** (decisão GO; maturidade do repositório mantém-se *controlled evolution*).
- `docs/NEXT_ENGINEERING_CYCLE_PLAN_V2.md`: plano explícito do ciclo pós-PA (itens **CY2-*** — tipagem residual, opcional UI wiring, exclusões de escopo).
- Estrutura de monorepo alinhada a áreas de topo: `projects/`, `platform/`, `scoring/`, `shared/`, `cli/`, `ui/`, `tests/`, `examples/`, `local-data/`, `.github/`.
- Documentação de fundação: guias CTF, jogador, instrutor, maintainer, CLI/UI, compatibilidade, matriz mestre de vulnerabilidades (planeamento), modelos de dificuldade/severidade/scoring.
- Templates sob `templates/` para expansão segura (challenge, finding, remediation, validation, hint, policy, test, project).
- Catálogo de desafios em `projects/catalog/` e pacotes em `projects/challenges/`.

### Changed

- Planeamento: `docs/NEXT_ENGINEERING_CYCLE_PLAN_V4.md` concluído; `docs/NEXT_ENGINEERING_CYCLE_PLAN.md` aponta para Ciclo V5 e `docs/NEXT_CYCLE_DECISION.md`.
- Tipagem: `readJsonFile<unknown>` no bootstrap de settings e na cache do catálogo em `leaderboardApplication` (Ciclo 2 / CY2-001); plano em `docs/NEXT_ENGINEERING_CYCLE_PLAN_V2.md`.
- Tipagem (CY2-002 — scope core completo): `catch (e: unknown)` em `matrixApplication.ts`, `submissionApplication.ts`, `submissionValidationApplication.ts`, `doctorApplication.ts`; cobertura anterior em `jsonFileStore`, dashboard, readSubmissions, officialCatalogScaffold e `leaderboard-store`. **CY3-004:** mesmo padrão em `platform/validation-runtime` (`validatorRunner.ts`, `submissionValidation.ts`); defer CY2-002 fechado — `docs/CY2_002_RISK_MAP.md`.
- UI localhost: filtros do catálogo e formulário de submissão movidos para `ui/localhost-ui/src/public/formWiring.js` (Ciclo 2 / CY2-003).
- Documentação: revisão CY2-004 do `quality-check` (`docs/CY2_QUALITY_CHECK_REVIEW.md`); **Ciclo 2** do plano V2 encerrado sem nova regra no gate (`docs/NEXT_ENGINEERING_CYCLE_PLAN_V2.md`).
- UI localhost: wiring do workshop em `workshopWiring.js` (`appsecWorkshopWiring`); `hashchange` em `globalThis`; plano Ciclo 3 em `docs/NEXT_ENGINEERING_CYCLE_PLAN_V3.md` (CY3-001).
- UI localhost: `ensureBootstrapped` em `ui/localhost-ui/src/server.ts` usa `catch (e: unknown)` e mensagem consistente com o core (CY3-002).
- **Breaking (estrutura):** código movido de `packages/*` e `apps/*` para `shared/`, `platform/`, `scoring/`, `cli/`, `ui/`.
- Paths de dados versionados: de `data/` para `projects/catalog` e `projects/challenges`.
- Remediação R-011 concluída: `publishedChallengesE2E.test.ts` cobre o loop `start -> validate -> validate-full -> score -> submit` para todos os challenges `published`, com verificação de projeções em leaderboard/dashboard.
- Documentação de remediação e checklist de release atualizadas para refletir fechamento de R-001..R-011 e evidência de `npm run ci:check`.
- Wave 1 de conteúdo promovida para `published` (`web-monolith-02`, `api-security-02`, `identity-session-02`, `business-logic-02`, `cicd-security-03`) com validação em `validate-catalog`, `test` e `ci:check`.
- Wave 2 de conteúdo promovida para `published` (`web-monolith-03`, `api-security-03`, `identity-session-03`, `business-logic-03`, `cicd-security-04`) com validação em `validate-catalog`, `publishedChallengesE2E` e `ci:check`.
- Promoção total de conteúdo concluída: catálogo em `projects/catalog/master-challenge-matrix.json` com **120/120** challenges `published`.
- Alinhamento documental pós-escala concluído para relatórios centrais (`IMPLEMENTATION_VERIFICATION_REPORT`, `FINAL_POST_REMEDIATION_AUDIT_REPORT`, `FINAL_POST_REMEDIATION_SCORECARD`, `ROADMAP`).
- Política de documentação publicada em `docs/DOCUMENTATION_STATE_POLICY.md` para separar “estado atual” de “snapshot histórico”.
- Backlog pós-auditoria refinado com slices de execução em `docs/POST_AUDIT_EXECUTION_BACKLOG.md`.
- Backlog **PA-000…PA-020** marcado como concluído em `docs/POST_AUDIT_EXECUTION_BACKLOG.md`; `PA-002` explicitado nas *execution updates*; `POST_AUDIT_ROADMAP.md`, `ARCHITECTURE.md`, `NEXT_ENGINEERING_CYCLE_PLAN.md`, `ROADMAP_DEPENDENCY_MAP.md` e `ROADMAP_PRIORITIZATION_RATIONALE.md` alinhados ao encerramento (2026-03-30).
- Documentação: Ciclo V3 encerrado formalmente (`NEXT_ENGINEERING_CYCLE_PLAN_V3.md`); Ciclo V4 placeholder (`NEXT_ENGINEERING_CYCLE_PLAN_V4.md`); `NEXT_CONTINUATION_POINT.md` e `NEXT_ENGINEERING_CYCLE_PLAN.md` actualizados.
- Tipagem (Ciclo 4 / CY4-001): `cli/ctf-cli/src/main.ts` — `main().catch((err: unknown) => …)` com `instanceof Error` para stack/mensagem; plano em `docs/NEXT_ENGINEERING_CYCLE_PLAN_V4.md`.
- Tipagem (Ciclo 4 / CY4-002): `shared/contracts/src/matrix-integrity.ts` — `catch (e: unknown)` em `checkMasterMatrixIntegrity` (parse Zod); mensagens de erro inalteradas.
- Gate `validate-catalog` (Ciclo 4 / CY4-003): após integridade da matriz, verifica existência de diretório `projects/challenges/<id>` para cada desafio; `scripts/challengePackageDirs.ts` + `scripts/challengePackageDirs.test.ts`; roadmap em `docs/ROADMAP.md`.
- Gate `validate-catalog` (Ciclo 4 / CY4-008): cada `challenge.json` validado com `ChallengeManifestInputSchema` e `id` consistente com a pasta; `scripts/challengeManifestGate.ts` + testes; `docs/ROADMAP.md` (item opcional fechado).
- Documentação (Ciclo 4 / CY4-004): `ARCHITECTURE.md`, `DECISIONS.md` (ADR-009), `contracts/SCHEMAS.md` — referências ao script de catálogo alinhadas a `scripts/validate-catalog.ts` e ao check de pastas (sem `validate-catalog.mjs` obsoleto).
- Documentação (Ciclo 4 / CY4-005): `ARCHITECTURE.md` — secção «Validação» com pipeline de submissão (`validateSubmissionAllLayers`) e gates `ci:check`; `VALIDATION_ARCHITECTURE.md` com remissão; `ROADMAP.md` — item de pipeline unificado marcado com evidência.
- Documentação (Ciclo 4 / CY4-006): `CLI_GUIDE.md` — `ctf submission init`, fluxo mínimo assistido, remoção da flag inexistente `--policy-pack` em `validate-full`; `ROADMAP.md` — item de geração assistida de `EvidenceBundle` marcado (comportamento já em `evidenceTemplateApplication` / `submission init`).
- Documentação (Ciclo 4 / CY4-007): `DASHBOARD_GUIDE.md` — read-model consolidado (fontes `progress.json`, submissões, catálogo; caminhos `dashboardApplication` / `dashboardBuilders`); `ARCHITECTURE.md` — secção Dashboard; `ROADMAP.md` — item read-model marcado.
