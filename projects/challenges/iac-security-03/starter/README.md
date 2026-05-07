# Encryption at rest: required by policy

## Reference code (lab target)

- Related project: `projects/lab-targets/encryption-at-rest-disabled-weak-lab-v1/` (weak baseline; written work and **remediation** stay in this package).

Objective: reinforce the defensive practice for this challenge locally and reproducibly.

## Expected evidence

- Objective description of the scenario and the risk.
- Concrete and verifiable **remediation** proposal (include **mitigation**: SSE/KMS, **validate** in pipeline).
- **Hardening** strategy with regression test; consider **deny** policies for unencrypted data at **rest**.
