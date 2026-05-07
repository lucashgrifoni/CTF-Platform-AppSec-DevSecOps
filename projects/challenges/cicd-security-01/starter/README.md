# Pipeline permissions: least privilege

Objective: apply **least** **privilege** in the CI/CD **pipeline**: explicit and minimum **permissions** per job, avoiding broad tokens or scopes "for convenience".

## Reference code (lab target)

- Related target project: `projects/lab-targets/workflow-token-overprivileged-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Inventory of jobs and actual **permissions** vs. needed ones.
- `GITHUB_TOKEN` policy (read-only by default whenever possible) and PATs with minimum scope.
- Test or review that fails when new **privilege** scopes are added without justification.
