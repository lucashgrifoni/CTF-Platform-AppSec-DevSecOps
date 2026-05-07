# Refund abuse: rules and auditing

Objective: model **refund** **abuse** (duplicate refunds, undue amounts) and close it with server-side business **rules** plus a reproducible **auditing** trail.

## Reference code (lab target)

- Related target project: `projects/lab-targets/refund-double-apply-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- **Abuse** scenario and financial / operational impact.
- Explicit **rules** (eligibility, limits, deadlines) and **auditing** events (who, when, what).
- Regression test for idempotency and duplicates.
