# Security Model (Lab-only)

This project is educational and **defensive** by design.

## Foundational security rules

- **No real domains**: the UI runs only on `localhost`.
- **No production endpoints**: validations are local.
- **No "offensive instructions"**: challenges focus on remediation/hardening and root-cause understanding.
- **Safe-by-default validation**:
  - structural validation and explicit contracts via schema;
  - dynamic execution with timeout and contextual per-phase failure;
  - operational failures in plugin/validator result in a traceable `fail`, not an opaque error.

## Dynamic execution: guarantees and limits

### Current guarantees
- timeouts in critical dynamic validation phases;
- explicit error/finding codes for invalid load/execution;
- per-phase feedback (`challenge_specific`, `policy`, `executable_test`).

### Current limits (non-guarantees)
- there is no process/OS sandbox at this stage;
- parts of the runtime still execute in the same Node process;
- legacy lab-tests bridge remains for compatibility.

See the current execution posture and its stated non-guarantees under "Known architectural debt" in [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md).

## Evidence

The evidence bundle model is deterministic:
- the bundle references `validationReportHash`
- it includes a digest of the attached artifacts
- it does not depend on external services

## Scope

The goal is to help the participant identify intentional flaws and propose verifiable fixes.
