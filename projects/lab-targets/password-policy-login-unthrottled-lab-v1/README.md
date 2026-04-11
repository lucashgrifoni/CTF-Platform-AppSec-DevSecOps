# password-policy-login-unthrottled-lab-v1

Dois hábitos **intencionalmente fracos** alinhados ao desafio:

1. **Password policy** reduzida a **comprimento mínimo** (sem complexidade, histórico ou checagens de vazamento).
2. **Sem rate limits** na superfície de login: falhas repetidas **não** activam atraso nem bloqueio.

## Uso

- Apoio ao desafio [`identity-session-07`](../../challenges/identity-session-07/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakPasswordAndLogin.js` — funções puras para discussão em laboratório.
