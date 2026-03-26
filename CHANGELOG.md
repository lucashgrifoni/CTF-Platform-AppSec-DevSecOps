# Changelog

Todas as alterações notáveis ao projeto serão documentadas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/) e o versionamento é semântico quando aplicável ao conjunto do monorepo.

## [Unreleased]

### Added

- Estrutura de monorepo alinhada a áreas de topo: `projects/`, `platform/`, `scoring/`, `shared/`, `cli/`, `ui/`, `tests/`, `examples/`, `local-data/`, `.github/`.
- Documentação de fundação: guias CTF, jogador, instrutor, maintainer, CLI/UI, compatibilidade, matriz mestre de vulnerabilidades (planeamento), modelos de dificuldade/severidade/scoring.
- Templates sob `templates/` para expansão segura (challenge, finding, remediation, validation, hint, policy, test, project).
- Catálogo de desafios em `projects/catalog/` e pacotes em `projects/challenges/`.

### Changed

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

## [0.1.0] — 2026-03-25

### Added

- Fundação inicial: contratos, core, validation-runtime, scoring, leaderboard, CLI, UI localhost, desafio exemplo, testes Vitest.
