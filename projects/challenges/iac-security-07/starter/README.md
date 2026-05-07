# Private networking baseline

## Reference code (lab target)

- Related project: `projects/lab-targets/private-networking-missing-baseline-weak-lab-v1/` (without a **private** **networking** **baseline**; the **remediation** stays in this package).

Objective: reinforce the defensive practice for this challenge locally and reproducibly.

## Expected evidence

- Objective description of the scenario and the risk (**private** **networking**; documented **baseline**).
- Concrete and verifiable **remediation** proposal (**mitigation**; **validate** topology in CI).
- **Hardening** strategy with regression test; **deny** rules for traffic or resources outside the **baseline**.
