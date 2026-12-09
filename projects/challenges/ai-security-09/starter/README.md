# An AI reviewer that a pull request cannot take over

`ai-review.yml` runs an AI reviewer on every pull request. It uses `pull_request_target` (which runs with the base repository's secrets), checks out the PR's code, pastes the PR title and body into the command, gives the job `write-all` plus an organization admin token, and lets the model apply fixes and auto-merge. Anyone who opens a pull request can steer the model with its description.

Edit `ai-review.yml` so that:

- it triggers on `pull_request`, not `pull_request_target`;
- the PR title and body never appear inside a `run` script (pass the title through `env` if needed);
- the model only comments: no `--apply-fixes`, no `--auto-merge`, no `git push` or `gh pr merge`, and `--comment-only` is set;
- the job token has `contents: read` and `pull-requests: write` only, uses `github.token`, and no admin token is referenced.

The lab reads the workflow as YAML.

Validate your workspace with `ctf challenge validate ai-security-09`.
