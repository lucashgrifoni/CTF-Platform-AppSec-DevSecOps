# Policy checks for workflow changes

Every pull request that changes a GitHub Actions workflow is checked by `checkWorkflow(workflow)` in `workflowPolicy.cjs` (the workflow is already parsed from YAML). It only catches `permissions: write-all`. Recent supply-chain incidents used other patterns, and none would be caught.

Edit `workflowPolicy.cjs` so it reports `{ rule, job, step }` for:

- `script-injection`: a `run` script that interpolates contributor-controlled context such as `github.event.issue.title`, `github.event.pull_request.*`, `github.event.comment.*` or `github.head_ref` (passing them through `env` is fine);
- `pr-target-checkout`: a `pull_request_target` workflow whose `actions/checkout` step checks out the pull request's head;
- `unpinned-action`: a third-party action not pinned to a full 40-character commit SHA (`actions/*` and `github/*` may use tags; local `./` actions are fine);
- `write-all-permissions`: `permissions: write-all`, or no top-level `permissions` at all.

A pinned, least-privilege workflow produces no violations.

Validate your workspace with `ctf challenge validate cicd-security-11`.
