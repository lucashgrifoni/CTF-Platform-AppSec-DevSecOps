# Changelog

Todas as alterações notáveis ao projeto serão documentadas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/) e o versionamento é semântico quando aplicável ao conjunto do monorepo.

## [Unreleased]

## [3.1.2] — 2026-05-05

Patch da linha **v3.1.x** com um fix funcional importante (validators dos 120 desafios) e um conjunto de melhorias de UX/i18n na CLI e UI. Sem breaking changes.

### Fixed

- **Validators — path do starter corrigido nos 120 desafios** (`projects/challenges/*/validator/validator.js`): a função `validate(workspacePath)` deixa de procurar `starter/README.md` dentro do workspace — `workspacePath` já aponta para o conteúdo do starter copiado pelo orchestrator, pelo que o segmento `"starter"` adicional gerava `safeRead` sempre vazio e qualquer `README.md` real era ignorado. Aplicado mecanicamente via [`scripts/fixStarterPathInValidators.cjs`](scripts/fixStarterPathInValidators.cjs) (auditável, idempotente, valida sintaxe antes de gravar).

### Added

- **CLI — `submit` mostra breakdown de score:** após `challenge submit` a CLI imprime `base`, cada bónus (`+N code: reason`) e cada dedução (`-N code: reason`) devolvidos pelo scoring engine. Possível agora porque `submitEvidence` (em `platform/core` e `submissionOrchestrationService`) passa a devolver o `ScoreResult` completo.
- **CLI — `workshop next` sem argumento:** quando há exactamente uma sessão de projecto activa, `ctf workshop next` resolve o `projectId` automaticamente; com várias activas, lista os IDs e pede para especificar.
- **CLI — `catalog show` enriquecido:** detalhe de desafio passa a incluir `status`, `lab target`, `learning objectives` e formatação tabular consistente.
- **CLI — i18n EN/PT expandido:** novas chaves para `catalog`, `progress` e `workshop` (`CATALOG_HEADER`, `PROGRESS_ROW`, `WORKSHOP_CHECKPOINT`, `WORKSHOP_NO_ACTIVE_SESSION`, etc.). Strings hard-coded em PT migradas para o módulo `messages/`.
- **UI — fallback `/api/*` 404 estruturado:** rotas `/api/...` não-existentes deixam de cair no SPA (`index.html`); devolvem `{ error: "Rota da API não encontrada: <method> <path>" }` com status 404.
- **UI — leaderboard demo opt-in:** `GET /api/leaderboard` filtra por omissão o perfil de demonstração `PlayableCore` (`p-demo-playablecore`); `?include_demo=true` inclui-o.

### Changed

- **`QUICKSTART.md`:** exemplos de `--tag` actualizados (kebab-case + repetição para OR — `--tag devsecops --tag supply-chain`); secção de bundles refere os campos correctos do schema actual (`evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal`) e clarifica que placeholders/texto curto não recebem bónus de evidência.

## [3.1.1] — 2026-04-28

Patch de estabilização da linha **v3.1.x**. Não introduz novas funcionalidades — repõe gates de segurança, fecha um aviso de `npm audit`, fortalece o CI remoto e arruma documentação. A tag `v3.1.0` permanece imutável no commit original; `v3.1.1` representa o estado realmente estabilizado.

### Added

- **CTF-aware security CI restaurado** ([`.github/workflows/security-ci-cd.yml`](.github/workflows/security-ci-cd.yml)): Semgrep, Snyk Code, CodeQL, Snyk Open Source, Trivy (vuln/misconfig/secret), Gitleaks, Dependency Review (PR), actionlint e novo job `npm audit` cobrindo raiz e `gitpage/`. Os scanners excluem por desenho fixtures intencionalmente vulneráveis (`projects/challenges/**`, `projects/lab-targets/**`, `templates/**`, `docs/05-challenges/**`) via [`.semgrepignore`](.semgrepignore), [`.github/codeql/config.yml`](.github/codeql/config.yml), [`.gitleaks.toml`](.gitleaks.toml), [`.snyk`](.snyk) e `TRIVY_SKIP_DIRS`. Código real da plataforma (`cli/`, `platform/`, `shared/`, `scoring/`, `ui/localhost-ui/`, `scripts/`, `.github/`, `gitpage/`) continua sob análise estrita.
- **`gitpage/` validado explicitamente em CI:** novo job `gitpage` em `github-ci-cd.yml` corre `npm ci`, `npm run test` (43 testes) e `npm run build:gh` no workspace.
- **Code-splitting da hero scene 3D:** `gitpage/vite.config.ts` agora separa `three`, `@react-three/*` e `postprocessing` em chunks vendor (`three-core`, `three-helpers`) via `manualChunks`. O chunk `HeroScene3D` cai para ~8 kB; orçamento de bundle documentado com `chunkSizeWarningLimit: 700`.

### Changed

- **`github-ci-cd.yml` — gate forte com `ci:full`:** removidos `npm run … --if-present` silenciosos. O job `quality-and-tests` corre `npm ci` + `npm run test:e2e:install` (chromium) + `npm run ci:full` (catalog → quality:check → typecheck → vitest → format:check → Playwright e2e). Falhas Playwright publicam `playwright-report/` como artefacto.
- **`SECURITY.md`:** aponta para o workflow de segurança restaurado e documenta o âmbito CTF-aware (paths excluídos por desenho).
- **`docs/RELEASE_SMOKE_POLICY.md`:** removidas referências a documentos de planeamento já apagados (`DEPENDABOT_TRIAGE_*`, `STRICT_GO_*`, `FINAL_RELEASE_DECISION`); cross-references actualizados para [`RELEASE_READINESS_CHECKLIST.md`](docs/RELEASE_READINESS_CHECKLIST.md), [`RELEASE_VERSIONING.md`](docs/RELEASE_VERSIONING.md), [`SECURITY.md`](SECURITY.md) e o workflow de segurança.
- **`docs/RELEASE_VERSIONING.md`:** adicionado marco **3.1.1** e referência de "próximos marcos" sincronizada.

