# mfa-enrollment-gap-lab-v1

Exemplo de **enforcement de MFA incompleto**: utilizadores **sem** segundo factor configurado podem executar operações sensíveis sem prova adicional. O fluxo favorece *onboarding* mas **adelanta** risco até existir **fallback seguro** (bloqueio, grace policy, ou MFA obrigatório).

## Uso

- Apoio ao desafio [`identity-session-06`](../../challenges/identity-session-06/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakMfaGate.js` — padrão intencionalmente fraco para discussão em laboratório.
