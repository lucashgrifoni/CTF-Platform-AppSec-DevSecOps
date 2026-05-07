# encryption-at-rest-disabled-weak-lab-v1

Scenario of lab: **encryption** **at** **rest** treated as optional instead of **mandatory requirement** — blocks of write without SSE and without key managed.

## Usage

- Supporting reading for challenge [`iac-security-03`](../../challenges/iac-security-03/).
- The analysis and the **remediation** continue in this challenge's `starter/`.

## Files

- `src/weakEncryptionAtRest.js` — pattern intentionally weak for discussion (mitigar with **hardening**, **validate** in CI and policies **deny**).
