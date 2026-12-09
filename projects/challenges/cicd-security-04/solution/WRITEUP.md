# Checksums that someone else cannot rewrite

## Root cause

The verifier trusted a checksum list that travelled in the same artifact it was meant to protect. Anyone able to modify the artifact could recompute the list. It also skipped missing files and ignored unlisted ones.

## Fix and rationale

The reference first checks the list against the digest the build job published as an output, then requires an exact match: every listed file present and correct, nothing unlisted. Signed provenance (for example `actions/attest-build-provenance` verified with `gh attestation verify`) generalizes the same idea: integrity data must come from a source the attacker cannot write to.

## Regression checks

The lab tries a tampered file with a rewritten list, a tampered file alone, an extra file, a missing file and a missing digest (all refused), then the genuine artifact.
