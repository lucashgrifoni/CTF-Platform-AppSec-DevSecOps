# Modelo de severidade

## Valores no contrato

`severity` por desafio (metadado de impacto **no contexto do lab**):

| Valor | Uso pedagógico |
|-------|----------------|
| `critical` | Falha com impacto elevado no modelo de ameaça do cenário fictício. |
| `high` | Impacto significativo; prioridade de correcção alta. |
| `medium` | Impacto moderado ou condicional. |
| `low` | Endurecimento, hygiene, ou impacto limitado. |

## Relação com scoring

O motor de pontos usa `severity` (e `difficulty`) **após** o `ValidationReport` indicar sucesso. Não confundir severidade declarada com o resultado da validação.

## Distribuição global planeada

A visão de produto fixa metas por severidade no conjunto completo de desafios (ex.: contagem por nível). Isso é **planeamento** — ver [MASTER_VULNERABILITY_MATRIX.md](./MASTER_VULNERABILITY_MATRIX.md). O catálogo actual tem apenas um subconjunto.
