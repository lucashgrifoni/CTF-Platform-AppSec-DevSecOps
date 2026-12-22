# Difficulty model

## Contract values

Each challenge in the catalog includes `difficulty` with one of:

| Value | Pedagogical meaning |
|-------|-------------------------|
| `easy` | Focal concept; few files; direct remediation. |
| `medium` | Interaction between components or more analysis steps. |
| `advanced` | Broader scenarios or trade-offs (still within lab scope). |
| `expert` | Multi-stage operation in `projects/expert/` (3x score multiplier); unlocks after three advanced passes. |

## Usage

- **Metadata** for filters, dashboards, and suggested progression.
- **Scoring:** the engine applies a difficulty multiplier (`scoring/engine`; see [SCORING_MODEL.md](./SCORING_MODEL.md)).

## Distribution

Each of the 12 domains has **5 easy / 4 medium / 3 advanced** in its 12 base missions, all published. Extra missions add to that; see [OFFICIAL_CATALOG_DISTRIBUTION.md](./OFFICIAL_CATALOG_DISTRIBUTION.md).
