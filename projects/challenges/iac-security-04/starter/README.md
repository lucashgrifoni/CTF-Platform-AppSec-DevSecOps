# IAM policy: wildcard actions

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/iam-wildcard-actions-weak-lab-v1/` (policy com `Action: *`; a **remediação** e a análise ficam neste pacote).

Objetivo: reforçar prática defensiva deste desafio de forma local e reproduzível.

## Evidência esperada

- Descrição objetiva do cenário e do risco (risco de **IAM** **policy** com **wildcard** em **actions**).
- Proposta de **remediação** concreta e verificável (**mitigação**: lista explícita de permissões; **validate** em CI).
- Estratégia de **hardening** com teste de regressão; políticas **deny** para `Action: *` / `Resource: *` onde aplicável.
