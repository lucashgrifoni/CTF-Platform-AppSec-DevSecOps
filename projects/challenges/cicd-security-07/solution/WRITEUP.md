# Nothing reaches main without review and green checks

## Root cause

The ruleset required a pull request but zero approvals, required no status checks, did not block force pushes or deletion, and let every developer bypass it. Every protection was optional.

## Fix and rationale

The reference removes bypass actors, blocks deletion and non-fast-forward pushes, requires one approval from someone other than the author and the last pusher, dismisses stale approvals, requires code owner review, and makes both CI workflows required on an up-to-date branch. Emergency changes should go through a documented break-glass process with an audit trail, not a standing bypass.

## Regression checks

The lab evaluates a direct push, a force push, a deletion, merges without approval, with a self-approval, with a stale approval, with a failing or missing check and without a code owner (all blocked), then a normal reviewed, green merge.
