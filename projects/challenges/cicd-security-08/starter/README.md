# OIDC and short-lived tokens

Objective: replace long-lived secrets in CI with **OIDC** (workload identity) and **short-lived** **tokens**, with issuer, **audience**, and minimum-scope validation.

## Reference code (lab target)

- Related project: `projects/lab-targets/oidc-workflow-static-secret-lab-v1/` (read-only scenario; evidence and **OIDC** design continue in this `starter/`).

## Expected evidence

- Objective description of the scenario and the risk.
- Concrete and verifiable remediation proposal.
- How to demonstrate that the pipeline only obtains ephemeral credentials (no long-lived service-account PAT in the repo).