### Fixed

- **`postcss` < 8.5.10 (GHSA-qx2v-qp2m-jg93, moderate):** bump para `postcss@8.5.12` na raiz e em `gitpage/`. `npm audit --audit-level=low` agora reporta **0 vulnerabilidades** em ambos os workspaces.
- **Links Markdown relativos:** varredura sobre 423 ficheiros, 215 links relativos validados — 0 quebrados após a remoção de docs internos das séries V3/H1/H2/STRICT_GO/DEPENDABOT_TRIAGE.

### Security

- O gate de `npm audit` passa a ser executado em CI (job `npm-audit` no `security-ci-cd.yml`) com `--audit-level=low`, falhando em qualquer aviso `low+` para a plataforma real e para o GitPage.
- A política de exclusão CTF está documentada inline no YAML do workflow ("CTF intentional vulnerable fixtures") e em [`SECURITY.md`](SECURITY.md), reforçando que findings dentro de challenge starters / lab-targets são por desenho — e não devem ser interpretados como falhas de produto.

## [3.1.0] — 2026-04-23

### Added

- **CLI — error boundaries com `DomainError`:** erros esperados de domínio (perfil ausente, desafio não iniciado, ficheiro de evidência em falta) passam a ser capturados pelos handlers e convertidos em mensagens limpas via `cliExitFail`, substituindo stack traces expostos ao utilizador.
- **CLI — cor e formatação via `chalk`:** módulo `cli/ctf-cli/src/format.ts` expõe helpers `fmt.success/fail/warn/info/muted/id/path/points`, `fmt.severity`, `fmt.difficulty`, `fmt.decision` (`✓ pass` / `✗ fail`) e prefixos `[OK]/[FAIL]/[SKIP]/[ERR]/[RUN]`. Respeita `NO_COLOR` e desativa automaticamente em pipes/CI.
- **CLI — `challenge reset`:** comando para reiniciar workspace a partir do starter, com `--keep-progress` para preservar histórico de tentativas.
- **CLI — flag global `--verbose` / `CTF_DEBUG=1`:** expõe `w.debug()` para diagnósticos não-JSON (perfil ativo, paths resolvidos, decisões internas).
- **CLI — shell completions (`ctf completions <bash|zsh|fish>`):** script gerado dinamicamente inclui IDs de desafios e projectos do catálogo actual, instalável com `eval "$(ctf completions bash)"`.
- **CLI — i18n EN/PT:** módulo `cli/ctf-cli/src/messages/{en,pt}.ts` com inglês como língua base. Seleção via `CTF_LANG=pt|en` ou `LANG`; por omissão inglês.
- **CLI — `submit --dry-run`:** simula submissão calculando score sem gravar no leaderboard.
- **CLI — contagem de tentativas visível:** `challenge validate` inclui `attempt #N` no output por omissão.
- **CLI — mensagens "próximo passo":** após `challenge start`, `validate` (pass/fail), `submit`, `reset` e `workshop start/next`, a CLI indica explicitamente a acção seguinte.
- **CLI — `submission validate/validate-full` documentação inline:** `--help` de ambos os comandos agora descreve as 4 camadas de validação e clarifica quando usar cada um.
- **UI — endpoints POST de ação:** `/api/challenges/:id/{start,validate,submit}`, `/api/workshop/project/:projectId/{start,next}`, `/api/profiles` permitem mutações a partir de interfaces externas. Protegidos pelo guard `requireUiMutationToken` (`APPSEC_CTF_UI_TOKEN`).
- **UI — versão no `/api/system/health`:** resposta inclui `version` lida do `package.json` para identificação de instâncias em workshops multi-instrutor.
- **Catálogo — normalização de tags:** gate em `scripts/validate-catalog.ts` exige `kebab-case` para todas as `technicalTags`; 120 manifestos migrados.
- **Leaderboard — filtro de perfil demo:** `PlayableCore` passa a ser tratado como perfil de demonstração e é ocultado do leaderboard por omissão.
- **Depreciação com versão de remoção:** aliases legados (`list`, `start`, `validate`, `submit`, `profile-set-name`) agora declaram remoção na `v4.0.0`.

### Changed

- **Filtragem do catálogo — case-insensitive:** `--tag` em `catalog list`, `lab-tests run` e `workshop tracks create` normaliza ambos os lados para lowercase. Tags mixed-case (`API Security`, `AppSec`) deixam de causar resultados vazios silenciosos.
- **`catalog list` — projectos filtrados coerentes:** a listagem de projectos passa a refletir apenas os que têm desafios no resultado, eliminando a discrepância "10 projectos / 50 desafios" quando filtros são aplicados.
- **`workshop export` — erro contextualizado:** quando o caminho de saída viola a restrição de segurança (deve estar dentro de `~/.appsec-ctf/exports/`), a mensagem indica a área permitida e um exemplo válido. `addHelpText` do comando documenta a restrição.
- **`lab-tests run` — output sem ambiguidade:** estados distintos `[OK]`, `[FAIL]`, `[SKIP]` substituem o `[OK] N/N falhas` contraditório.
- **CI/CD — hardening dos 3 workflows:** adicionados `step-security/harden-runner` (egress audit), `persist-credentials: false`, `fetch-depth: 1` e permissões mínimas por job. `github-ci-cd.yml` passa a executar `format:check` e `typecheck` no job `lint`.
- **Security pipeline — expansão SAST/SCA:** adicionados CodeQL (matriz `javascript-typescript` + `python`), Snyk Code e Snyk Open Source com upload de SARIF. Jobs Snyk fazem skip limpo quando `SNYK_TOKEN` não está configurado — não falham em forks.

