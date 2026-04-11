# Cloud logging: habilitar audit logs

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/cloud-audit-logging-disabled-weak-lab-v1/` (cenário sem **audit** **logs**; a **remediação** fica neste pacote).

Objetivo: reforçar prática defensiva deste desafio de forma local e reproduzível.

## Evidência esperada

- Descrição objetiva do cenário e do risco (**cloud** **logging**; **habilitar** trilhas **audit**; uso de **logs** sem PII em excesso).
- Proposta de **remediação** concreta e verificável (**mitigação**; **validate** cobertura de eventos).
- Estratégia de **hardening** com teste de regressão; políticas **deny** onde faltar sink protegido ou retenção mínima.
