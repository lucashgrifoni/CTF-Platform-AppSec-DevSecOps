# CI secrets leakage + permissions hardening (Fix-it)

## Reference code (lab target)

- Related project: `projects/lab-targets/ci-workflow-secret-echo-lab-v1/` (anti-patterns in JS; the exercise continues in `starter/.github/workflows/ci.yml`).

## Scenario (lab-only, educational)

This repository simulates a GitHub Actions workflow with two common problems:

- **Excessive permissions** (e.g., `permissions: write-all`)
- **Possible secret leakage in logs** (e.g., interpolating `secrets.*` into `echo`)

## Affected components

- `.github/workflows/ci.yml`

## What to review

- The `permissions` block (must be least privilege)
- Steps that `echo`/log sensitive variables

## What you must do

1. Remove `permissions: write-all` and reduce permissions (e.g., `contents: read`)
2. Remove any `echo`/logging that exposes `secrets.*`

## Acceptance criteria

- Workflow does not contain `write-all` or `contents: write`
- Workflow does not contain `secrets.` in echo/log commands

