# refund-double-apply-lab-v1

Exemplo de **refund abuse**: `applyRefundUnsafe` soma créditos por `orderId` **sem** impedir repetição, **sem** **regras** de elegibilidade e **sem** evento de **auditoria** estruturado — o mesmo pedido pode ser reprocessado várias vezes.

## Uso

- Apoio ao desafio [`business-logic-07`](../../challenges/business-logic-07/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakRefund.js` — padrão intencionalmente fraco para discussão em laboratório.
