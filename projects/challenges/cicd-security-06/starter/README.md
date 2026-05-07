# SAST config: avoid noise, focus on high

Objective: tune the **SAST** **config** in CI to **avoid** **noise** (documented false positives, justified excludes) and to **focus** action on **high** (and critical) findings with a reproducible gate.

## Reference code (lab target)

- Related project: `projects/lab-targets/sast-gate-no-high-block-lab-v1/` (read-only scenario; evidence and **SAST** policy continue in this `starter/`).

## Expected evidence

- Objective description of the scenario and the risk.
- Concrete and verifiable remediation proposal.
- Revised **config** (baseline, rules, severities) with regression test in the pipeline.
