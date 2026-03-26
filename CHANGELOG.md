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

## [0.1.0] — 2026-03-25

### Added

- Fundação inicial: contratos, core, validation-runtime, scoring, leaderboard, CLI, UI localhost, desafio exemplo, testes Vitest.
