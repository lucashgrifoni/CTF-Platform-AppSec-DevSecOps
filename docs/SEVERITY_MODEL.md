# Severity model

## Contract values

`severity` per challenge (impact metadata **in the lab context**):

| Value | Pedagogical use |
|-------|----------------|
| `critical` | Failure with high impact in the threat model of the fictional scenario. |
| `high` | Significant impact; high remediation priority. |
| `medium` | Moderate or conditional impact. |
| `low` | Hardening, hygiene, or limited impact. |

## Relationship with scoring

The points engine turns `severity` and `difficulty` into base points. The full score needs a passing `ValidationResult`; a captured hunt flag or solved operation stages can score up to 40% of the base before that. Do not confuse declared severity with the validation result.

## Global catalog distribution

The canonical matrix in [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) fixes the distribution by severity and difficulty. Current effective distribution: 28 critical, 60 high, 51 medium, 24 low (163 published packages).
