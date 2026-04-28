# Versionamento e releases (fonte)

**Estado:** política para distribuição **do repositório como código-fonte** (lab-only).

## Versão semântica do monorepo

- O campo `version` em `package.json` segue [semver](https://semver.org/) para o **conjunto** do monorepo.
- **`"private": true`** no `package.json` indica que **este pacote não é publicado no npm** como produto; consumidores clonam o repositório ou usam um arquivo de release de código-fonte.
- **Tag Git** obrigatória para marcos auditáveis e alinhada com `CHANGELOG.md`. A bump de `version` em `package.json` acompanha a tag (não é feita apenas para alterações de documentação).

## Marcos (referência)

- **3.1.1** (2026-04-28): patch de estabilização — security CI CTF-aware restaurado (Semgrep/CodeQL/Trivy/Snyk/Gitleaks com excludes para fixtures intencionais), `npm audit` limpo (postcss 8.5.12), CI estrito com `ci:full` e job dedicado a `gitpage/`, code-splitting do hero 3D, docs e links sanitizados — ver `CHANGELOG.md`.
- **3.1.0** (2026-04-23): OSS scaffolding, CLI UX (chalk, boundaries, leaderboard filter), README badges, CI hardening (Snyk opcional), melhorias M08/M09/M14/M17/M19/M21 — ver `CHANGELOG.md`.
- **3.0.2** → **3.0.1** → **3.0.0**: higiene (`path-to-regexp`, Vitest), CY6-004, 120 desafios publicados, lab-targets 100% ligados, policy packs executáveis, workshop sequencial por projecto — ver `CHANGELOG.md`.
- **2.0.0**, **1.0.0**, **0.2.0**, **0.1.0**: marcos históricos registados em `CHANGELOG.md`.

## O que não está incluído

- Publicação npm pública do monorepo (permanece `private`).
- Garantias de compatibilidade de API entre versões além da disciplina de contratos e `ci:check` descrita na documentação de contribuição.

## Gates e políticas activas

- **Checklist de release:** [`RELEASE_READINESS_CHECKLIST.md`](./RELEASE_READINESS_CHECKLIST.md) — gates automáticos (`ci:check`, `ci:full`, gitpage tests/build), conteúdo de catálogo, documentação, segurança/higiene e Git.
- **Smoke manual da UI localhost:** [`RELEASE_SMOKE_POLICY.md`](./RELEASE_SMOKE_POLICY.md) — regra **MAJOR/MINOR/PATCH** para quando smoke manual é obrigatório, requerido com waiver, ou recomendado.
- **Supervisão de dependências:** `npm audit` (raiz e `gitpage/`) como gate informativo; GitHub Dependabot + workflow `security-ci-cd.yml` para avisos e varredura SAST/SCA/secrets.

## Próximos marcos

Os próximos marcos são descritos em [`ROADMAP.md`](./ROADMAP.md) como backlog pós v3.1.1. Cada marco que envolva mudança de comportamento, API pública ou contrato de dados deve ser tagueado com bump adequado em `package.json` e entrada correspondente em `CHANGELOG.md`.
