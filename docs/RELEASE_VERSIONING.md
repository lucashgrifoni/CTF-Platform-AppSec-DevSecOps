# Versionamento e releases (fonte)

**Estado:** política para distribuição **do repositório como código-fonte** (lab-only).

## Versão semântica do monorepo

- O campo `version` em `package.json` segue [semver](https://semver.org/) para o **conjunto** do monorepo.
- **`"private": true`** no `package.json` indica que **este pacote não é publicado no npm** como produto; consumidores clonam o repositório ou usam um arquivo de release de código-fonte.
- **Tag Git** recomendada para marcos auditáveis: alinhadas a `CHANGELOG.md`. **Planeamento activo (2026-03-30):** próximo marco coordenado **v3.0.0** — [`V3_RELEASE_PREPARATION_STATE.md`](./V3_RELEASE_PREPARATION_STATE.md) (o campo `version` em `package.json` só deve passar a **3.0.0** na fatia de release de v3, **não** durante mera documentação local).

## Marcos (referência)

- **3.0.0** (planeado): higiene **H1** (Express / `path-to-regexp`), **H2** (Vitest — [`H2_EXECUTION_REPORT.md`](./H2_EXECUTION_REPORT.md)), **CY6-004**, notas/checklist de release **v3** + smoke — ver [`V3_SCOPE.md`](./V3_SCOPE.md), [`V3_SUCCESS_CRITERIA.md`](./V3_SUCCESS_CRITERIA.md), [`V3_EXECUTION_ORDER.md`](./V3_EXECUTION_ORDER.md).
- **2.0.0** (2026-03-30): reconciliação pós-v1.0.0 de docs de release/métricas/dívida técnica; CY6-002 (`mass-assignment-lab-v1`); handoff CY6-003; limites roadmap/V6 — ver `CHANGELOG.md`, `docs/GENERAL_PROJECT_RAY_X_ACTION_REPORT.md`, `docs/POST_V1_RELEASE_DOC_RECONCILIATION.md`.
- **1.0.0** (2026-03-30): higienização de documentação; versão de linha de produto lab-only — ver `CHANGELOG.md` e `docs/DOCUMENTATION_HYGIENE_v1.0.md`.
- **0.2.0** (2026-03-30): documentação front-facing alinhada ao catálogo; `LICENSE`; artefactos de launch readiness.
- **0.1.0** (2026-03-25): fundação inicial documentada no changelog histórico.

## O que não está incluído

- Publicação npm pública do monorepo (permanece `private`).
- Garantias de compatibilidade de API entre versões além da disciplina de contratos e `ci:check` descrita na documentação de contribuição.

## Políticas e planeamento (v3)

- **Estado de preparação v3:** [`V3_RELEASE_PREPARATION_STATE.md`](./V3_RELEASE_PREPARATION_STATE.md) · [`V3_TRANSITION_REPORT.md`](./V3_TRANSITION_REPORT.md).  
- **Ordem H1 → CY6-004 → tag v3:** [`V3_EXECUTION_ORDER.md`](./V3_EXECUTION_ORDER.md).  
- **Smoke manual / gates de release:** [`RELEASE_SMOKE_POLICY.md`](./RELEASE_SMOKE_POLICY.md) (aplica-se a **v3.0.0** como **MAJOR**).  
- **Dependabot / `npm audit`:** evidência em [`DEPENDABOT_TRIAGE_v2_0_0.md`](./DEPENDABOT_TRIAGE_v2_0_0.md); **H1** (feito 2026-03-30): [`H1_EXECUTION_REPORT.md`](./H1_EXECUTION_REPORT.md) · plano original [`H1_PREPARATION_PLAN.md`](./H1_PREPARATION_PLAN.md).  
- **Checklist/notas v2.0.0:** [`RELEASE_PUBLICATION_CHECKLIST_v2_0_0.md`](./RELEASE_PUBLICATION_CHECKLIST_v2_0_0.md), [`FINAL_PUBLIC_RELEASE_NOTES_v2_0_0.md`](./FINAL_PUBLIC_RELEASE_NOTES_v2_0_0.md) — **referência** se se publicar retroactivamente **v2.0.0**; **v3** exigirá artefactos novos.  
- **Disciplina de ciclo:** [`NEXT_CYCLE_DISCIPLINE.md`](./NEXT_CYCLE_DISCIPLINE.md).
