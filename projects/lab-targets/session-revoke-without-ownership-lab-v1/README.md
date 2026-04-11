# session-revoke-without-ownership-lab-v1

Exemplo de **gestão de sessão insegura**: a operação de **revogar** aceita um identificador de sessão alvo **sem** validar que a sessão do pedido (`caller`) é dona dessa sessão ou que o actor tem papel administrativo explícito. Combinado com **enumeração ou fuga de ids**, permite terminar sessões de terceiros.

## Uso

- Apoio ao desafio [`identity-session-11`](../../challenges/identity-session-11/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakSessionRevoke.js` — padrão intencionalmente fraco para discussão em laboratório.
