# Inventory abuse: oversell prevention

Objetivo: impedir **abuse** de **inventory** que leva a **oversell** (vender stock inexistente) e documentar **prevention** com operações atómicas (transacção, lock, fila).

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/inventory-oversell-check-then-act-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Cenário de corrida / **oversell** e impacto.
- Desenho de **prevention** (BD, idempotência de reserva, reconciliação de stock).
- Teste de regressão sob concorrência simulada ou invariantes de stock.
