# ssrf-unsafe-fetch-lab-v1

Exemplo mínimo de **superfície SSRF**: o destino de um pedido HTTP é derivado **directamente** de input do utilizador **sem** allowlist de hosts, **sem** bloqueio de IPs internos/metadata e **sem** validação DNS reforçada.

Este código **não** efectua pedidos de rede; serve apenas para discussão de desenho inseguro.

## Uso

- Leitura de apoio ao desafio [`web-monolith-04`](../../challenges/web-monolith-04/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeFetchTarget.js` — padrão intencionalmente fraco para discussão em laboratório.
