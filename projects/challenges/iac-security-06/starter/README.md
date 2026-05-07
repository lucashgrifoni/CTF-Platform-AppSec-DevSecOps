# Cloud logging: enable audit logs

## Reference code (lab target)

- Related project: `projects/lab-targets/cloud-audit-logging-disabled-weak-lab-v1/` (scenario without **audit** **logs**; the **remediation** stays in this package).

Objective: reinforce the defensive practice for this challenge locally and reproducibly.

## Expected evidence

- Objective description of the scenario and the risk (**cloud** **logging**; **enable** **audit** trails; use of **logs** without excessive PII).
- Concrete and verifiable **remediation** proposal (**mitigation**; **validate** event coverage).
- **Hardening** strategy with regression test; **deny** policies where a protected sink or minimum retention is missing.
