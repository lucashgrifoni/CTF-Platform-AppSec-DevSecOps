# Nothing reaches main without review and green checks

`ruleset-main.json` is the GitHub repository ruleset that protects `main`. It requires a pull request, but with zero approvals, and anyone with write access may bypass it, so last month a developer pushed straight to `main` and a failing security check was merged.

Edit `ruleset-main.json` (same structure as the GitHub rulesets API) so that, with no bypass actors:

- `main` cannot be deleted (`deletion`) or force-pushed (`non_fast_forward`);
- merges need a pull request with at least one approval from someone other than the author, given after the last push (`dismiss_stale_reviews_on_push`, `require_last_push_approval`), and a code owner's approval for owned code;
- the status checks `GitHub CI/CD` and `Security CI/CD` must pass, on a branch that is up to date with `main` (`strict_required_status_checks_policy`).

The lab evaluates pushes and merges against your ruleset.

Validate your workspace with `ctf challenge validate cicd-security-07`.
