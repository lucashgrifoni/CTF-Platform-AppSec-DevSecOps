# per-user-quota-burst-lab-v1

Exemplo de **limits** fracos: `tryConsumeUnitsUnsafe` confia no `clientWindowId` para particionar o contador **per user** — o cliente pode forjar uma nova janela e ignorar **quotas** reais. Não há modelo de **burst** (ex.: token bucket); um único pedido pode pedir muitas unidades de uma vez.

## Uso

- Apoio ao desafio [`business-logic-04`](../../challenges/business-logic-04/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakQuota.js` — padrão intencionalmente fraco para discussão em laboratório.
