# IAM policy: wildcard actions

## Reference code (lab target)

- Related project: `projects/lab-targets/iam-wildcard-actions-weak-lab-v1/` (policy with `Action: *`; the **remediation** and analysis stay in this package).

Objective: reinforce the defensive practice for this challenge locally and reproducibly.

## Expected evidence

- Objective description of the scenario and the risk (risk of **IAM** **policy** with **wildcard** in **actions**).
- Concrete and verifiable **remediation** proposal (**mitigation**: explicit list of permissions; **validate** in CI).
- **Hardening** strategy with regression test; **deny** policies for `Action: *` / `Resource: *` where applicable.
