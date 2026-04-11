# request-log-no-redaction-lab-v1

Exemplo mínimo de **logging inseguro**: o objecto do pedido (incluindo campos de autenticação e corpo) é **serializado integralmente** para fins de observabilidade, **sem** política de redacção.

## Uso

- Apoio ao desafio [`api-security-10`](../../challenges/api-security-10/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/unsafeRequestLog.js` — padrão intencionalmente fraco para discussão em laboratório.
