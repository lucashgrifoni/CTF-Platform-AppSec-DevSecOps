# Review every new dependency against the policy

Every pull request that adds or updates a dependency goes through `review(changes, now)` in `dependencyReview.cjs`. The team's written policy has six rules, and the code enforces one.

Edit `dependencyReview.cjs` so it refuses (`allowed: false`, with a reason) any change that:

- has an advisory of severity `high` or `critical` (any letter case);
- has a license outside `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`, `0BSD`, or no license;
- was published less than 72 hours before `now` (a cooldown that lets the community spot hijacked releases);
- moves to a version older than `previousVersion`;
- has an OpenSSF Scorecard below 4 (or none).

A clean patch update, and a package with only a moderate advisory, are allowed.

Validate your workspace with `ctf challenge validate supply-chain-06`.
