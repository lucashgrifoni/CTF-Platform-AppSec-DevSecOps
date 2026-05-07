# Terraform state secrets hygiene

## Reference code (lab target)

- Related project: `projects/lab-targets/terraform-state-secrets-plaintext-weak-lab-v1/` (**Terraform** **state** with **secrets** without **hygiene**; the **remediation** stays in this package).

Objective: reinforce the defensive practice for this challenge locally and reproducibly.

## Expected evidence

- Objective description of the scenario and the risk (**terraform** **state**; **secrets**; storage **hygiene**).
- Concrete and verifiable **remediation** proposal (**mitigation**; **validate** pipelines and backends).
- **Hardening** strategy with regression test; **deny** policies for insecure state/backends.
