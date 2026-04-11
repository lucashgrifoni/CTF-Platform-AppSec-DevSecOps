# Secrets manager: rotação baseline

Objetivo: configurar o **secrets** **manager** com uma política de **rota**ção automática e um **baseline** de expiração para chaves.

## Cenário

O **secrets** **manager** não tem rotação automática habilitada. Chaves long-lived permanecem válidas indefinidamente sem **baseline** de expiração — qualquer comprometimento não detectado mantém o acesso do atacante de forma permanente.

## Evidência esperada

- Descrição objetiva do cenário: ausência de **rota**ção no **secrets** **manager** e risco de chaves long-lived.
- Proposta de remediação concreta: habilitar rotação automática (intervalo máximo 90 dias), definir **baseline** de alertas de expiração, auditar acessos.
- Estratégia de hardening com teste de regressão (ex.: validar via CLI/IaC que `automaticRotationEnabled: true`).

## Referência

Lab target: [`secrets-manager-no-rotation-weak-lab-v1`](../../../../lab-targets/secrets-manager-no-rotation-weak-lab-v1/).
