# Versionamento e releases (fonte)

**Estado:** política para distribuição **do repositório como código-fonte** (lab-only).

## Versão semântica do monorepo

- O campo `version` em `package.json` segue [semver](https://semver.org/) para o **conjunto** do monorepo.
- **`"private": true`** no `package.json` indica que **este pacote não é publicado no npm** como produto; consumidores clonam o repositório ou usam um arquivo de release de código-fonte.
- **Tag Git** recomendada para marcos auditáveis: `v2.0.0`, `v2.1.0`, etc., alinhadas a entradas datadas em `CHANGELOG.md` (tags anteriores `v1.0.0` permanecem válidas como histórico).

## Marcos (referência)

- **2.0.0** (2026-03-30): reconciliação pós-v1.0.0 de docs de release/métricas/dívida técnica; CY6-002 (`mass-assignment-lab-v1`); handoff CY6-003; limites roadmap/V6 — ver `CHANGELOG.md`, `docs/GENERAL_PROJECT_RAY_X_ACTION_REPORT.md`, `docs/POST_V1_RELEASE_DOC_RECONCILIATION.md`.
- **1.0.0** (2026-03-30): higienização de documentação; versão de linha de produto lab-only — ver `CHANGELOG.md` e `docs/DOCUMENTATION_HYGIENE_v1.0.md`.
- **0.2.0** (2026-03-30): documentação front-facing alinhada ao catálogo; `LICENSE`; artefactos de launch readiness.
- **0.1.0** (2026-03-25): fundação inicial documentada no changelog histórico.

## O que não está incluído

- Publicação npm pública do monorepo (permanece `private`).
- Garantias de compatibilidade de API entre versões além da disciplina de contratos e `ci:check` descrita na documentação de contribuição.
