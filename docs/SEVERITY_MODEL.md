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

## Distribuição global do catálogo

A matriz canónica em [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) fixa a distribuição por severidade e dificuldade. Distribuição efectiva actual: 20 critical, 40 high, 40 medium, 20 low (120/120 desafios publicados).
