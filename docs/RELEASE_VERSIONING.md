# Versionamento e releases (fonte)

**Estado:** política para distribuição **do repositório como código-fonte** (lab-only).

## Versão semântica do monorepo

- O campo `version` em `package.json` segue [semver](https://semver.org/) para o **conjunto** do monorepo.
- **`"private": true`** no `package.json` indica que **este pacote não é publicado no npm** como produto; consumidores clonam o repositório ou usam um arquivo de release de código-fonte.
- **Tag Git** recomendada para marcos auditáveis: `v0.2.0`, `v0.3.0`, etc., alinhadas a entradas datadas em `CHANGELOG.md`.

## Marco actual (pós-remediação de blockers de lançamento)

- **0.2.0** (2026-03-30): documentação front-facing alinhada ao catálogo; `LICENSE`; artefactos de launch readiness — ver `CHANGELOG.md`.
- **0.1.0** (2026-03-25): fundação inicial documentada no changelog histórico.

## O que não está incluído

- Publicação npm pública do monorepo (permanece `private`).
- Garantias de compatibilidade de API entre versões além da disciplina de contratos e `ci:check` descrita na documentação de contribuição.
