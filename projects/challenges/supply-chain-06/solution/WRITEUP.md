# Review every new dependency against the policy

## Root cause

Only critical advisories were checked. High-severity issues, copyleft or missing licenses, releases published minutes earlier (the window in which hijacked packages are caught), downgrades and abandoned packages all merged without review.

## Fix and rationale

The reference encodes each rule of the policy with a clear reason, compares versions numerically, normalizes severity and fails when data is missing (no license, no publish date, no Scorecard). GitHub's dependency review action, Socket or Renovate's `minimumReleaseAge` provide these checks in real pipelines. Writing them as code means the policy is enforced the same way on every pull request.

## Regression checks

The lab checks a high advisory, a disallowed and a missing license, a fresh release, a downgrade, a low Scorecard and an upper-case severity (all blocked), then a clean update and a moderate advisory (allowed).
