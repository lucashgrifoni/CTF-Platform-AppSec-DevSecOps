# Modelo de dificuldade

## Valores no contrato

Cada desafio no catálogo inclui `difficulty` com um de:

| Valor | Significado pedagógico |
|-------|-------------------------|
| `easy` | Conceito focal; poucos ficheiros; remediação directa. |
| `medium` | Interação entre componentes ou mais passos de análise. |
| `advanced` | Cenários mais amplos ou trade-offs (ainda em âmbito lab). |

## Uso

- **Metadados** para filtros, dashboards e progressão sugerida.
- **Scoring:** o motor pode aplicar multiplicador por dificuldade (implementação actual em `scoring/engine`; ver [SCORING_MODEL.md](./SCORING_MODEL.md)).

## Distribuição planeada (visão)

Por projeto-alvo, a visão fala em **3 easy / 4 medium / 3 advanced** por conjunto de 12 desafios; o repositório **ainda não** contém todos esses desafios — ver [ROADMAP.md](./ROADMAP.md).
