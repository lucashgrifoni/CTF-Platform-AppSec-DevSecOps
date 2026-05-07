# Price tampering: server-side validation

Objective: prevent **price tampering** — the client cannot define the final price; the **validation** of the charged amount must occur on the **server** (authoritative source), not in the browser.

## Reference code (lab target)

- Related target project: `projects/lab-targets/client-declared-price-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Abuse scenario (price alteration in the order) and impact.
- Design where the **server** recalculates totals (catalog / rules) and rejects discrepancies.
- Regression test to prevent trusting the client **side** for monetary values.
