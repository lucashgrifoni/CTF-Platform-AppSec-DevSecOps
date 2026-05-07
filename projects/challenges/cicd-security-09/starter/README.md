# Reproducible build: basic checks

Objective: make the **build** **reproducible** (same input -> same output) with **basic** **checks**: fixed toolchain, locked dependencies, images pinned by digest where applicable.

## Reference code (lab target)

- Related project: `projects/lab-targets/build-repro-nonpinned-base-lab-v1/` (read-only scenario; evidence and **build** policy continue in this `starter/`).

## Expected evidence

- Objective description of the scenario and the risk.
- Concrete and verifiable remediation proposal.
- How to detect **build** drift between machines or between CI and local (e.g., lockfile diff, image digest).