### Security

- Execução isolada de lab-tests continua via child process com timeout, stdin fechado e stdout limitado a 512 KB.
- Sem introdução de novos endpoints não autenticados. Endpoints POST mutáveis permanecem cobertos por `requireUiMutationToken` quando `APPSEC_CTF_UI_TOKEN` está definido.
- `workshop export` preserva a restrição de path (`~/.appsec-ctf/exports/`) contra path traversal acidental; a mudança cobre apenas a comunicação do limite ao utilizador.

### Repository

- **OSS scaffolding:** adicionados `.github/dependabot.yml` (npm raiz + `/gitpage` + github-actions, scheduling semanal), `.github/CODEOWNERS`, `.github/PULL_REQUEST_TEMPLATE.md`, `.github/ISSUE_TEMPLATE/{config,bug_report,feature_request}.yml` com deflection para GitHub Security Advisories.
- **README:** badges de CI, security, license, Node, TypeScript, challenges e scope lab-only. Nota sobre `CTF_LANG` e `NO_COLOR`.
- **`.gitignore`:** exclui `/melhorias/` (rascunhos internos de planeamento de melhorias).

## [3.0.2] — 2026-04-16

### Changed

- **gitpage — hero 3D redesign (AppSec Control Plane):** cena 3D do hero completamente redesenhada. A visualização "Lab node graph" foi substituída por um "AppSec Control Plane" semântico com 6 tipos de nós (attack, defense, pipeline, artifact, policy, runtime), fluxos animados via curvas Catmull-Rom, anéis orbitais em 3 camadas, e HUD labels mapeadas a domínios de segurança. Post-processing com Bloom + Vignette adicionado via `@react-three/postprocessing`.
- **gitpage — refactor modular de `HeroScene3D`:** componente monolítico (117 linhas) dividido em 7 módulos focados em `hero-control-plane/`: `palette.ts`, `constants.ts`, `SecurityControlPlaneCore`, `OrbitalRings`, `SemanticNodes`, `PipelineFlows`, `HudLabels`, `SecurityPostProcessing`.
- **gitpage — constantes extraídas para `constants.ts`:** todos os números mágicos (raios de nós, contagens, threshold de mobile, velocidades de rotação, amplitudes, opacidades) centralizados em `hero-control-plane/constants.ts`.

### Added

- **gitpage — testes unitários para lógica pura do hero:** `SemanticNodes.logic.test.ts` e `HudLabels.logic.test.ts` cobrem `colorForType`, `buildSemanticNodes` (contagens desktop/mobile, radii, tipos, posicionamento angular) e resolução de labels HUD (`LABEL_TO_TYPE`, mapeamento tipo→label, limite mobile). Vitest configurado em `gitpage/`.
- **gitpage — dependências:** `@react-three/postprocessing@^2.16.3` e `postprocessing@^6.39.0` adicionadas.

## [3.0.1] — 2026-04-14

### Added

- **policyPackIds no manifest:** campo `policyPackIds?: string[]` adicionado ao `ChallengeManifestSchema` (Zod). 36 desafios das categorias `iac-security`, `cicd-security` e `k8s-container` passam a referenciar os packs executáveis associados (`edu.iac.insecure-config`, `edu.cicd.secrets-and-permissions`, `edu.k8s.security-context`). Integridade verificada por `npm run validate-catalog`.
- **Lab-tests sandbox (`isolated: true`):** `runChallengeLabTests` aceita `isolated: true` para executar `run.js` num processo filho separado com timeout configurável (padrão 30s), ambiente limpo (sem credenciais do pai), stdin fechado e stdout limitado a 512 KB. Documentado em `docs/LAB_TESTS.md`.
- **Workshop sequencial por projecto:** `WorkshopProjectSessionSchema`, funções `workshopProjectStart`, `workshopProjectNext`, `workshopProjectStatus`, `workshopProjectList` no core; comandos `ctf workshop start <projectId>`, `ctf workshop next <projectId>`, `ctf workshop project-status` na CLI; endpoints `/api/workshop/project/sessions` e `/api/workshop/project/:projectId/status` na UI. Documentado em `docs/WORKSHOP_GUIDE.md`.
- **docs/OFFICIAL_CATALOG_DISTRIBUTION.md:** documento obrigatório criado com lista dos 10 projectos, tabela de policy packs e estado de cobertura de lab targets.
- **docs/MAINTAINABILITY_NOTES.md:** notas de manutenção para contratos, policies, lab-tests, workshop e boundaries.
- **docs/RELEASE_READINESS_CHECKLIST.md:** checklist pré-release com gates automáticos, conteúdo, documentação, segurança e Git.

### Changed

