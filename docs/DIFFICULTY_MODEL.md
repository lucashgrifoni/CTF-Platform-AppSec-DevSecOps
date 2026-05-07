# Difficulty model

## Contract values

Each challenge in the catalog includes `difficulty` with one of:

| Value | Pedagogical meaning |
|-------|-------------------------|
| `easy` | Focal concept; few files; direct remediation. |
| `medium` | Interaction between components or more analysis steps. |
| `advanced` | Broader scenarios or trade-offs (still within lab scope). |

## Usage

- **Metadata** for filters, dashboards, and suggested progression.
- **Scoring:** the engine may apply a difficulty multiplier (current implementation in `scoring/engine`; see [SCORING_MODEL.md](./SCORING_MODEL.md)).

## Planned distribution (vision)

Per target project, the vision calls for **3 easy / 4 medium / 3 advanced** in each set of 12 challenges; the repository **does not yet** contain all of those challenges — see [ROADMAP.md](./ROADMAP.md).
