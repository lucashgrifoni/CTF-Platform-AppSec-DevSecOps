# sensitive-api-cache-public-lab-v1

Exemplo mínimo de **cache inseguro em API**: o valor de `Cache-Control` é **sempre** permissivo (`public` + `max-age` longo), **sem** variantes `no-store` / privado para dados sensíveis.

## Uso

- Apoio ao desafio [`api-security-11`](../../challenges/api-security-11/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/weakCacheControl.js` — padrão intencionalmente fraco para discussão em laboratório.
