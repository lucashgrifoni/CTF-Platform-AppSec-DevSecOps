# auth-audit-leaks-pii-lab-v1

Exemplo de **audit trail perigoso**: cada entrada inclui **identificadores directos** e, em falhas de login, a **tentativa de password** em claro. Isto viola minimização de PII, agrava **vazamento por logs** e gera **ruído operacional** (falsos positivos em SIEM se mal correlacionado).

## Uso

- Apoio ao desafio [`identity-session-10`](../../challenges/identity-session-10/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakAuthAuditLog.js` — padrão intencionalmente fraco para discussão em laboratório.
