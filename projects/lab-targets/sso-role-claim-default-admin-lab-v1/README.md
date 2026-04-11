# sso-role-claim-default-admin-lab-v1

Exemplo de **misconfig em claims mapping**: se o IdP **não** envia `roles` / `groups` (ou envia lista vazia), a aplicação assume **`admin`** por defeito. Isto é o oposto de *fail closed* e permite **privilege escalation** quando o mapeamento IdP falha ou é incompleto.

## Uso

- Apoio ao desafio [`identity-session-12`](../../challenges/identity-session-12/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakSsoRoleMap.js` — padrão intencionalmente fraco para discussão em laboratório.
