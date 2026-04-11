# encryption-at-rest-disabled-weak-lab-v1

Cenário de laboratório: **encryption** **at** **rest** tratada como opcional em vez de **obrigatoriedade** — blocos de escrita sem SSE e sem chave gerida.

## Uso

- Apoio ao desafio [`iac-security-03`](../../challenges/iac-security-03/).
- A análise e a **remediação** continuam no `starter/` desse desafio.

## Ficheiros

- `src/weakEncryptionAtRest.js` — padrão intencionalmente fraco para discussão (mitigar com **hardening**, **validate** em CI e políticas **deny**).
