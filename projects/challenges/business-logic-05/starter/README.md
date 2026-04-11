# Price tampering: validação server-side

Objetivo: impedir **price tampering** — o cliente não pode definir o preço final; a **validação** do valor cobrado deve ocorrer no **server** (fonte autoritativa), não no browser.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/client-declared-price-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Cenário de abuso (alteração de preço no pedido) e impacto.
- Desenho em que o **server** recalcula totais (catálogo / regras) e rejeita discrepâncias.
- Teste de regressão para impedir confiança no **side** cliente para valores monetários.
