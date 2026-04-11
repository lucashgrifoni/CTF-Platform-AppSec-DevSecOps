# logout-no-server-revoke-lab-v1

Exemplo de **logout incompleto**: o fluxo simula apenas **limpeza do lado do cliente** (cookies de sessão / access token visível). O **refresh token** continua registado como emitido no armazenamento do servidor — **sem** revogação — o que permite **sessões zumbi** se o refresh tiver sido exfiltrado.

## Uso

- Apoio ao desafio [`identity-session-04`](../../challenges/identity-session-04/).
- A solução esperada articula-se no `starter/` desse desafio.

## Ficheiros

- `src/weakLogout.js` — padrão intencionalmente fraco para discussão em laboratório.
