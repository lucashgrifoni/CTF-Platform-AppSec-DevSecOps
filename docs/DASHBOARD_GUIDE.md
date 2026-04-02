# Dashboard

## Estado actual

A UI local (`ui/localhost-ui`) expõe dashboards derivados do estado local e catálogo, sem “analytics” inventada.

## Read-model (implementado)

O dashboard consome apenas **modelos derivados** (`DashboardAggregate`, `DashboardCohortView` em `@appsec/contracts`), calculados no core a partir de:

| Fonte | Conteúdo usado |
|-------|------------------|
| Estado local (`APPSEC_CTF_HOME`, tipicamente `~/.appsec-ctf`) | `progress.json` — array de `ProgressState` (`lastValidation` = último `ValidationResult` por desafio; `workshopStep`, `attempts`, …) |
| Mesmo estado | `submissions/` — evidence bundles já validados (para *best score* por desafio e lista de completados) |
| Catálogo | Matriz em cache pós-`bootstrap` (projectos, manifests de desafio) |

**Sem** duplicar regras de validação ou scoring na UI: a CLI e o servidor chamam `buildDashboardAggregateForProfile` / `buildDashboardCohortView` em `platform/core/src/services/dashboardApplication.ts`; a agregação determinística está em `platform/core/src/domain/dashboardBuilders.ts` (`buildDashboardAggregateFromData`, `buildDashboardCohortViewFromData`).

### Métricas expostas (v1)

- Overall progress
- Por projeto / severidade / dificuldade / technical tag
- Score acumulado (melhor por desafio a partir de submissões locais)
- *Validation success rate* (a partir de `progress.lastValidation`)
- Cobertura de completados (IDs + contagem)
- Visão de coorte (workshop) a partir de todos os perfis locais

## CLI e UI

- CLI: `ctf dashboard build` e `ctf dashboard cohort`
- UI: aba **Progress Dashboard** (inclui tabela de coorte quando há perfis)

## Roadmap (evoluções opcionais)

Melhorias adicionais (ex. histórico temporal de validações, novos cortes) podem ser priorizadas em [ROADMAP.md](./ROADMAP.md); o read-model v1 (agregações por projeto, severidade, dificuldade, tag técnica, coorte) está implementado e testado (`dashboardBuilders.test.ts`, E2E publicados).
