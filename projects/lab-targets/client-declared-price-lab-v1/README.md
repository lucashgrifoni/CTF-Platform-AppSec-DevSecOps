# client-declared-price-lab-v1

Exemplo de **price tampering**: `sumCartTotalUnsafe` confia em `clientDeclaredUnitPriceCents` por linha. Um atacante altera o JSON do pedido e paga menos; só **validação server-side** (preço vindo do catálogo no **server**) fecha o buraco.

## Uso

- Apoio ao desafio [`business-logic-05`](../../challenges/business-logic-05/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakCheckout.js` — padrão intencionalmente fraco para discussão em laboratório.
