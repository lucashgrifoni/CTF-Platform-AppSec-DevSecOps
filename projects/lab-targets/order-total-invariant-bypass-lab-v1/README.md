# order-total-invariant-bypass-lab-v1

Exemplo de **business** com **invariants** de montante violadas: `finalizeOrderUnsafe` cobra `clientReportedTotal` sem **consistency** entre linhas e total — falta de **validation** server-side determinística.

## Uso

- Apoio ao desafio [`business-logic-10`](../../challenges/business-logic-10/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakOrderTotals.js` — padrão intencionalmente fraco para discussão em laboratório.
