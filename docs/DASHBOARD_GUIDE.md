# Dashboard

## Estado actual

A UI local (`ui/localhost-ui`) expõe dashboards derivados do estado local e catálogo, sem “analytics” inventada.

## Modelo desejado (normalizado)

O dashboard deve consumir sempre um **read-model** derivado de:

- `progress.json` (última validação, tentativas, passo de workshop)
- `submissions/*.json` (evidence bundles) para score acumulado e completados
- Metadados do catálogo (`projects/catalog/…`)

**Sem** duplicar regras de validação ou scoring no front-end.

## Implementado (v1 útil)

- Overall progress
- Por projeto / severidade / dificuldade / technical tag
- Score acumulado (best per challenge a partir de submissões locais)
- Validation success rate (a partir de `progress.lastValidation`)
- Cobertura de completados (IDs + contagem)
- Visão de coorte (workshop) a partir de todos os perfis locais

## CLI e UI

- CLI: `ctf dashboard build` e `ctf dashboard cohort`
- UI: aba **Progress Dashboard** (inclui tabela de coorte quando há perfis)

## Roadmap (sem promessas falsas)

Agregações por tags, severidade, e histórico temporal estão em [ROADMAP.md](./ROADMAP.md); não estão reclamadas como completas até implementadas e testadas.
