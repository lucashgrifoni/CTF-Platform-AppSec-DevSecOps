# Abuse case: coupon stacking

Challenge focado em abuso de regra de negócio por empilhamento indevido de cupons.

## Objetivo

- Identificar bypass de regra de desconto.
- Definir limite de combinação de cupons.
- Aplicar validação defensiva no servidor.

## Evidência esperada

- Cenário de abuso (stacking) e impacto em preço final.
- Regra de bloqueio/limite explicitada.
- Teste de regressão para impedir recidiva do bug.
