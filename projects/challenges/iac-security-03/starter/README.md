# Encryption at rest: obrigatoriedade

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/encryption-at-rest-disabled-weak-lab-v1/` (baseline fraco; o trabalho escrito e a **remediação** ficam neste pacote).

Objetivo: reforçar prática defensiva deste desafio de forma local e reproduzível.

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de **remediação** concreta e verificável (inclua **mitigação**: SSE/KMS, **validate** em pipeline).
- Estratégia de **hardening** com teste de regressão; considere políticas **deny** para dados sem cifra em **rest**.
