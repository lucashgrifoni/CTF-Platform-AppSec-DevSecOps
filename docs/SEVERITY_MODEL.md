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

The points engine uses `severity` (and `difficulty`) **after** the `ValidationReport` indicates success. Do not confuse declared severity with the validation result.

## Global catalog distribution

The canonical matrix in [`projects/catalog/master-challenge-matrix.json`](../projects/catalog/master-challenge-matrix.json) fixes the distribution by severity and difficulty. Current effective distribution: 24 critical, 52 high, 43 medium, 20 low (139 published packages).
