# oidc-workflow-static-secret-lab-v1

Exemplo em que o workflow **não** usa **OIDC** para obter **tokens** de **curta** **duração**, e sim um segredo estático partilhado — maior blast radius e vazamento prolongado.

## Uso

- Apoio ao desafio [`cicd-security-08`](../../challenges/cicd-security-08/).
- O trabalho principal permanece no `starter/` desse desafio.

## Ficheiros

- `src/weakCloudCredentials.js` — padrão intencionalmente fraco para discussão em laboratório.
