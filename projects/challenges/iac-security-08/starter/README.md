# Terraform state secrets hygiene

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/terraform-state-secrets-plaintext-weak-lab-v1/` (**Terraform** **state** com **secrets** sem **hygiene**; a **remediação** fica neste pacote).

Objetivo: reforçar prática defensiva deste desafio de forma local e reproduzível.

## Evidência esperada

- Descrição objetiva do cenário e do risco (**terraform** **state**; **secrets**; **hygiene** de armazenamento).
- Proposta de **remediação** concreta e verificável (**mitigação**; **validate** pipelines e backends).
- Estratégia de **hardening** com teste de regressão; políticas **deny** para state/backends inseguros.
