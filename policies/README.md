# Executable policies (lab-only)

This folder holds **versioned policies** referenced by the validation pipeline (incremental phase).

## Purpose

- Cross-cutting rules: file sizes, forbidden patterns in configs, presence of headers in remediation documents, etc.
- Nothing here should depend on secrets, real domains, or external services.

## Integration (design)

1. The `validation-runtime` applies policies **after** structural checks and **together with** challenge-specific validators, aggregating `findings` in the same `ValidationReport` (or in composite steps before scoring).
2. Manifests or the master matrix may reference policy ids (`policyIds: []`) once that functionality is implemented.

## Current status

No mandatory policy is loaded yet; the folder exists for contribution and evolution contracts without restructuring the monorepo.
