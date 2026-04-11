# workflow-step-skip-lab-v1

Exemplo de **bypass de workflow**: `advanceOrderUnsafe` aceita qualquer `requestedStep` que exista no catálogo de etapas **sem** comparar com o estado actual da encomenda no servidor — permite passar de `draft` directamente para `shipped` (ou outras combinações ilegais).

## Uso

- Apoio ao desafio [`business-logic-03`](../../challenges/business-logic-03/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakWorkflow.js` — padrão intencionalmente fraco para discussão em laboratório.
