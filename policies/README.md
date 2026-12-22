# Executable policies (lab-only)

This folder holds **versioned policies** run by the validation pipeline.

## Purpose

- Cross-cutting rules: forbidden patterns, open Terraform ingress, Kubernetes securityContext flags and GitHub Actions permissions.
- Nothing here should depend on secrets, real domains, or external services.

## Integration

1. The `validation-runtime` applies policies as a separate phase, **after** the structural and challenge-specific phases, and records the findings in the `policy` block of `ValidationResult`.
2. Manifests may reference pack ids (`policyPackIds: []`). `npm run validate-catalog` checks that each id exists; the field does not select the pack that runs.

## Current status

Four packs ship in `packs/`. When a submission is validated against a workspace, the platform runs the challenge's own `policy/` pack if it has one, otherwise `packs/secure-config-baselines`. See [docs/POLICIES.md](../docs/POLICIES.md).
