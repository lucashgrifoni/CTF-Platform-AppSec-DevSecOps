# Abuse case: coupon stacking

Challenge focado em abuso de regra de negócio por empilhamento indevido de cupons.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/coupon-stacking-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Objetivo

- Identificar bypass de regra de desconto.
- Definir limite de combinação de cupons.
- Aplicar validação defensiva no servidor.

## Evidência esperada

- Cenário de abuso (stacking) e impacto em preço final.
- **Business rule** de bloqueio/limite explicitada (tecto de desconto, exclusividade entre cupões).
- Teste de regressão para impedir recidiva do bug.
