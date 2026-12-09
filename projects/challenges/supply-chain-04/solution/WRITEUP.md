# Check what the provenance actually says

## Root cause

A signature proves who signed a statement, and the predicate type only proves its format. Without checking the subject digest, builder, repository and ref, a genuine provenance for another file, a fork or a feature-branch build passes, which defeats the purpose of SLSA.

## Fix and rationale

The reference checks the statement type, the subject digest against the downloaded bytes, the trusted builder identity, the exact source repository and a release-tag ref. `gh attestation verify` and `slsa-verifier` perform the same checks (plus the signature). The expected values must come from the project's own policy, never from the attestation itself.

## Regression checks

The lab tries provenance for another file, a fork, a branch build, an untrusted builder and another statement type (all rejected), then the genuine release (accepted).
