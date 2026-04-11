# Business invariants: consistency validation

Objetivo: garantir **invariants** de **business** (ex.: totais coerentes com linhas e preços) com **consistency** verificável no servidor e **validation** que rejeita payloads divergentes.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/order-total-invariant-bypass-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Invariantes explícitos (ex.: soma das linhas = total cobrável; saldos após transferência).
- Política de **validation** server-side e testes que cobrem totais manipulados pelo cliente.
- Estratégia de hardening com teste de regressão para violações de consistência.
