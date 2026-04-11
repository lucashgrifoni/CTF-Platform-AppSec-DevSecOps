# oauth-redirect-prefix-only-lab-v1

Exemplo de **allowlist fraca** em OAuth: `redirect_uri` é tratado como válido quando **começa com** uma string de configuração (prefixo), **sem** parsing RFC 3986 nem igualdade exacta com entradas registadas. Isso pode aceitar URIs de atacante que partilham o prefixo mas **não** estão na allowlist real.

## Uso

- Apoio ao desafio [`identity-session-08`](../../challenges/identity-session-08/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakRedirectAllowlist.js` — padrão intencionalmente fraco para discussão em laboratório.
