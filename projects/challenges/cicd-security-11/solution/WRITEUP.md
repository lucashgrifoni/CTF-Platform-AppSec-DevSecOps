# Policy checks for workflow changes

## Root cause

The policy only looked for `write-all`. The patterns behind real compromises (interpolating issue or branch names into scripts, running pull request code under `pull_request_target` with secrets, depending on mutable tags of third-party actions such as the tj-actions/changed-files incident in 2025, and default token permissions) all passed.

## Fix and rationale

The reference flags untrusted contexts inside `run` (they should go through `env` and be quoted as variables), `pull_request_target` checkouts of the head, third-party actions not pinned to a SHA, and missing or write-all permissions. Tools like actionlint, zizmor and Scorecard implement these checks with more coverage. Running one of them on workflow changes is the practical version of this lab.

## Regression checks

The lab feeds workflows with each pattern (all flagged), then a clean workflow that pins actions and passes an issue title through `env` (nothing flagged).
