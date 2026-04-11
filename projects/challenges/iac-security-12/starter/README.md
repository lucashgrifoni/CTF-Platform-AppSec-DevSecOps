# Breakglass: acesso emergencial seguro

Objetivo: definir um padrão de **breakglass** para **acesso** **emergencial** que seja auditável e **seguro** — com TTL curto e revogação automática.

## Cenário

A conta de **breakglass** não tem TTL configurado. O **acesso** **emergencial** não exige aprovação dupla nem gera auditoria obrigatória. Um uso indevido permanece não detectado e a credencial não é revogada automaticamente — padrão não **seguro** de controle de emergência.

## Evidência esperada

- Descrição objetiva do cenário: ausência de TTL e auditoria no **breakglass** de **acesso** **emergencial**.
- Proposta de remediação concreta: TTL máximo de 4h, aprovação dupla, alerta imediato ao time de segurança, revogação automática após uso — configuração **segura** de emergência.
- Estratégia de hardening com teste de regressão (ex.: validar via IaC que `accessTtlHours <= 4` e `autoRevokeOnExpiry: true`).

## Referência

Lab target: [`breakglass-no-expiry-weak-lab-v1`](../../../../lab-targets/breakglass-no-expiry-weak-lab-v1/).
