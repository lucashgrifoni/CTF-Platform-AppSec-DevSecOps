# A dependency gate that can actually fail

## Root cause

`|| true` turns any exit code into success, `continue-on-error: true` marks the step green regardless, and `--audit-level=critical` ignored high-severity advisories. Running only on pushes to `main` meant the check came after the merge. The workflow looked like a gate and blocked nothing.

## Fix and rationale

The reference lets the audit's exit code fail the job, lowers the threshold to high, ignores dev-only dependencies that do not ship, and runs on pull requests as well as on `main`. Making the job a required status check in branch protection is what turns it into a gate. Known exceptions belong in a reviewed allowlist with expiry, not in `|| true`.

## Regression checks

The lab parses the workflow and checks for swallowed exit codes, `continue-on-error`, the threshold and the pull request trigger, then that the audit still runs on `main` after `npm ci`.