- **CI/CD:** substituídos `ci.yml` e `deploy-gitpage.yml` por três workflows especializados: `github-ci-cd.yml` (CI geral), `security-ci-cd.yml` (Semgrep + Trivy + Gitleaks + actionlint) e `deploy-github-pages.yml` (Pages deploy).
- **Challenge metadata refresh:** `challenge.json` e `starter/README.md` actualizados para as categorias `api-security-05..12`, `business-logic-01..12`, `cicd-security-01..12`, `iac-security-01..09`, `identity-session-03..12`.
- **master-challenge-matrix.json:** `generatedAt` actualizado para `2026-04-14`; 36 entradas de desafio actualizadas com `policyPackIds`.
- **docs/ROADMAP.md:** itens "Expandir lab targets", "Políticas executáveis no manifest", "Testes executáveis isolados" e "Modo workshop avançado" marcados como `[x]`.
- **docs/POLICIES.md:** documentado o campo `policyPackIds`, tabela de packs e instruções de adição.
- **docs/VALIDATION_ARCHITECTURE.md:** documentados tipos de regra e resolução por `policyPackIds`.
- **scripts/validate-catalog.ts:** verifica integridade referencial de `policyPackIds` — cada packId deve existir em `policies/packs/`.

## [3.0.0] — 2026-04-11

### Added

