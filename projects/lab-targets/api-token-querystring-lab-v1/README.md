# api-token-querystring-lab-v1

Exemplo mínimo de **mau manuseamento de token**: o identificador de sessão/API é lido **directamente da query string**, onde aparece em registos de acesso, caches intermediários e cabeçalhos `Referer`.

Este módulo **não** implementa OAuth nem verifica JWT; apenas modela o anti-pattern para discussão em laboratório.

## Uso

- Leitura de apoio ao desafio [`api-security-04`](../../challenges/api-security-04/).
- A correção esperada está no `starter/` desse desafio.

## Ficheiros

- `src/unsafeTokenFromQuery.js` — padrão intencionalmente fraco para discussão em laboratório.
