# Maintainability Notes

## Objetivo

Manter o projeto evolutivo sem quebrar o fluxo local-first/lab-only.

## Princípios práticos

- Source of truth único para catálogo: `projects/catalog/master-challenge-matrix.json`.
- Contratos em `shared/contracts` primeiro; implementação depois.
- Evitar duplicação de regras em CLI/UI: centralizar em `platform/core`.
- Falhas de validação devem ser explicáveis e acionáveis.

## Limites arquiteturais úteis

- `platform/core` não deve depender de `ui` ou `cli`.
- `ui` e `cli` apenas orquestram input/output, sem lógica de domínio duplicada.
- Engines (`validation`, `scoring`, `policy`, `lab-tests`) devem permanecer composáveis e testáveis isoladamente.

## Estratégia de mudanças

- Preferir mudanças pequenas, com teste e doc no mesmo PR.
- Ao adicionar challenge:
  - atualizar matrix
  - garantir `challenge.json` consistente
  - adicionar starter + validator + docs mínimas
  - incluir exemplo de evidence bundle quando viável

## Sinais de dívida técnica

- Divergência entre matrix e packages.
- Comandos CLI/UI sem cobertura mínima de teste.
- Docs descrevendo capacidades que não existem no código.
