# inventory-oversell-check-then-act-lab-v1

Exemplo de **inventory abuse** por condição de corrida: `tryReserveUnitsUnsafe` faz **check-then-act** não atómico — risco de **oversell** quando não há **prevention** com transacção ou lock no armazém de stock.

## Uso

- Apoio ao desafio [`business-logic-08`](../../challenges/business-logic-08/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakInventory.js` — padrão intencionalmente fraco para discussão em laboratório.