- **CY6-118:** lab target `ai-governance-rastreabilidade-auditoria-weak-lab-v1` ↔ `ai-security-12` (`projects/lab-targets/ai-governance-rastreabilidade-auditoria-weak-lab-v1/`); relatório `docs/CY6_118_EXECUTION_REPORT.md`.
- **CY6-117:** lab target `ai-remediation-qa-verification-weak-lab-v1` ↔ `ai-security-11` (`projects/lab-targets/ai-remediation-qa-verification-weak-lab-v1/`); relatório `docs/CY6_117_EXECUTION_REPORT.md`.
- **CY6-116:** lab target `secure-prompt-templates-baseline-weak-lab-v1` ↔ `ai-security-10` (`projects/lab-targets/secure-prompt-templates-baseline-weak-lab-v1/`); relatório `docs/CY6_116_EXECUTION_REPORT.md`.
- **CY6-115:** lab target `ai-cicd-riscos-gates-weak-lab-v1` ↔ `ai-security-09` (`projects/lab-targets/ai-cicd-riscos-gates-weak-lab-v1/`); relatório `docs/CY6_115_EXECUTION_REPORT.md`.
- **CY6-114:** lab target `human-in-the-loop-approvals-logs-weak-lab-v1` ↔ `ai-security-08` (`projects/lab-targets/human-in-the-loop-approvals-logs-weak-lab-v1/`); relatório `docs/CY6_114_EXECUTION_REPORT.md`.
- **CY6-113:** lab target `model-output-injection-sanitization-weak-lab-v1` ↔ `ai-security-07` (`projects/lab-targets/model-output-injection-sanitization-weak-lab-v1/`); relatório `docs/CY6_113_EXECUTION_REPORT.md`.
- **CY6-112:** lab target `data-governance-classification-redaction-weak-lab-v1` ↔ `ai-security-06` (`projects/lab-targets/data-governance-classification-redaction-weak-lab-v1/`); relatório `docs/CY6_112_EXECUTION_REPORT.md`.
- **CY6-111:** lab target `secure-coding-ai-guardrails-weak-lab-v1` ↔ `ai-security-05` (`projects/lab-targets/secure-coding-ai-guardrails-weak-lab-v1/`); relatório `docs/CY6_111_EXECUTION_REPORT.md`.
- **CY6-110:** lab target `threat-modeling-ai-assisted-weak-lab-v1` ↔ `ai-security-04` (`projects/lab-targets/threat-modeling-ai-assisted-weak-lab-v1/`); relatório `docs/CY6_110_EXECUTION_REPORT.md`.
- **CY6-109:** lab target `ai-policy-uso-sdlc-weak-lab-v1` ↔ `ai-security-03` (`projects/lab-targets/ai-policy-uso-sdlc-weak-lab-v1/`); relatório `docs/CY6_109_EXECUTION_REPORT.md`.
- **CY6-108:** lab target `ai-code-review-triage-explicavel-weak-lab-v1` ↔ `ai-security-02` (`projects/lab-targets/ai-code-review-triage-explicavel-weak-lab-v1/`); relatório `docs/CY6_108_EXECUTION_REPORT.md`.
- **CY6-107:** lab target `prompt-hygiene-leakage-secrets-weak-lab-v1` ↔ `ai-security-01` (`projects/lab-targets/prompt-hygiene-leakage-secrets-weak-lab-v1/`); relatório `docs/CY6_107_EXECUTION_REPORT.md`.
- **CY6-106:** lab target `incident-response-dependency-compromise-weak-lab-v1` ↔ `supply-chain-12` (`projects/lab-targets/incident-response-dependency-compromise-weak-lab-v1/`); relatório `docs/CY6_106_EXECUTION_REPORT.md`.
- **CY6-105:** lab target `third-party-code-review-baseline-weak-lab-v1` ↔ `supply-chain-11` (`projects/lab-targets/third-party-code-review-baseline-weak-lab-v1/`); relatório `docs/CY6_105_EXECUTION_REPORT.md`.
- **CY6-104:** lab target `package-scripts-risk-mitigation-weak-lab-v1` ↔ `supply-chain-10` (`projects/lab-targets/package-scripts-risk-mitigation-weak-lab-v1/`); relatório `docs/CY6_104_EXECUTION_REPORT.md`.
- **CY6-103:** lab target `license-policy-allow-deny-weak-lab-v1` ↔ `supply-chain-09` (`projects/lab-targets/license-policy-allow-deny-weak-lab-v1/`); relatório `docs/CY6_103_EXECUTION_REPORT.md`.
- **CY6-102:** lab target `integrity-signature-verification-weak-lab-v1` ↔ `supply-chain-08` (`projects/lab-targets/integrity-signature-verification-weak-lab-v1/`); relatório `docs/CY6_102_EXECUTION_REPORT.md`.
- **CY6-101:** lab target `private-registry-config-weak-lab-v1` ↔ `supply-chain-07` (`projects/lab-targets/private-registry-config-weak-lab-v1/`); relatório `docs/CY6_101_EXECUTION_REPORT.md`.
- **CY6-100:** lab target `dependency-review-policy-pack-weak-lab-v1` ↔ `supply-chain-06` (`projects/lab-targets/dependency-review-policy-pack-weak-lab-v1/`); relatório `docs/CY6_100_EXECUTION_REPORT.md`.
- **CY6-099:** lab target `dependency-confusion-mitigation-weak-lab-v1` ↔ `supply-chain-05` (`projects/lab-targets/dependency-confusion-mitigation-weak-lab-v1/`); relatório `docs/CY6_099_EXECUTION_REPORT.md`.
- **CY6-098:** lab target `provenance-build-attestation-weak-lab-v1` ↔ `supply-chain-04` (`projects/lab-targets/provenance-build-attestation-weak-lab-v1/`); relatório `docs/CY6_098_EXECUTION_REPORT.md`.
- **CY6-097:** lab target `sbom-generation-baseline-weak-lab-v1` ↔ `supply-chain-03` (`projects/lab-targets/sbom-generation-baseline-weak-lab-v1/`); relatório `docs/CY6_097_EXECUTION_REPORT.md`.
- **CY6-096:** lab target `typosquatting-detection-prevention-weak-lab-v1` ↔ `supply-chain-02` (`projects/lab-targets/typosquatting-detection-prevention-weak-lab-v1/`); relatório `docs/CY6_096_EXECUTION_REPORT.md`.
- **CY6-095:** lab target `lockfile-hygiene-updates-weak-lab-v1` ↔ `supply-chain-01` (`projects/lab-targets/lockfile-hygiene-updates-weak-lab-v1/`); relatório `docs/CY6_095_EXECUTION_REPORT.md`.
- **CY6-094:** lab target `cluster-baseline-cis-inspired-weak-lab-v1` ↔ `k8s-container-12` (`projects/lab-targets/cluster-baseline-cis-inspired-weak-lab-v1/`); relatório `docs/CY6_094_EXECUTION_REPORT.md`.
- **CY6-093:** lab target `egress-control-ssrf-mitigation-weak-lab-v1` ↔ `k8s-container-11` (`projects/lab-targets/egress-control-ssrf-mitigation-weak-lab-v1/`); relatório `docs/CY6_093_EXECUTION_REPORT.md`.
- **CY6-092:** lab target `serviceaccounts-automount-tokens-weak-lab-v1` ↔ `k8s-container-10` (`projects/lab-targets/serviceaccounts-automount-tokens-weak-lab-v1/`); relatório `docs/CY6_092_EXECUTION_REPORT.md`.
- **CY6-091:** lab target `container-scanning-gate-weak-lab-v1` ↔ `k8s-container-09` (`projects/lab-targets/container-scanning-gate-weak-lab-v1/`); relatório `docs/CY6_091_EXECUTION_REPORT.md`.
- **CY6-090:** lab target `runtime-readonly-rootfs-weak-lab-v1` ↔ `k8s-container-08` (`projects/lab-targets/runtime-readonly-rootfs-weak-lab-v1/`); relatório `docs/CY6_090_EXECUTION_REPORT.md`.
- **CY6-089:** lab target `k8s-secrets-env-var-weak-lab-v1` ↔ `k8s-container-07` (`projects/lab-targets/k8s-secrets-env-var-weak-lab-v1/`); relatório `docs/CY6_089_EXECUTION_REPORT.md`.
- **CY6-088:** lab target `admission-controls-policies-weak-lab-v1` ↔ `k8s-container-06` (`projects/lab-targets/admission-controls-policies-weak-lab-v1/`); relatório `docs/CY6_088_EXECUTION_REPORT.md`.
- **CY6-087:** lab target `pod-security-privileged-hostpath-weak-lab-v1` ↔ `k8s-container-05` (`projects/lab-targets/pod-security-privileged-hostpath-weak-lab-v1/`); relatório `docs/CY6_087_EXECUTION_REPORT.md`.
- **CY6-086:** lab target `networkpolicy-baseline-weak-lab-v1` ↔ `k8s-container-04` (`projects/lab-targets/networkpolicy-baseline-weak-lab-v1/`); relatório `docs/CY6_086_EXECUTION_REPORT.md`.
- **CY6-085:** lab target `k8s-rbac-least-privilege-weak-lab-v1` ↔ `k8s-container-03` (`projects/lab-targets/k8s-rbac-least-privilege-weak-lab-v1/`); relatório `docs/CY6_085_EXECUTION_REPORT.md`.
- **CY6-084:** lab target `image-pinning-tags-vs-digests-weak-lab-v1` ↔ `k8s-container-02` (`projects/lab-targets/image-pinning-tags-vs-digests-weak-lab-v1/`); relatório `docs/CY6_084_EXECUTION_REPORT.md`.
- **CY6-083:** lab target `k8s-security-context-baseline-weak-lab-v1` ↔ `k8s-container-01` (`projects/lab-targets/k8s-security-context-baseline-weak-lab-v1/`); relatório `docs/CY6_083_EXECUTION_REPORT.md`.
- **CY6-082:** lab target `detection-as-code-workflow-weak-lab-v1` ↔ `observability-12` (`projects/lab-targets/detection-as-code-workflow-weak-lab-v1/`); relatório `docs/CY6_082_EXECUTION_REPORT.md`.
- **CY6-081:** lab target `authz-failures-logging-weak-lab-v1` ↔ `observability-11` (`projects/lab-targets/authz-failures-logging-weak-lab-v1/`); relatório `docs/CY6_081_EXECUTION_REPORT.md`.
- **CY6-080:** lab target `incident-timeline-audit-correlation-weak-lab-v1` ↔ `observability-10` (`projects/lab-targets/incident-timeline-audit-correlation-weak-lab-v1/`); relatório `docs/CY6_080_EXECUTION_REPORT.md`.
- **CY6-079:** lab target `detection-ssrf-egress-anomalies-weak-lab-v1` ↔ `observability-09` (`projects/lab-targets/detection-ssrf-egress-anomalies-weak-lab-v1/`); relatório `docs/CY6_079_EXECUTION_REPORT.md`.
- **CY6-078:** lab target `threat-modeling-logging-requirements-weak-lab-v1` ↔ `observability-08` (`projects/lab-targets/threat-modeling-logging-requirements-weak-lab-v1/`); relatório `docs/CY6_078_EXECUTION_REPORT.md`.
- **CY6-077:** lab target `sensitive-actions-no-alerting-lab-v1` ↔ `observability-07` (`projects/lab-targets/sensitive-actions-no-alerting-lab-v1/`); relatório `docs/CY6_077_EXECUTION_REPORT.md`.
- **CY6-076:** lab target `tamper-evident-logs-baseline-weak-lab-v1` ↔ `observability-06` (`projects/lab-targets/tamper-evident-logs-baseline-weak-lab-v1/`); relatório `docs/CY6_076_EXECUTION_REPORT.md`.
- **CY6-075:** lab target `structured-logging-no-correlation-ids-lab-v1` ↔ `observability-05` (`projects/lab-targets/structured-logging-no-correlation-ids-lab-v1/`); relatório `docs/CY6_075_EXECUTION_REPORT.md`.
- **CY6-074:** lab target `alert-fatigue-no-tuning-lab-v1` ↔ `observability-04` (`projects/lab-targets/alert-fatigue-no-tuning-lab-v1/`); relatório `docs/CY6_074_EXECUTION_REPORT.md`.
- **CY6-073:** lab target `detection-rule-brute-force-missing-lab-v1` ↔ `observability-03` (`projects/lab-targets/detection-rule-brute-force-missing-lab-v1/`); relatório `docs/CY6_073_EXECUTION_REPORT.md`.
- **CY6-072:** lab target `audit-logging-critical-events-weak-lab-v1` ↔ `observability-02` (`projects/lab-targets/audit-logging-critical-events-weak-lab-v1/`); relatório `docs/CY6_072_EXECUTION_REPORT.md`.
- **CY6-071:** lab target `log-redaction-secrets-pii-weak-lab-v1` ↔ `observability-01` (`projects/lab-targets/log-redaction-secrets-pii-weak-lab-v1/`); relatório `docs/CY6_071_EXECUTION_REPORT.md`.
- **CY6-070:** lab target `breakglass-no-expiry-weak-lab-v1` ↔ `iac-security-12` (`projects/lab-targets/breakglass-no-expiry-weak-lab-v1/`); relatório `docs/CY6_070_EXECUTION_REPORT.md`.
- **CY6-069:** lab target `secrets-manager-no-rotation-weak-lab-v1` ↔ `iac-security-11` (`projects/lab-targets/secrets-manager-no-rotation-weak-lab-v1/`); relatório `docs/CY6_069_EXECUTION_REPORT.md`.
- **CY6-068:** lab target `tls-min-version-ciphers-weak-lab-v1` ↔ `iac-security-10` (`projects/lab-targets/tls-min-version-ciphers-weak-lab-v1/`); relatório `docs/CY6_068_EXECUTION_REPORT.md`.
- **CY6-067:** lab target `iac-policy-pack-noop-weak-lab-v1` ↔ `iac-security-09` (`projects/lab-targets/iac-policy-pack-noop-weak-lab-v1/`); relatório `docs/CY6_067_EXECUTION_REPORT.md`.
- **CY6-066:** lab target `terraform-state-secrets-plaintext-weak-lab-v1` ↔ `iac-security-08` (`projects/lab-targets/terraform-state-secrets-plaintext-weak-lab-v1/`); relatório `docs/CY6_066_EXECUTION_REPORT.md`.
- **CY6-065:** lab target `private-networking-missing-baseline-weak-lab-v1` ↔ `iac-security-07` (`projects/lab-targets/private-networking-missing-baseline-weak-lab-v1/`); relatório `docs/CY6_065_EXECUTION_REPORT.md`.
- **CY6-064:** lab target `cloud-audit-logging-disabled-weak-lab-v1` ↔ `iac-security-06` (`projects/lab-targets/cloud-audit-logging-disabled-weak-lab-v1/`); relatório `docs/CY6_064_EXECUTION_REPORT.md`.
- **CY6-063:** lab target `iac-drift-undetected-weak-lab-v1` ↔ `iac-security-05` (`projects/lab-targets/iac-drift-undetected-weak-lab-v1/`); relatório `docs/CY6_063_EXECUTION_REPORT.md`.
- **CY6-062:** lab target `iam-wildcard-actions-weak-lab-v1` ↔ `iac-security-04` (`projects/lab-targets/iam-wildcard-actions-weak-lab-v1/`); relatório `docs/CY6_062_EXECUTION_REPORT.md`.
- **CY6-061:** lab target `encryption-at-rest-disabled-weak-lab-v1` ↔ `iac-security-03` (`projects/lab-targets/encryption-at-rest-disabled-weak-lab-v1/`); relatório `docs/CY6_061_EXECUTION_REPORT.md`.
- **CY6-060:** lab target `terraform-open-ingress-weak-lab-v1` ↔ `iac-security-02` (`projects/lab-targets/terraform-open-ingress-weak-lab-v1/`); relatório `docs/CY6_060_EXECUTION_REPORT.md`.
- **CY6-059:** lab target `s3-bucket-public-access-weak-lab-v1` ↔ `iac-security-01` (`projects/lab-targets/s3-bucket-public-access-weak-lab-v1/`); relatório `docs/CY6_059_EXECUTION_REPORT.md`.
- **CY6-058:** lab target `release-no-provenance-attest-lab-v1` ↔ `cicd-security-12` (`projects/lab-targets/release-no-provenance-attest-lab-v1/`); relatório `docs/CY6_058_EXECUTION_REPORT.md`.
- **CY6-057:** lab target `policies-as-code-gate-noop-lab-v1` ↔ `cicd-security-11` (`projects/lab-targets/policies-as-code-gate-noop-lab-v1/`); relatório `docs/CY6_057_EXECUTION_REPORT.md`.
- **CY6-056:** lab target `dast-nonlocal-target-lab-v1` ↔ `cicd-security-10` (`projects/lab-targets/dast-nonlocal-target-lab-v1/`); relatório `docs/CY6_056_EXECUTION_REPORT.md`.
- **CY6-055:** lab target `build-repro-nonpinned-base-lab-v1` ↔ `cicd-security-09` (`projects/lab-targets/build-repro-nonpinned-base-lab-v1/`); relatório `docs/CY6_055_EXECUTION_REPORT.md`.
- **CY6-054:** lab target `oidc-workflow-static-secret-lab-v1` ↔ `cicd-security-08` (`projects/lab-targets/oidc-workflow-static-secret-lab-v1/`); relatório `docs/CY6_054_EXECUTION_REPORT.md`.
- **CY6-053:** lab target `branch-protection-weak-defaults-lab-v1` ↔ `cicd-security-07` (`projects/lab-targets/branch-protection-weak-defaults-lab-v1/`); relatório `docs/CY6_053_EXECUTION_REPORT.md`.
- **CY6-052:** lab target `sast-gate-no-high-block-lab-v1` ↔ `cicd-security-06` (`projects/lab-targets/sast-gate-no-high-block-lab-v1/`); relatório `docs/CY6_052_EXECUTION_REPORT.md`.
- **CY6-051:** lab target `ci-runner-weak-isolation-lab-v1` ↔ `cicd-security-05` (`projects/lab-targets/ci-runner-weak-isolation-lab-v1/`); relatório `docs/CY6_051_EXECUTION_REPORT.md`.
- **CY6-050:** lab target `artifact-checksum-not-verified-lab-v1` ↔ `cicd-security-04` (`projects/lab-targets/artifact-checksum-not-verified-lab-v1/`); relatório `docs/CY6_050_EXECUTION_REPORT.md`.
- **CY6-049:** lab target `dependency-scan-gate-always-pass-lab-v1` ↔ `cicd-security-03` (`projects/lab-targets/dependency-scan-gate-always-pass-lab-v1/`); relatório `docs/CY6_049_EXECUTION_REPORT.md`.
- **CY6-048:** lab target `ci-workflow-secret-echo-lab-v1` ↔ `cicd-security-02` (`projects/lab-targets/ci-workflow-secret-echo-lab-v1/`); relatório `docs/CY6_048_EXECUTION_REPORT.md`.
- **CY6-047:** lab target `workflow-token-overprivileged-lab-v1` ↔ `cicd-security-01` (`projects/lab-targets/workflow-token-overprivileged-lab-v1/`); relatório `docs/CY6_047_EXECUTION_REPORT.md`.
- **CY6-046:** lab target `abuse-case-pack-happy-only-lab-v1` ↔ `business-logic-12` (`projects/lab-targets/abuse-case-pack-happy-only-lab-v1/`); relatório `docs/CY6_046_EXECUTION_REPORT.md`.
- **CY6-045:** lab target `admin-privileged-no-dual-approve-lab-v1` ↔ `business-logic-11` (`projects/lab-targets/admin-privileged-no-dual-approve-lab-v1/`); relatório `docs/CY6_045_EXECUTION_REPORT.md`.
- **CY6-044:** lab target `order-total-invariant-bypass-lab-v1` ↔ `business-logic-10` (`projects/lab-targets/order-total-invariant-bypass-lab-v1/`); relatório `docs/CY6_044_EXECUTION_REPORT.md`.
- **CY6-043:** lab target `entitlement-declared-tier-trust-lab-v1` ↔ `business-logic-09` (`projects/lab-targets/entitlement-declared-tier-trust-lab-v1/`); relatório `docs/CY6_043_EXECUTION_REPORT.md`.
- **CY6-042:** lab target `inventory-oversell-check-then-act-lab-v1` ↔ `business-logic-08` (`projects/lab-targets/inventory-oversell-check-then-act-lab-v1/`); relatório `docs/CY6_042_EXECUTION_REPORT.md`.
- **CY6-041:** lab target `refund-double-apply-lab-v1` ↔ `business-logic-07` (`projects/lab-targets/refund-double-apply-lab-v1/`); relatório `docs/CY6_041_EXECUTION_REPORT.md`.
- **CY6-040:** lab target `fraud-signals-unstructured-log-lab-v1` ↔ `business-logic-06` (`projects/lab-targets/fraud-signals-unstructured-log-lab-v1/`); relatório `docs/CY6_040_EXECUTION_REPORT.md`.
- **CY6-039:** lab target `client-declared-price-lab-v1` ↔ `business-logic-05` (`projects/lab-targets/client-declared-price-lab-v1/`); relatório `docs/CY6_039_EXECUTION_REPORT.md`.
- **CY6-038:** lab target `per-user-quota-burst-lab-v1` ↔ `business-logic-04` (`projects/lab-targets/per-user-quota-burst-lab-v1/`); relatório `docs/CY6_038_EXECUTION_REPORT.md`.
- **CY6-037:** lab target `workflow-step-skip-lab-v1` ↔ `business-logic-03` (`projects/lab-targets/workflow-step-skip-lab-v1/`); relatório `docs/CY6_037_EXECUTION_REPORT.md`.
- **CY6-036:** lab target `coupon-stacking-lab-v1` ↔ `business-logic-02` (`projects/lab-targets/coupon-stacking-lab-v1/`); relatório `docs/CY6_036_EXECUTION_REPORT.md`.
- **CY6-035:** lab target `debit-check-then-act-race-lab-v1` ↔ `business-logic-01` (`projects/lab-targets/debit-check-then-act-race-lab-v1/`); relatório `docs/CY6_035_EXECUTION_REPORT.md`.
- **CY6-034:** lab target `sso-role-claim-default-admin-lab-v1` ↔ `identity-session-12` (`projects/lab-targets/sso-role-claim-default-admin-lab-v1/`); relatório `docs/CY6_034_EXECUTION_REPORT.md`.
- **CY6-033:** lab target `session-revoke-without-ownership-lab-v1` ↔ `identity-session-11` (`projects/lab-targets/session-revoke-without-ownership-lab-v1/`); relatório `docs/CY6_033_EXECUTION_REPORT.md`.
- **CY6-032:** lab target `auth-audit-leaks-pii-lab-v1` ↔ `identity-session-10` (`projects/lab-targets/auth-audit-leaks-pii-lab-v1/`); relatório `docs/CY6_032_EXECUTION_REPORT.md`.
- **CY6-031:** lab target `jwt-localstorage-store-lab-v1` ↔ `identity-session-09` (`projects/lab-targets/jwt-localstorage-store-lab-v1/`); relatório `docs/CY6_031_EXECUTION_REPORT.md`.
- **CY6-030:** lab target `oauth-redirect-prefix-only-lab-v1` ↔ `identity-session-08` (`projects/lab-targets/oauth-redirect-prefix-only-lab-v1/`); relatório `docs/CY6_030_EXECUTION_REPORT.md`.
- **CY6-029:** lab target `password-policy-login-unthrottled-lab-v1` ↔ `identity-session-07` (`projects/lab-targets/password-policy-login-unthrottled-lab-v1/`); relatório `docs/CY6_029_EXECUTION_REPORT.md`.
- **CY6-028:** lab target `mfa-enrollment-gap-lab-v1` ↔ `identity-session-06` (`projects/lab-targets/mfa-enrollment-gap-lab-v1/`); relatório `docs/CY6_028_EXECUTION_REPORT.md`.
- **CY6-027:** lab target `csrf-synchronizer-omitted-lab-v1` ↔ `identity-session-05` (`projects/lab-targets/csrf-synchronizer-omitted-lab-v1/`); relatório `docs/CY6_027_EXECUTION_REPORT.md`.
- **CY6-026:** lab target `logout-no-server-revoke-lab-v1` ↔ `identity-session-04` (`projects/lab-targets/logout-no-server-revoke-lab-v1/`); relatório `docs/CY6_026_EXECUTION_REPORT.md`.
- **CY6-025:** lab target `jwt-payload-trust-lab-v1` ↔ `identity-session-03` (`projects/lab-targets/jwt-payload-trust-lab-v1/`); relatório `docs/CY6_025_EXECUTION_REPORT.md`.
- **CY6-024:** lab target `gateway-policy-bypass-lab-v1` ↔ `api-security-12` (`projects/lab-targets/gateway-policy-bypass-lab-v1/`); relatório `docs/CY6_024_EXECUTION_REPORT.md`.
- **CY6-023:** lab target `sensitive-api-cache-public-lab-v1` ↔ `api-security-11` (`projects/lab-targets/sensitive-api-cache-public-lab-v1/`); relatório `docs/CY6_023_EXECUTION_REPORT.md`.
- **CY6-022:** lab target `request-log-no-redaction-lab-v1` ↔ `api-security-10` (`projects/lab-targets/request-log-no-redaction-lab-v1/`); relatório `docs/CY6_022_EXECUTION_REPORT.md`.
- **CY6-021:** lab target `openapi-drift-ignored-lab-v1` ↔ `api-security-09` (`projects/lab-targets/openapi-drift-ignored-lab-v1/`); relatório `docs/CY6_021_EXECUTION_REPORT.md`.
- **CY6-020:** lab target `cors-origin-echo-lab-v1` ↔ `api-security-08` (`projects/lab-targets/cors-origin-echo-lab-v1/`); relatório `docs/CY6_020_EXECUTION_REPORT.md`.
- **CY6-019:** lab target `idempotency-key-ignored-lab-v1` ↔ `api-security-07` (`projects/lab-targets/idempotency-key-ignored-lab-v1/`); relatório `docs/CY6_019_EXECUTION_REPORT.md`.
- **CY6-018:** lab target `api-raw-entity-response-lab-v1` ↔ `api-security-06` (`projects/lab-targets/api-raw-entity-response-lab-v1/`); relatório `docs/CY6_018_EXECUTION_REPORT.md`.
- **CY6-017:** lab target `unsafe-nosql-filter-lab-v1` ↔ `api-security-05` (`projects/lab-targets/unsafe-nosql-filter-lab-v1/`); relatório `docs/CY6_017_EXECUTION_REPORT.md`.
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
- `README.md`, `projects/lab-targets/README.md`: **sessenta e nove** desafios com lab target após CY6-067.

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
