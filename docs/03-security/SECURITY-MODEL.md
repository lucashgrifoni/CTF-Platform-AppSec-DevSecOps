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
- lab tests run in a separate child process (hard timeout, reduced environment, capped output), but there is no OS sandbox: file system and network access are not isolated;
- parts of the runtime still execute in the same Node process;
- legacy lab-tests bridge remains for compatibility.

See the current execution posture and its stated non-guarantees under "Known architectural debt" in [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md).

## Evidence

The evidence bundle model is deterministic:
- the bundle references `validationResultHash`
- attachments may carry an optional `digest` written by the participant (the platform does not compute or check it)
- it does not depend on external services

## Scope

The goal is to help the participant identify intentional flaws and propose verifiable fixes.
