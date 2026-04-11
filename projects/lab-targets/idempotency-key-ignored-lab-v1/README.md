# idempotency-key-ignored-lab-v1

Exemplo mínimo de **falta de idempotência**: cada pedido mutável é tratado como **único**, mesmo quando o cliente reenvia o mesmo **Idempotency-Key** (rede instável, duplo clique, retries automáticos).

Este módulo **não** mantém cache de chaves processadas; apenas modela a decisão fraca para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`api-security-07`](../../challenges/api-security-07/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/weakIdempotency.js` — padrão intencionalmente fraco para discussão em laboratório.
