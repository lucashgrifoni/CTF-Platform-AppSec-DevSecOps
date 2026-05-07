# DAST in a local environment (lab-only)

Objective: run **DAST** only against a **local** lab **environment** (**lab**-**only**), with an explicit and isolated target — without pointing scanners at shared systems or production.

## Reference code (lab target)

- Related project: `projects/lab-targets/dast-nonlocal-target-lab-v1/` (read-only scenario; evidence and **DAST** policy continue in this `starter/`).

## Expected evidence

- Objective description of the scenario and the risk.
- Concrete and verifiable remediation proposal.
- How to prove that the scan is limited to **local** (e.g., `127.0.0.1` / lab container) and that the flow is **lab**-**only**.
